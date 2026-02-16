#
# reTool - Used for read access to restricted databases. 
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

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "3.4.3"
    }
  }
  required_version = ">= 1.1.9"
}

## Tags and reusable variabales
locals {
  launch_type    = "FARGATE"
  service_name   = "${var.environment}-${var.app_name}-ecs-service"
  container_name = "${var.environment}-${var.app_name}-fargate-container"
  arn_account_id = "${var.aws_region}:${data.aws_caller_identity.current.account_id}"

  retool_image = "tryretool/backend:2.99.6"
  base_tags = {
    Environment = var.environment
    Deployer    = "terraform"
    Vendor      = "4mation"
    Application = var.app_name
  }
}

resource "random_string" "subdomain" {
  length  = 8
  lower   = true
  upper   = false
  numeric = true
  special = false
}

resource "aws_ssm_parameter" "retool_url" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/url"
  value     = "${random_string.subdomain.result}.${var.parent_domain}"
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "retool.url",
      Stack = "compute",
    },
    var.base_tags
  )
}

resource "random_password" "retool_jwt_secret" {
  length           = 16
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "aws_ssm_parameter" "retool_jwt_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/jwt_secret"
  value     = random_password.retool_jwt_secret.result
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "jwt_secret",
      Stack = "security",
    },
    local.base_tags
  )
}

resource "random_password" "retool_job_jwt_secret" {
  length           = 16
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "aws_ssm_parameter" "retool_job_jwt_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/job_jwt_secret"
  value     = random_password.retool_job_jwt_secret.result
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "job_jwt_secret",
      Stack = "security",
    },
    local.base_tags
  )
}
resource "random_password" "retool_encryption_secret" {
  length           = 16
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "aws_ssm_parameter" "retool_encryption_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/encryption_secret"
  value     = random_password.retool_encryption_secret.result
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "encryption_secret",
      Stack = "security",
    },
    local.base_tags
  )
}

resource "random_password" "retool_job_encryption_secret" {
  length           = 16
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "aws_ssm_parameter" "retool_job_encryption_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/job_encryption_secret"
  value     = random_password.retool_job_encryption_secret.result
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "job_encryption_secret",
      Stack = "security",
    },
    local.base_tags
  )
}

#--------------------------------------------------------------
# Iam Role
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
# ALB
# Setup this application on the shared load balancer
#--------------------------------------------------------------

resource "aws_acm_certificate" "cert" {
  domain_name               = "${random_string.subdomain.result}.${var.parent_domain}"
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
  name        = "${var.environment}-${var.app_name}-tg"
  port        = var.app_port
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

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
      values = ["${random_string.subdomain.result}.${var.parent_domain}"]
    }
    # source_ip {
    #   values = [var.restrict_by_source_ip]
    # }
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
  zone_id = var.route_53_zone_id
  name    = random_string.subdomain.result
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
      Name  = format("%s-%s-%s-cloudwatch-log-group", var.client_code, var.environment, var.app_name),
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ecs_task_definition" "retool_task" {
  family                   = "${var.app_name}-backend"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.fargate_cpu
  memory                   = var.fargate_memory
  task_role_arn            = aws_iam_role.this.arn
  execution_role_arn       = aws_iam_role.this.arn
  container_definitions    = <<TASK_DEFINITION
[
  {
    "command": ["./docker_scripts/start_api.sh"],
    "environment": [
      {"name": "NODE_ENV", "value": "${var.environment}"},
      {"name": "SERVICE_TYPE", "value": "MAIN_BACKEND,DB_CONNECTOR"},
      {"name": "FORCE_DEPLOYMENT", "value": "false"},
      {"name": "POSTGRES_SSL_ENABLED", "value": "true"},
      {"name": "COOKIE_INSECURE", "value": "false"},
      {"name": "LICENSE_KEY", "value": "${var.retool_licence}"}
    ],
    "secrets": [
      {"name": "POSTGRES_DB", "valueFrom": "${var.db_name}"},
      {"name": "POSTGRES_HOST", "valueFrom": "${var.db_host}"},
      {"name": "POSTGRES_PORT", "valueFrom": "${var.db_port}"},
      {"name": "POSTGRES_USER", "valueFrom": "${var.db_user}"},
      {"name": "POSTGRES_PASSWORD", "valueFrom": "${var.db_password}"},
      {"name": "JWT_SECRET", "valueFrom": "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${var.app_name}/jwt_secret"},
      {"name": "ENCRYPTION_KEY", "valueFrom": "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${var.app_name}/encryption_secret"}
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "${aws_cloudwatch_log_group.container_logs.name}",
        "awslogs-region": "${var.aws_region}",
        "awslogs-stream-prefix": "${var.app_name}"
      }
    },
    "essential": true,
    "image": "${local.retool_image}",
    "name": "${local.container_name}",
    "portMappings": [
      {
        "containerPort": ${var.app_port}
      }
    ]
  },
  {
    "command": ["./docker_scripts/start_api.sh"],
    "environment": [
      {"name": "NODE_ENV", "value": "${var.environment}"},
      {"name": "SERVICE_TYPE", "value": "JOBS_RUNNER"},
      {"name": "FORCE_DEPLOYMENT", "value": "false"},
      {"name": "POSTGRES_SSL_ENABLED", "value": "true"},
      {"name": "COOKIE_INSECURE", "value": "false"},
      {"name": "LICENSE_KEY", "valueFrom": "${var.retool_licence}"}
    ],
    "secrets": [
      {"name": "POSTGRES_DB", "valueFrom": "${var.db_name}"},
      {"name": "POSTGRES_HOST", "valueFrom": "${var.db_host}"},
      {"name": "POSTGRES_PORT", "valueFrom": "${var.db_port}"},
      {"name": "POSTGRES_USER", "valueFrom": "${var.db_user}"},
      {"name": "POSTGRES_PASSWORD", "valueFrom": "${var.db_password}"},
      {"name": "JWT_SECRET", "valueFrom": "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${var.app_name}/jwt_secret"},
      {"name": "ENCRYPTION_KEY", "valueFrom": "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${var.app_name}/encryption_secret"}
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "${aws_cloudwatch_log_group.container_logs.name}",
        "awslogs-region": "${var.aws_region}",
        "awslogs-stream-prefix": "${var.app_name}-job"
      }
    },
    "essential": true,
    "image": "${local.retool_image}",
    "name": "${local.container_name}-job"
  }
]
TASK_DEFINITION
  tags = merge(
    {
      Name  = format("%s-%s-retool-task", var.client_code, var.environment),
      Stack = "application",
    },
    var.base_tags
  )
}


resource "aws_ecs_service" "this" {
  name            = local.service_name
  cluster         = var.ecs_cluster_id
  task_definition = aws_ecs_task_definition.retool_task.arn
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
      URL   = "${random_string.subdomain.result}.${var.parent_domain}"
    },
    var.base_tags
  )
}
