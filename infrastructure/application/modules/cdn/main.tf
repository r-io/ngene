#--------------------------------------------------------------
# Setup the application frontend
#--------------------------------------------------------------
variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }

variable "app_name" {
  description = "unprefixed application name"
}

variable "domain" { description = "parent domain that hosts the zone" }
variable "aliases" { description = "subdomain or domain used for cdn" }
variable "parent_zone_id" { description = "zone id of preeixisting zone" }

locals {
  name_prefix = format("%s-%s", var.client_code, var.environment)
  app_name    = format("%s-%s-%s", var.client_code, var.environment, var.app_name)
  base_tags = {
    Application = var.app_name
    Stack       = "app"
    Environment = var.environment
    Deployer    = "terraform"
    Vendor      = "4mation"
  }
}

terraform {
  required_providers {
    aws = {
      source                = "hashicorp/aws"
      version               = "~> 4.0"
      configuration_aliases = [aws.main, aws.east]
    }
  }
}

# create acm and explicitly set it to us-east-1 provider
module "acm_request_certificate" {
  source = "cloudposse/acm-request-certificate/aws"
  providers = {
    aws = aws.east
  }

  version                           = "0.16.0"
  zone_id                           = var.parent_zone_id
  domain_name                       = var.domain
  subject_alternative_names         = var.aliases
  process_domain_validation_options = true
  ttl                               = "300"
}

# CDN and origin buckets
module "cloudfront_s3_cdn" {
  source = "cloudposse/cloudfront-s3-cdn/aws"
  providers = {
    aws = aws.main
  }
  version           = "0.82.5"
  namespace         = var.client_code
  stage             = var.environment
  name              = var.app_name
  aliases           = var.aliases
  dns_alias_enabled = true
  parent_zone_id    = var.parent_zone_id

  cors_allowed_headers = ["*"]
  cors_allowed_methods = ["GET", "HEAD", "PUT", "POST"]
  cors_allowed_origins = ["*"]
  cors_expose_headers  = ["ETag"]
  forward_query_string = true
  forward_cookies      = "all"

  acm_certificate_arn     = module.acm_request_certificate.arn
  allow_ssl_requests_only = false

  depends_on = [module.acm_request_certificate]

  website_enabled = true
  custom_error_response = [
    {
      error_caching_min_ttl = "300"
      error_code            = "404"
      response_code         = "200"
      response_page_path    = "/index.html"
    }
  ]

  tags = merge({ Name = "${local.name_prefix}-${var.app_name}" }, local.base_tags)
}


resource "aws_s3_bucket_policy" "spa" {
  bucket = module.cloudfront_s3_cdn.s3_bucket
  policy = <<EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::${module.cloudfront_s3_cdn.s3_bucket}/*"
        }
    ]
}
EOF

  depends_on = [module.cloudfront_s3_cdn]
}


resource "aws_ssm_parameter" "cloudfront_endpoint" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/frontend_cloudfront_url"
  value     = module.cloudfront_s3_cdn.cf_domain_name
  overwrite = true
  type      = "String"
  tags      = merge({ Name = var.app_name }, local.base_tags)
}

resource "aws_ssm_parameter" "endpoint" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/frontend_url"
  value     = var.domain
  overwrite = true
  type      = "String"
  tags      = merge({ Name = var.app_name }, local.base_tags)
}
