variable "client_code" {
  description = "client code"
  type        = string
}

variable "environment" {
  description = "Environment name: dev, test, uat, prod"
  type        = string
}

variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "base_tags" {
  description = "Base tag to extend"
}