variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }

variable "db_name" { description = "Database name" }
variable "db_username" { description = "Database username" }
variable "db_readonly_username" {
  description = "Database Readonly username"
  default     = "readonly"
}
variable "db_engine" { description = "Database engine" }
variable "db_engine_version" { description = "RDS engine versions" }
variable "db_instance_class" { description = "RDS Instance type" }
variable "db_apply_immediately" { description = "Whether to apply changes immediately" }
variable "db_identifier_suffix" { description = "Suffix to add after client_code, environment and engine" }
variable "db_create_db_option_group" { description = "Whether to create a new option group or reuse existing ones" }
variable "db_option_group_name" {
  description = "name of the optiongroup"
}

variable "db_monitoring_interval" {
  description = "Enhanced monitoring interval"
  default     = 0
}
variable "db_monitoring_role_name" {
  description = "Name of enhanced monitoring role"
  default     = null
}
variable "db_create_monitoring_role" {
  description = ""
  default     = false
}

variable "db_enabled_cloudwatch_logs_exports" {
  type        = list(string)
  description = "Default cloudwatch log groups, defaults to [\"error\"]"
  default     = ["error"]
}

variable "db_maintenance_window" {
  default     = null
  description = "Maintenance window for database"
}
variable "db_multi_az" {
  default     = false
  description = "Use Multi-AZ for database, defaults to false"
}
variable "db_backup_window" {
  default     = null
  description = "Backup window for DB"
}
variable "db_allocated_storage" {
  default     = 32
  description = "Amount of storage to allocate in GB"
}
variable "db_port" {
  default     = 3306
  description = "Database port"
}
variable "db_storage_encrypted" {
  default     = false
  description = "Whether storage should be encrypted - defaults to false"
}
variable "db_engine_mode" {
  description = "RDS Database engine mode, defaults to 'provisioned'"
  default     = "provisioned"
}
variable "db_backup_retention_period" {
  default     = 7
  description = "Retain backups for X days, defaults to 7"
}
variable "db_family" {
  description = "RDS family (For parameter group), defaults to mysql5.7"
  default     = "mysql5.7"
}
variable "db_major_engine_version" {
  description = "RDS major engine version (For option group), defaults to 5.7"
  default     = "5.7"
}
variable "db_deletion_protection" {
  default     = true
  description = "Whether to enable deletion protection, defaults to true"
}

variable "vpc_id" { description = "VPC Id" }
variable "vpc_default_security_group_id" { description = "To whitelist ingress from VPC" }
variable "vpc_db_subnet_ids" { description = "Database subnet ids" }
variable "base_tags" { description = "Base tag to extend" }
