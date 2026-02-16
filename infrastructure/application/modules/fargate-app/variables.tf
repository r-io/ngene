## Naming
variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "region" { description = "AWS Region" }
variable "app_name" { description = "name of the application" }

## System Resource allocations
variable "fargate_cpu" { description = "fargate CPU config to use" }
variable "fargate_memory" { description = "fargate memory config to use" }
variable "task_instance_count" { description = "Number of instance to run of the task" }

## Connectivity and config
variable "vpc_id" { description = "create a VPC private link end point so the private subnets can access ecr" }
variable "ecr_repository_url" { description = "url used to get the application docker image" }
variable "ecr_app_image_tag" { description = "tag to use for the ecr image" }
variable "subnet_ids" { description = "subnet id to attach to" }
variable "alb_target_id" { description = "which alb target to attach to" }
variable "alb_id" {}
variable "alb_dns_name" {}
variable "alb_https_listener_arn" {}
variable "alb_listener_priority" {}
variable "sub_domain" {}
variable "parent_domain" {}
variable "app_port" {}
variable "db_name" {}
variable "db_identifier_suffix" {}

## Security
variable "security_group_id" {}
variable "base_tags" { description = "Base tag to extend" }

variable "container_info" {
  type    = map(any)
  default = {}
}

variable "strapi_env_vars" {
  type    = map(any)
  default = {}
}

variable "upload_bucket_arn" {
  description = "ARN of s3 bucket that instance will use to store uploaded files"
  type        = string
}

variable "script_cluster_name" {
  description = "Name of the Ngene Scripts ECS Cluster "
  type        = string
}

variable "route_53_zone_id" { description = "Route 53 Zone to add apps to" }
