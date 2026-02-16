variable "aws_region" {
  description = "The AWS region things are created in"
  default     = "ap-southeast-2"
  type        = string
}

variable "client_code" {
  description = "client code"
  type        = string
}

variable "sub_domain" {
  description = "Sub domain of application"
  type        = string
}

variable "script_domain" {
  description = "Sub domain of ngene scripts"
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

variable "environment" {
  description = "Environment name: dev, test, uat, prod"
  type        = string
}

variable "app_port" {
  description = "Port the app is run on, eg 1337"
}

variable "instance_count" {
  default     = 1
  description = "Min Tasks for Strapi"
}

variable "fargate_cpu" {
  default     = 1024
  description = "Provisioned Fargate CPU"
}

variable "fargate_memory" {
  default     = 2048
  description = "Provisioned Fargate memory"
}

variable "script_instance_count" {
  default     = 1
  description = "Min Tasks for Scripts"
}

variable "script_fargate_cpu" {
  default     = 1024
  description = "Provisioned Fargate CPU"
}

variable "script_fargate_memory" {
  default     = 2048
  description = "Provisioned Fargate memory"
}

variable "alb_listener_priority" {
  default     = 110
  description = "Priority for the HTTPs listen on the shared ALB, increemebt by 10 per application using the shared ALB"
}
variable "script_alb_listener_priority" {
  default     = 120
  description = "Priority for the HTTPs listen on the shared ALB, increemebt by 10 per application using the shared ALB"
}

variable "db_size" {
  default     = "db.t3.micro"
  description = "Size of RDS instance"
}

variable "use_private_database" {
  description = "put the database in a private subnet with no access to the world"
  type        = bool
  default     = true
}

variable "db_name" {
  description = "RDS database name"
}

## Frontend
variable "cdn_domain" {
  description = "domain name"
  type        = string
}
variable "cdn_aliases" {
  description = "Alternative domain names for the cdn to use"
  type        = list(string)
}

variable "alarm_emails" {
  description = "List of email addresses to receive CloudWatch alarm notifications"
  type        = list(string)
  default     = []
}
