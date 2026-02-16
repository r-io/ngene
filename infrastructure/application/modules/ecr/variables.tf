variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "region" { description = "Region to setup ECR in" }
variable "region_suffix" {
  default     = ""
  description = "Subnet ids to associate with VPC Endpoints"
}

variable "vpc_id" { description = "create a VPC private link end point so the private subnets can access ecr" }
variable "vpc_endpoint_subnets" { description = "private subnets allowed to access VPC private link endpoints" }
variable "vpc_private_subnet_cidrs" { description = "private Subnet CIDR's" }
variable "vpc_default_security_group_id" { description = "security group for vpc endpoint" }

variable "ecr_name" { description = "Unprefixed repository name" }
variable "ecr_image_tag_mutability" {
  default     = "IMMUTABLE"
  description = "The tag mutability setting for the repository. One of 'MUTABLE' or 'IMMUTABLE'"
}
variable "base_tags" { description = "Base tag to extend" }
