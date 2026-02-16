variable "aws_region" {
  description = "The AWS region things are created in"
  default     = "ap-southeast-2"
  type        = string
}

variable "client_code" {
  description = "client code"
  type        = string
}

variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "environment" {
  description = "Environment name: dev, stge, test, prod"
  type        = string
}

variable "vpc_cidr" {
  description = "VPC CIDR Block type"
  type        = string
}

variable "vpc_azs" {
  type        = list(string)
  description = "VPC availability zones"
  default     = ["ap-southeast-2a", "ap-southeast-2b", "ap-southeast-2c"]
}

variable "vpc_public_subnets" {
  type        = list(string)
  description = "Subnet CIDRs"
}

variable "new_route53" {
  description = "Create new Route53 zone"
  default     = false
}

variable "app_port" {
  description = "Port the app is run on, eg 1337"
}


variable "parent_domain" {}