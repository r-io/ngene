variable "aws_region" {
  description = "The AWS region things are created in"
  default     = "ap-southeast-2"
  type        = string
}

variable "client_code" {
  description = "client code"
  type        = string
}

variable "parent_domain" {
  description = "Domain of application"
  type        = string
}

variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "application_database_name" {
  description = "Name of the application database ReTool will be used to connect to"
  type        = string
}

variable "environment" {
  description = "Environment name: dev, test, uat, prod"
  type        = string
}

variable "fargate_cpu" {
  default     = 256
  description = "Provisioned Fargate CPU"
}

variable "fargate_memory" {
  default     = 512
  description = "Provisioned Fargate memory"
}

variable "alb_listener_priority" {
  default     = 110
  description = "Priority for the HTTPs listen on the shared ALB, increemebt by 10 per application using the shared ALB"
}

variable "retool_licence_key" {
  description = "reTool licence key, login to retool.com "
}

variable "restrict_by_source_ip" {
  description = "restrict access to reTool to only this ip"
}
