terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
  }
  required_version = ">= 1.1.9"
  backend "remote" {}
}

provider "aws" {
  region = var.aws_region
  # profile = "choic-ngene"
}

# ssl cert needs to exist in us-east-1
provider "aws" {
  region = "us-east-1"
  alias  = "east"
  # profile = "choic-ngene"
}

locals {
  full_app_name = var.app_name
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

#--------------------------------------------------------------
# RDS Cluster - MySQL
# --------------------------------------------------------------
module "rds" {
  source      = "./modules/rds/"
  client_code = var.client_code
  environment = var.environment

  db_username = "admin"

  db_name = var.db_name

  db_family               = "mysql8.0"
  db_engine               = "mysql"
  db_engine_version       = "8.0.40"
  db_major_engine_version = "8.0"

  db_instance_class          = var.db_size
  db_create_db_option_group  = true
  db_option_group_name       = "mysql-options"
  db_deletion_protection     = true
  db_allocated_storage       = 32
  db_multi_az                = false
  db_apply_immediately       = true
  db_identifier_suffix       = local.full_app_name
  db_backup_retention_period = 30

  vpc_id                        = data.aws_ssm_parameter.vpc_id.value
  vpc_db_subnet_ids             = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  vpc_default_security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value

  base_tags = local.base_tags
}

# --------------------------------------------------------------
# S3 - Strapi Media Upload
# --------------------------------------------------------------
module "strapi_upload" {
  source      = "./modules/upload-bucket/"
  client_code = var.client_code
  environment = var.environment
  app_name    = local.full_app_name

  base_tags = local.base_tags
}

# --------------------------------------------------------------
# Container Registery
# --------------------------------------------------------------
module "ecr" {
  source      = "./modules/ecr/"
  client_code = var.client_code
  environment = var.environment
  region      = var.aws_region

  vpc_id                        = data.aws_ssm_parameter.vpc_id.value
  vpc_endpoint_subnets          = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  vpc_private_subnet_cidrs      = split(",", data.aws_ssm_parameter.vpc_public_subnets_cidrs.value)
  vpc_default_security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value

  ecr_name                 = local.full_app_name
  region_suffix            = ""
  ecr_image_tag_mutability = "MUTABLE"

  base_tags = local.base_tags
}

module "script_ecr" {
  source      = "./modules/ecr/"
  client_code = var.client_code
  environment = var.environment
  region      = var.aws_region

  vpc_id                        = data.aws_ssm_parameter.vpc_id.value
  vpc_endpoint_subnets          = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  vpc_private_subnet_cidrs      = split(",", data.aws_ssm_parameter.vpc_public_subnets_cidrs.value)
  vpc_default_security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value

  ecr_name                 = "ngene-scripts"
  region_suffix            = ""
  ecr_image_tag_mutability = "MUTABLE"

  base_tags = local.base_tags
}

resource "aws_ses_domain_identity" "ses" {
  domain = var.parent_domain
}

#--------------------------------------------------------------
# Web Application
#--------------------------------------------------------------
module "strapi_keys" {
  source      = "./modules/strapi-keys"
  client_code = var.client_code
  environment = var.environment
  app_name    = local.full_app_name

  base_tags = local.base_tags
}

# used to get the current account id
data "aws_caller_identity" "current" {}
locals {
  arn_account_id = "${var.aws_region}:${data.aws_caller_identity.current.account_id}"
}

module "fargate_app" {
  source = "./modules/fargate-app"

  client_code = var.client_code
  environment = var.environment
  region      = var.aws_region
  app_name    = local.full_app_name

  vpc_id                 = data.aws_ssm_parameter.vpc_id.value
  alb_id                 = data.aws_ssm_parameter.alb_id.value
  alb_dns_name           = data.aws_ssm_parameter.alb_dns_name.value
  alb_target_id          = data.aws_ssm_parameter.alb_target_id.value
  alb_https_listener_arn = data.aws_ssm_parameter.alb_https_listener_arn.value
  alb_listener_priority  = var.alb_listener_priority
  route_53_zone_id       = data.aws_ssm_parameter.route53_zone_id.value

  subnet_ids        = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value
  parent_domain     = var.parent_domain
  sub_domain        = var.sub_domain

  ecr_repository_url   = module.ecr.ecr_repository_url
  ecr_app_image_tag    = "latest"
  app_port             = var.app_port
  fargate_cpu          = var.fargate_cpu
  fargate_memory       = var.fargate_memory
  task_instance_count  = var.instance_count
  db_name              = var.db_name
  db_identifier_suffix = var.app_name

  strapi_env_vars = {
    db_name        = var.db_name
    region         = var.aws_region
    AWS_BUCKET_URL = module.strapi_upload.upload_bucket_url
    AWS_REGION     = var.aws_region
    PUBLIC_URL     = "https://${var.sub_domain}.${var.parent_domain}"
    ## Secrets vars from AWS Parameter Store ##
    AWS_BUCKET       = module.strapi_upload.upload_bucket_name
    db_port          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/port"
    db_host          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/address"
    db_password      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/password"
    db_user          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/username"
    ngene_api_key    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ngene_api_key"
    app_keys         = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/app-keys"
    api_token_salt   = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/api-token-salt"
    admin_jwt_secret = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/admin-jwt-secret"
    jwt_secret       = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/jwt-secret"
    cors_url         = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/cors-url"
    frontend_url     = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/frontend-url"
    stripe_key       = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/stripe-key"
    stripe_price_ids = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/stripe-price-ids"
    google_recaptcha_secret_key = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/google-recaptcha-secret-key"
    default_email    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/default-email"
    ecs_cluster      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ecs/cluster-name"
    ecs_service      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ecs/service-name"
    ecs_s_cluster    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}-scripts/ecs/cluster-name"
    ecs_s_service    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}-scripts/ecs/service-name"
    scripts_endpoint = "https://${var.script_domain}.${var.parent_domain}/api/script"
  }

  upload_bucket_arn   = module.strapi_upload.upload_bucket_arn
  script_cluster_name = module.ngene_scripts_app.ecs_cluster_name

  base_tags = local.base_tags
}

