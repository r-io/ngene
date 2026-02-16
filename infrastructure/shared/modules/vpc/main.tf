locals {
  cloudwatch_log_group_name = format("%s-%s-vpc-flowlog-loggroup%s", var.client_code, var.environment, var.region_suffix)
}

#--------------------------------------------------------------
# Log Group  : VPC Flow Logs Cloudwatch
#--------------------------------------------------------------
resource "aws_cloudwatch_log_group" "flow_log_cloudwatch" {
  name = local.cloudwatch_log_group_name
  tags = merge(
    {
      Name  = local.cloudwatch_log_group_name,
      Stack = "network",
    },
    var.base_tags
  )
  retention_in_days = 30
}

#--------------------------------------------------------------
# IAM Role : VPC Flow Logs Cloudwatch
#--------------------------------------------------------------
resource "aws_iam_role" "vpc_flow_log_cloudwatch" {
  name_prefix        = format("%s-%s-flowlog-cw-", var.client_code, var.environment)
  assume_role_policy = data.aws_iam_policy_document.flow_log_cloudwatch_assume_role.json
  description        = "Cloudwatch assume role for VPC flow logs"
  tags = merge(
    {
      Name  = "role_vpc_flow_log_cloudwatch",
      Stack = "network",
    },
    var.base_tags
  )
}

data "aws_iam_policy_document" "flow_log_cloudwatch_assume_role" {
  statement {
    principals {
      type        = "Service"
      identifiers = ["vpc-flow-logs.amazonaws.com"]
    }

    effect  = "Allow"
    actions = ["sts:AssumeRole"]
  }
}

#--------------------------------------------------------------
# IAM Role - Role, Policy Attachment : VPC Flow Logs Cloudwatch
#--------------------------------------------------------------
resource "aws_iam_role_policy_attachment" "vpc_flow_log_cloudwatch" {
  role       = aws_iam_role.vpc_flow_log_cloudwatch.name
  policy_arn = aws_iam_policy.vpc_flow_log_cloudwatch.arn
}

#--------------------------------------------------------------
# IAM Policy : VPC Flow Logs Cloudwatch
#--------------------------------------------------------------
resource "aws_iam_policy" "vpc_flow_log_cloudwatch" {
  name_prefix = format("%s-%s-flowlog-cloudwatch-", var.client_code, var.environment)
  policy      = data.aws_iam_policy_document.vpc_flow_log_cloudwatch.json
  description = "Allow VPC to send flow logs to Cloudwatch"
}

#--------------------------------------------------------------
# IAM Policy Document : VPC Flow Logs Cloudwatch
#--------------------------------------------------------------

data "aws_iam_policy_document" "vpc_flow_log_cloudwatch" {
  statement {
    sid    = "AWSVPCFlowLogsPushToCloudWatch"
    effect = "Allow"
    actions = [
      "logs:CreateLogGroup",
      "logs:CreateLogStream",
      "logs:PutLogEvents",
      "logs:DescribeLogGroups",
      "logs:DescribeLogStreams",
    ]
    resources = ["*"]
  }
}

#--------------------------------------------------------------
# VPC
#--------------------------------------------------------------
module "vpc" {
  source         = "terraform-aws-modules/vpc/aws"
  version        = "3.19.0"
  name           = format("%s-%s-vpc%s", var.client_code, var.environment, var.region_suffix)
  cidr           = var.vpc_cidr
  azs            = var.vpc_azs
  public_subnets = var.vpc_public_subnets

  one_nat_gateway_per_az = false

  enable_dns_hostnames = true
  enable_dns_support   = true

  public_subnet_suffix = "-subnet-public"
  public_subnet_tags   = merge({ Name = format("%s-%s-vpc-subnet-public", var.client_code, var.environment) }, var.base_tags)

  enable_flow_log                  = false
  flow_log_destination_type        = "cloud-watch-logs"
  flow_log_destination_arn         = aws_cloudwatch_log_group.flow_log_cloudwatch.arn
  flow_log_cloudwatch_iam_role_arn = aws_iam_role.vpc_flow_log_cloudwatch.arn

  vpc_flow_log_tags = merge({ Name = format("%s-%s-vpc-flowlog", var.client_code, var.environment) }, var.base_tags)

  tags = merge(
    {
      Name  = format("%s-%s-vpc", var.client_code, var.environment),
      Stack = "network",
    },
    var.base_tags
  )
}

#--------------------------------------------------------------
# Add VPC data to SSM for other deploys to use
#--------------------------------------------------------------

resource "aws_ssm_parameter" "vpc_id" {
  name      = "/${var.environment}/${var.client_code}/vpc/id"
  value     = module.vpc.vpc_id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "vpc.id"
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "vpc_public_subnets" {
  name      = "/${var.environment}/${var.client_code}/vpc/public_subnets"
  value     = join(",", module.vpc.public_subnets)
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "vpc.public_subnets"
      Stack = "network",
    },
    var.base_tags
  )
}
resource "aws_ssm_parameter" "vpc_public_subnets_cidrs" {
  name      = "/${var.environment}/${var.client_code}/vpc/public_subnets_cidrs"
  value     = join(",", var.vpc_public_subnets)
  overwrite = true
  type      = "String"
  tags      = merge({ Name = "vpc.public_subnets_cidrs" }, var.base_tags)
}

resource "aws_ssm_parameter" "vpc_default_security_group_id" {
  name      = "/${var.environment}/${var.client_code}/vpc/default_security_group_id"
  value     = module.vpc.default_security_group_id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "vpc.default_security_group_id"
      Stack = "network",
    },
    var.base_tags
  )
}

