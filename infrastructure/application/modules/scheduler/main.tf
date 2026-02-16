#
# Web application Infrastructure
#
# Resources:
# - ECS (AWS Elastic Container Service): to manage the docker containers (run the correct number)
# - Fargate: provides computes, runs the actual container,
# - IAM Policy Document for ECS
# - SSL Certificate
# - ALB listeners
#
# This file builds an ECS cluster, that contians one service and a task definition to run a single container on fargate.
# the number of instances running at any one time, of that task definition can defined.

# used to get the current account id
data "aws_caller_identity" "current" {}

## Tags and reusable variabales
locals {
  launch_type    = "FARGATE"
  cluster_name   = "${var.environment}-${var.app_name}-scheduler-ecs-cluster"
  service_name   = "${var.environment}-${var.app_name}-scheduler-ecs-service"
  task_name      = "${var.environment}-${var.app_name}-scheduler-ecs-task"
  container_name = "${var.environment}-${var.app_name}-scheduler-fargate-container"
  arn_account_id = "${var.region}:${data.aws_caller_identity.current.account_id}"
}

#--------------------------------------------------------------
# Iam Execution Role
# allows ecs to deploy resources.
#--------------------------------------------------------------
data "aws_iam_policy_document" "this" {
  version = "2012-10-17"
  statement {
    sid     = ""
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# ECS task execution role
resource "aws_iam_role" "this" {
  name               = "${var.environment}-${var.app_name}-scheduler"
  assume_role_policy = data.aws_iam_policy_document.this.json
}

resource "aws_iam_role_policy_attachment" "this" {
  role       = aws_iam_role.this.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# Allow ECS to access SSM to retrieve secrets for the environment variables
resource "aws_iam_role_policy" "ssm_policy" {
  name = "ecs_get_secrets"
  role = aws_iam_role.this.id

  policy = jsonencode({
    "Version" : "2012-10-17",
    "Statement" : [
      {
        "Effect" : "Allow",
        "Action" : [
          "ssm:GetParameters",
          "secretsmanager:GetSecretValue"
        ],
        "Resource" : [
          "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/*",
          "arn:aws:ssm:${local.arn_account_id}:parameter/global/*",
          "arn:aws:secretsmanager:${local.arn_account_id}:secret:/${var.environment}/*",
          "arn:aws:secretsmanager:${local.arn_account_id}:secret:/global/*"
        ]
      }
    ]
  })
}

#--------------------------------------------------------------
# Iam Task Role
# allows application to access/manipulate AWS resources
#--------------------------------------------------------------

resource "aws_iam_role" "task" {
  name               = "${var.environment}-${var.app_name}-scheduler-task"
  assume_role_policy = data.aws_iam_policy_document.this.json
}


# Allow Container to:
# - Access and upload to S3
# - View instance count
# - Send emails
resource "aws_iam_role_policy" "task_policy" {
  name = "scheduler_strapi_permissions"
  role = aws_iam_role.task.id

  policy = jsonencode({
    "Version" : "2012-10-17",
    "Statement" : [
      {
        "Sid" : "listTasks",
        "Effect" : "Allow",
        "Action" : [
          "ecs:ListTasks"
        ],
        "Resource" : [
          "arn:aws:ecs:${local.arn_account_id}:container-instance/${var.script_cluster_name}/*",
          "arn:aws:ecs:${local.arn_account_id}:container-instance/${var.strapi_cluster_name}/*"
        ]
      },
      {
        "Sid" : "updateServices",
        "Effect" : "Allow",
        "Action" : [
          "ecs:UpdateService"
        ],
        "Resource" : [
          var.script_service_arn,
          var.strapi_service_arn
        ]
      },
      {
        "Sid" : "s3UploadPermissions",
        "Effect" : "Allow",
        "Action" : [
          "s3:PutObject",
          "s3:GetObject",
          "s3:ListBucket",
          "s3:DeleteObject",
          "s3:PutObjectAcl"
        ],
        "Resource" : [
          var.upload_bucket_arn,
          "${var.upload_bucket_arn}/*"
        ]
      },
      {
        "Effect" : "Allow",
        "Action" : [
          "ses:SendEmail",
          "ses:SendRawEmail"
        ],
        "Resource" : "*"
      }
    ]
  })
}

#--------------------------------------------------------------
# ECS
# Manages the task on Fargate
#--------------------------------------------------------------
resource "aws_cloudwatch_log_group" "container_logs" {
  name              = "/${var.environment}/${var.client_code}/${var.app_name}/container-scheduler"
  retention_in_days = 180

  tags = merge(
    {
      Name  = format("%s-%s-cloudwatch-log-group", var.client_code, var.environment),
      Stack = "application",
    },
    var.base_tags
  )
}

data "template_file" "this" {
  template = file("${path.module}/templates/app.json.tpl")

  vars = merge({
    app_name       = local.container_name
    app_image      = "${var.ecr_repository_url}:latest"
    app_port       = var.app_port
    fargate_cpu    = var.fargate_cpu
    fargate_memory = var.fargate_memory
    aws_region     = var.region
    log_group      = "${aws_cloudwatch_log_group.container_logs.name}"
  }, var.strapi_env_vars)
}

resource "aws_ecs_cluster" "this" {
  name = local.cluster_name
  tags = merge(
    {
      Name  = "${var.environment}-scheduler-ecs-cluster",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ecs_task_definition" "this" {
  family                   = local.task_name
  execution_role_arn       = aws_iam_role.this.arn
  task_role_arn            = aws_iam_role.task.arn
  network_mode             = "awsvpc"
  requires_compatibilities = [local.launch_type]
  cpu                      = var.fargate_cpu
  memory                   = var.fargate_memory
  container_definitions    = data.template_file.this.rendered
  tags = merge(
    {
      Name  = "${var.environment}-scheduler-ecs-task-definition",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ecs_service" "this" {
  name            = local.service_name
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.this.arn
  desired_count   = 1
  launch_type     = local.launch_type

  network_configuration {
    security_groups  = [var.security_group_id]
    subnets          = var.subnet_ids
    assign_public_ip = true
  }

  # The service needs the role and the ALB listeners to be finished before it can be created
  depends_on = [aws_iam_role.this]


  tags = merge(
    {
      Name  = "${var.environment}-ecs-service",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecs_cluster_id" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}-scheduler/ecs/cluster_id"
  value     = aws_ecs_cluster.this.id
  type      = "String"
  overwrite = true
  tags = merge(
    {
      Name  = "ecs.cluster.id",
      Stack = "compute",
    },
    var.base_tags
  )
}