module "scheduler" {
  source = "./modules/scheduler"

  client_code = var.client_code
  environment = var.environment
  region      = var.aws_region
  app_name    = local.full_app_name

  vpc_id = data.aws_ssm_parameter.vpc_id.value

  subnet_ids        = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value

  ecr_repository_url   = module.ecr.ecr_repository_url
  ecr_app_image_tag    = "latest"
  app_port             = var.app_port
  fargate_cpu          = var.fargate_cpu
  fargate_memory       = var.fargate_memory
  db_name              = var.db_name
  db_identifier_suffix = var.app_name

  strapi_env_vars = {
    db_name        = var.db_name
    region         = var.aws_region
    AWS_BUCKET_URL = module.strapi_upload.upload_bucket_url
    AWS_REGION     = var.aws_region
    PUBLIC_URL     = "https://${var.sub_domain}.${var.parent_domain}"
    ## Secrets vars from AWS Parameter Store ##
    AWS_BUCKET       = module.strapi_upload.upload_bucket_name
    db_port          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/port"
    db_host          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/address"
    db_password      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/password"
    db_user          = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/rds/${local.full_app_name}/username"
    ngene_api_key    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ngene_api_key"
    app_keys         = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/app-keys"
    api_token_salt   = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/api-token-salt"
    admin_jwt_secret = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/admin-jwt-secret"
    jwt_secret       = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/jwt-secret"
    cors_url         = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/cors-url"
    frontend_url     = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/frontend-url"
    stripe_key       = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/stripe-key"
    google_recaptcha_secret_key = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/google-recaptcha-secret-key"
    default_email    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/default-email"
    ecs_cluster      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ecs/cluster-name"
    ecs_service      = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}/ecs/service-name"
    ecs_s_cluster    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}-scripts/ecs/cluster-name"
    ecs_s_service    = "arn:aws:ssm:${local.arn_account_id}:parameter/${var.environment}/${var.client_code}/${local.full_app_name}-scripts/ecs/service-name"
    scripts_endpoint = "https://${var.script_domain}.${var.parent_domain}/api/script"
  }

  upload_bucket_arn = module.strapi_upload.upload_bucket_arn

  script_cluster_name = module.ngene_scripts_app.ecs_cluster_name
  strapi_cluster_name = module.fargate_app.ecs_cluster_name

  script_service_arn = module.ngene_scripts_app.ecs_service_arn
  strapi_service_arn = module.fargate_app.ecs_service_arn

  base_tags = local.base_tags
}

module "ngene_scripts_app" {
  source = "./modules/scripts-app"

  client_code = var.client_code
  environment = var.environment
  region      = var.aws_region
  app_name    = "ngene-scripts"

  vpc_id                 = data.aws_ssm_parameter.vpc_id.value
  alb_id                 = data.aws_ssm_parameter.alb_id.value
  alb_dns_name           = data.aws_ssm_parameter.alb_dns_name.value
  alb_target_id          = data.aws_ssm_parameter.alb_target_id.value
  alb_https_listener_arn = data.aws_ssm_parameter.alb_https_listener_arn.value
  alb_listener_priority  = var.script_alb_listener_priority
  route_53_zone_id       = data.aws_ssm_parameter.route53_zone_id.value

  subnet_ids        = split(",", data.aws_ssm_parameter.vpc_public_subnets.value)
  security_group_id = data.aws_ssm_parameter.vpc_default_security_group_id.value
  parent_domain     = var.parent_domain
  sub_domain        = var.script_domain

  ecr_repository_url   = module.script_ecr.ecr_repository_url
  ecr_app_image_tag    = "latest"
  app_port             = 80
  fargate_cpu          = var.script_fargate_cpu
  fargate_memory       = var.script_fargate_memory
  task_instance_count  = var.script_instance_count
  db_name              = var.db_name
  db_identifier_suffix = var.app_name

  strapi_env_vars = {}

  base_tags = local.base_tags
}

module "monitoring" {
  source = "./modules/monitoring"

  client_code = var.client_code
  environment = var.environment
  app_name    = local.full_app_name
  base_tags   = local.base_tags

  alarm_emails = var.alarm_emails

  ecs_cluster_name = module.fargate_app.ecs_cluster_name
  ecs_service_name = module.fargate_app.ecs_service_name
  rds_instance_id  = module.rds.rds_cluster_id

  scheduler_cluster_name = module.scheduler.ecs_cluster_name
  scheduler_service_name = module.scheduler.ecs_service_name

  alb_arn_suffix                 = join("/", slice(split("/", data.aws_ssm_parameter.alb_id.value), 1, length(split("/", data.aws_ssm_parameter.alb_id.value))))
  target_group_arn_suffix        = module.fargate_app.target_group_arn_suffix
  script_target_group_arn_suffix = module.ngene_scripts_app.target_group_arn_suffix
}
