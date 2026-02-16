variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "base_tags" { description = "Base tag to extend" }
variable "app_name" {
  description = "Name of the application"
  type        = string
}