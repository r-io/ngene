## Naming
variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "aws_region" { description = "AWS Region" }
variable "app_name" { description = "name of the application" }

## System Resource allocations
variable "fargate_cpu" { description = "fargate CPU config to use" }
variable "fargate_memory" { description = "fargate memory config to use" }
variable "task_instance_count" { description = "Number of instance to run of the task" }

## App Configuration
variable "db_name" {
  description = "Name of the reTool configuration database"
  type        = string
}
variable "db_host" {
  description = "Host of the reTool configuration database"
  type        = string
}
variable "db_port" {
  description = "port to connect to the reTool configuration database"
  type        = string
}
variable "db_user" {
  description = "username to connect to the reTool configuration database"
  type        = string
}
variable "db_password" {
  description = "password the use db_user allowing connection to the reTool configuration database"
  type        = string
}
variable "retool_licence" {
  description = "Licence key for retool, see retool.com for details"
  type        = string
}
variable "scripts_endpoint" {
  description = "url to the script api"
  type        = string
}
variable "ngene_api_key" {
  description = "API key to use protected API routes"
  type        = string
}





## Connectivity and config
variable "vpc_id" { description = "create a VPC private link end point so the private subnets can access ecr" }
variable "ecs_cluster_id" { description = "reTool is added to an existing cluster, the same as the app who's database it will manage" }
variable "subnet_ids" { description = "subnet ids to attach to" }
variable "database_subnet_ids" { description = "database subnet id's to attach to" }
variable "alb_target_id" { description = "which alb target to attach to" }
variable "alb_id" {}
variable "alb_dns_name" {}
variable "alb_https_listener_arn" {}
variable "alb_listener_priority" {}
variable "parent_domain" {}
variable "app_port" {}

## Security
variable "security_group_id" {}
variable "base_tags" { description = "Base tag to extend" }

variable "route_53_zone_id" { description = "Route 53 Zone to add apps to" }

variable "restrict_by_source_ip" {
  description = "restrict access to reTool to only this ip"
}
