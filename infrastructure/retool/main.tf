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
  backend "remote" {}
}

provider "aws" {
  region  = var.aws_region
  profile = "choic-ngene"
}

# used to get the current account id
data "aws_caller_identity" "current" {}

locals {
  full_app_name  = "${var.app_name}-retool"
  arn_account_id = "${var.aws_region}:${data.aws_caller_identity.current.account_id}"
  base_tags = {
    Environment = var.environment
    Deployer    = "terraform"
    Vendor      = "4mation"
    Application = local.full_app_name
  }
}

#--------------------------------------------------------------
# Data created via Global or Shared IaC
# - VPC (shared)
# - ALB (shared)
#--------------------------------------------------------------

data "aws_ssm_parameter" "vpc_id" {
  name            = "/${var.environment}/${var.client_code}/vpc/id"
  with_decryption = false
}

data "aws_ssm_parameter" "vpc_public_subnets" {
  name            = "/${var.environment}/${var.client_code}/vpc/public_subnets"
  with_decryption = false
}

data "aws_ssm_parameter" "vpc_public_subnets_cidrs" {
  name            = "/${var.environment}/${var.client_code}/vpc/public_subnets_cidrs"
  with_decryption = false
}

data "aws_ssm_parameter" "vpc_database_subnets" {
  name            = "/${var.environment}/${var.client_code}/vpc/database_subnets"
  with_decryption = false
}

data "aws_ssm_parameter" "vpc_database_subnets_cidrs" {
  name            = "/${var.environment}/${var.client_code}/vpc/database_subnets_cidrs"
  with_decryption = false
}


data "aws_ssm_parameter" "vpc_default_security_group_id" {
  name            = "/${var.environment}/${var.client_code}/vpc/default_security_group_id"
  with_decryption = false
}

data "aws_ssm_parameter" "route53_zone_id" {
  name            = "/global/${var.client_code}/route53/primary/zone_id"
  with_decryption = false
}

data "aws_ssm_parameter" "alb_id" {
  name            = "/${var.environment}/${var.client_code}/alb/${var.client_code}-shared/id"
  with_decryption = false
}

data "aws_ssm_parameter" "alb_target_id" {
  name            = "/${var.environment}/${var.client_code}/alb/${var.client_code}-shared/target_id"
  with_decryption = false
}

data "aws_ssm_parameter" "alb_dns_name" {
  name            = "/${var.environment}/${var.client_code}/alb/${var.client_code}-shared/dns_name"
  with_decryption = false
}

data "aws_ssm_parameter" "alb_https_listener_arn" {
  name            = "/${var.environment}/${var.client_code}/alb/${var.client_code}-shared/https_listener_arn"
  with_decryption = false
}

data "aws_ssm_parameter" "ecs_cluster_id" {
  name            = "/${var.environment}/${var.client_code}/${var.app_name}/ecs/cluster_id"
  with_decryption = false
}

#################
# Read only database user for ReTool to use
#################
data "aws_ssm_parameter" "database_endpoint" {
  name            = "/${var.environment}/${var.client_code}/rds/${var.application_database_name}/endpoint"
  with_decryption = false
}

data "aws_ssm_parameter" "database_admin_user" {
  name            = "/${var.environment}/${var.client_code}/rds/${var.application_database_name}/username"
  with_decryption = false
}

data "aws_ssm_parameter" "database_admin_password" {
  name            = "/${var.environment}/${var.client_code}/rds/${var.application_database_name}/password"
  with_decryption = true
}

data "aws_ssm_parameter" "database_name" {
  name            = "/${var.environment}/${var.client_code}/rds/${var.application_database_name}/database_name"
  with_decryption = false
}

#################
# ReTool resources
#################

module "rds" {
  source = "./modules/rds"

  client_code = var.client_code
  environment = var.environment

  app_name = local.full_app_name
  db_name  = local.full_app_name


  vpc_id                   = data.aws_ssm_parameter.vpc_id.value
  vpc_public_subnets_cidrs = split(",", data.aws_ssm_parameter.vpc_public_subnets_cidrs.value)
  vpc_db_subnet_cidrs      = split(",", data.aws_ssm_parameter.vpc_database_subnets_cidrs.value)
  vpc_db_subnets           = split(",", data.aws_ssm_parameter.vpc_database_subnets.value)
}

module "retool" {
  source = "./modules/retool"

  client_code = var.client_code
  environment = var.environment
  aws_region  = var.aws_region
  app_name    = local.full_app_name

  vpc_id                 = data.aws_ssm_parameter.vpc_id.value
  ecs_cluster_id         = data.aws_ssm_parameter.ecs_cluster_id.value
  alb_id                 = data.aws_ssm_parameter.alb_id.value
  alb_dns_name           = data.aws_ssm_parameter.alb_dns_name.value
  alb_target_id          = data.aws_ssm_parameter.alb_target_id.value
  alb_https_listener_arn = data.aws_ssm_parameter.alb_https_listener_arn.value
  alb_listener_priority  = var.alb_listener_priority
  route_53_zone_id       = data.aws_ssm_parameter.route53_zone_id.value

  subnet_ids            = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  database_subnet_ids   = split(",", data.aws_ssm_parameter.vpc_database_subnets.value)
  security_group_id     = data.aws_ssm_parameter.vpc_default_security_group_id.value
  parent_domain         = var.parent_domain
  restrict_by_source_ip = var.restrict_by_source_ip

  app_port            = 3000
  fargate_cpu         = var.fargate_cpu
  fargate_memory      = var.fargate_memory
  task_instance_count = 1

  db_name        = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/rds/database_name"
  db_port        = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/rds/port"
  db_host        = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/rds/address"
  db_password    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/rds/password"
  db_user        = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/rds/username"
  retool_licence = var.retool_licence_key

  base_tags = local.base_tags
}
