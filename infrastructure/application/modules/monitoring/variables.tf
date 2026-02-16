variable "client_code" {
  description = "Client code for resource naming"
  type        = string
}

variable "environment" {
  description = "Environment name (e.g., dev, staging, prod)"
  type        = string
}

variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "base_tags" {
  description = "Base tags to apply to all resources"
  type        = map(string)
}

variable "alarm_emails" {
  description = "List of email addresses to receive alarm notifications"
  type        = list(string)
}

variable "ecs_cluster_name" {
  description = "Name of the ECS cluster"
  type        = string
}

variable "ecs_service_name" {
  description = "Name of the ECS service"
  type        = string
}

variable "scheduler_cluster_name" {
  description = "Name of the scheduler ECS cluster"
  type        = string
}

variable "scheduler_service_name" {
  description = "Name of the scheduler ECS service"
  type        = string
}

variable "rds_instance_id" {
  description = "RDS instance identifier"
  type        = string
}

variable "alb_arn_suffix" {
  description = "ARN suffix of the ALB"
  type        = string
}

variable "target_group_arn_suffix" {
  description = "ARN suffix of the ALB target group"
  type        = string
}

variable "script_target_group_arn_suffix" {
  description = "ARN suffix of the script ALB target group"
  type        = string
}
