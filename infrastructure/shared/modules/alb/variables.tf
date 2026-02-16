variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "vpc_id" { description = "VPC ID the ALB will serve" }
variable "public_subnet_ids" { description = "Subnet ids the alb will attach to" }
variable "security_group_ids" { description = "Security groups to attach to the ALB" }
variable "route_53_zone_id" { description = "Route 53 Zone to add apps to" }
variable "app_name" { description = "" }
variable "app_port" { description = "" }
variable "base_tags" { description = "Base tag to extend" }

variable "parent_domain" {}