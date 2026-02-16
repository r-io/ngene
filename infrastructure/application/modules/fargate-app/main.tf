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
  cluster_name   = "${var.environment}-${var.app_name}-ecs-cluster"
  service_name   = "${var.environment}-${var.app_name}-ecs-service"
  task_name      = "${var.environment}-${var.app_name}-ecs-task"
  container_name = "${var.environment}-${var.app_name}-fargate-container"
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
  name               = "${var.environment}-${var.app_name}"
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
  name               = "${var.environment}-${var.app_name}-task"
  assume_role_policy = data.aws_iam_policy_document.this.json
}


# Allow Container to:
# - Access and upload to S3
# - View instance count
# - Send emails
resource "aws_iam_role_policy" "task_policy" {
  name = "strapi_permissions"
  role = aws_iam_role.task.id

  policy = jsonencode({
    "Version" : "2012-10-17",
    "Statement" : [
      {
        "Sid" : "ecsTaskManagement",
        "Effect" : "Allow",
        "Action" : [
          "ecs:ListTasks"
        ],
        "Resource" : [

          "arn:aws:ecs:${local.arn_account_id}:container-instance/${var.script_cluster_name}/*",
          "arn:aws:ecs:${local.arn_account_id}:container-instance/${aws_ecs_cluster.this.name}/*"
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
# ALB
# Setup this application on the shared load balancer
#--------------------------------------------------------------

resource "aws_acm_certificate" "cert" {
  domain_name               = "${var.sub_domain}.${var.parent_domain}"
  subject_alternative_names = []
  validation_method         = "DNS"

  tags = merge(
    {
      Name  = "${var.environment}-${var.app_name}-alb-cert",
      Stack = "security",
    },
    var.base_tags
  )

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_lb_listener_certificate" "sni" {
  listener_arn    = var.alb_https_listener_arn
  certificate_arn = aws_acm_certificate.cert.arn
  depends_on      = [aws_acm_certificate.cert]
}

resource "aws_alb_target_group" "this" {
  name                          = "${var.environment}-${var.app_name}-tg"
  port                          = var.app_port
  protocol                      = "HTTP"
  vpc_id                        = var.vpc_id
  target_type                   = "ip"
  load_balancing_algorithm_type = "least_outstanding_requests"

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb-target-group",
      Stack = "network",
    },
    var.base_tags
  )
}

# send https request to target group
resource "aws_lb_listener_rule" "https_forward" {
  listener_arn = var.alb_https_listener_arn
  priority     = var.alb_listener_priority
  action {
    type             = "forward"
    target_group_arn = aws_alb_target_group.this.arn
  }

  condition {
    host_header {
      values = ["${var.sub_domain}.${var.parent_domain}"]
    }
  }

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-listener-rule",
      Stack = "network",
    },
    var.base_tags
  )
}
resource "aws_route53_record" "this" {
  # count   = var.route_53_zone_id ? 1 : 0
  zone_id = var.route_53_zone_id
  name    = var.sub_domain
  type    = "CNAME"
  ttl     = 30
  records = [var.alb_dns_name]
}


#--------------------------------------------------------------
# ECS
# Manages the task on Fargate
#--------------------------------------------------------------
resource "aws_cloudwatch_log_group" "container_logs" {
  name              = "/${var.environment}/${var.client_code}/${var.app_name}/container"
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
      Name  = "${var.environment}-ecs-cluster",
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
      Name  = "${var.environment}-ecs-task-definition",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ecs_service" "this" {
  name            = local.service_name
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.this.arn
  desired_count   = var.task_instance_count
  launch_type     = local.launch_type

  network_configuration {
    security_groups  = [var.security_group_id]
    subnets          = var.subnet_ids
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_alb_target_group.this.arn
    container_name   = local.container_name
    container_port   = var.app_port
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

resource "aws_appautoscaling_target" "this" {
  max_capacity       = 100
  min_capacity       = var.task_instance_count
  resource_id        = "service/${aws_ecs_cluster.this.id}/${aws_ecs_service.this.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

resource "aws_appautoscaling_policy" "this" {
  name               = "${var.environment}-${var.client_code}-${var.app_name}-app-scaling-policy"
  policy_type        = "TargetTrackingScaling"
  resource_id        = "service/${aws_ecs_cluster.this.id}/${aws_ecs_service.this.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = aws_appautoscaling_target.this.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value = 50.0
  }
}





resource "aws_ssm_parameter" "ecs_cluster_id" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/ecs/cluster_id"
  value     = aws_ecs_cluster.this.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecs.cluster.id",
      Stack = "compute",
    },
    var.base_tags
  )
}
