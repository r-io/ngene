data "aws_caller_identity" "current" {}

locals {
  ecr_name     = format("%s-%s-repository", var.environment, var.ecr_name)
  ecr_username = format("%s-%s-%s-user", var.client_code, var.environment, var.ecr_name)
}

#--------------------------------------------------------------
# ECR
#--------------------------------------------------------------
module "ecr" {
  source               = "cloudposse/ecr/aws"
  version              = "0.34.0"
  name                 = local.ecr_name
  image_tag_mutability = var.ecr_image_tag_mutability
  tags = merge(
    {
      Name  = local.ecr_name,
      Stack = "application",
    },
    var.base_tags
  )
  use_fullname = true
}


resource "aws_ssm_parameter" "ecr_registry_id" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/id"
  value     = module.ecr.registry_id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.id",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecr_repository_url" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/url"
  value     = module.ecr.repository_url
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.url",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecr_repository_arn" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/repository_arn"
  value     = module.ecr.repository_arn
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.repository_arn",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecr_repository_name" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/repository_name"
  value     = module.ecr.repository_name
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.repository_name",
      Stack = "application",
    },
    var.base_tags
  )
}
