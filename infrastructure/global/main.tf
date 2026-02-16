provider "aws" {
  region = var.aws_region
  # profile = "choic"  # For debugging, comment out before committing
}

terraform {
  required_version = ">= 1.2.4"
  backend "remote" {}

  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 3.22.3"
    }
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
# User IAM for app
#--------------------------------------------------------------
module "deploy-user" {
  source = "./modules/deploy-user"

  count = var.new_deploy ? 1 : 0

  client_code = var.client_code
  environment = var.environment
  base_tags   = local.base_tags
}

module "zone" {
  source = "./modules/route53"

  new_route53 = var.new_route53

  client_code = var.client_code
  environment = var.environment

  primary                  = var.parent_domain
  existing_primary_zone_id = var.existing_primary_zone_id

  records   = {}
  base_tags = local.base_tags
}

#--------------------------------------------------------------
# Grafana Health Checks
#--------------------------------------------------------------
module "grafana_health_checks" {
  source = "./modules/grafana"

  grafana_cloud_access_policy_token = var.grafana_cloud_access_policy_token

  dns_domains = var.grafana_monitor_domains
  http_urls   = var.grafana_monitor_urls

  alert_email_recipients = var.grafana_alert_emails
}
