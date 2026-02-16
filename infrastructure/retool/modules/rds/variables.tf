variable "client_code" {
  description = "Client code e.g. ABC"
  type        = string
}
variable "environment" {
  description = "Environment - dev/stage/prod etc."
  type        = string
}

# Networking
variable "vpc_id" {
  description = "VPC Id"
  type        = string
}

variable "vpc_public_subnets_cidrs" {
  description = "Public subnet cidrs, to allow public subnets to connect to the db"
  type        = list(any)
}

variable "vpc_db_subnet_cidrs" {
  description = "Database subnet cidrs"
  type        = list(any)
}

variable "vpc_db_subnets" {
  description = "Database subnets"
  type        = list(any)
}

# Naming
variable "app_name" {
  description = "Name of the application this database serves"
  type        = string
}
variable "db_name" {
  description = "Name of the database and its cluster"
  type        = string
}

# Database Configuration
variable "min_capacity" {
  description = "Minimum number of instance to run"
  type        = number
  default     = 1
}

variable "max_capacity" {
  description = "Maximum number of instance to run"
  type        = number
  default     = 1
}