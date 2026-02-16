provider "aws" {
  region = var.aws_region
  # profile = "choic-ngene" # Uncomment to use for planning locally. do not commit this uncommented
}

terraform {
  required_version = ">= 1.1.9"
  backend "remote" {}
  required_providers {
    aws = "4.67.0"
  }
}

locals {
  base_tags = {
    Environment = var.environment
    Deployer    = "terraform"
    Vendor      = "4mation"
    Application = var.app_name
  }
}

#--------------------------------------------------------------
# VPC, 4M Cloud Link and Cloudwatch Flow Logs - Sydney
#--------------------------------------------------------------
module "vpc" {
  source      = "./modules/vpc"
  client_code = var.client_code
  environment = var.environment

  vpc_cidr = var.vpc_cidr
  vpc_azs  = var.vpc_azs

  vpc_public_subnets = var.vpc_public_subnets

  base_tags = local.base_tags
}


#--------------------------------------------------------------
# Data created from Global deploy
#--------------------------------------------------------------

data "aws_ssm_parameter" "route53_zone_id" {
  name            = "/${var.environment}/${var.client_code}/route53/primary/zone_id"
  with_decryption = false
  count           = 0
}


#--------------------------------------------------------------
# Application Load Balancer
# --------------------------------------------------------------
module "alb" {
  source      = "./modules/alb"
  client_code = var.client_code
  environment = var.environment

  vpc_id             = module.vpc.vpc_id
  public_subnet_ids  = module.vpc.vpc_public_subnets
  security_group_ids = [module.vpc.vpc_default_security_group_id]

  route_53_zone_id = var.new_route53 ? data.aws_ssm_parameter.route53_zone_id[0].value : false

  app_name      = var.app_name
  app_port      = var.app_port
  parent_domain = var.parent_domain

  base_tags = local.base_tags
}