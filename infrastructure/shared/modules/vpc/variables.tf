variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }
variable "vpc_cidr" { description = "CIDR of the VPC" }
variable "vpc_azs" { description = "List of AZs" }
variable "vpc_public_subnets" {
  description = "List of public subnet CIDR's"
  type        = list(string)
}

variable "region_suffix" {
  default     = ""
  description = "List of database subnet CIDR's"
}
variable "base_tags" { description = "Base tag to extend" }
