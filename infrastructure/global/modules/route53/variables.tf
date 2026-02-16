variable "client_code" { description = "Client code e.g. ABC" }
variable "environment" { description = "Environment - dev/stage/prod etc." }

variable "new_route53" { description = "If true create a new hosted zone, if false then existing_primary_zone_id must be set with an existing zone id" }
variable "primary" { description = "The primary domain for the zone, used if new_route53 is true" }
variable "existing_primary_zone_id" { description = "If the hosted zone already exists in AWS then put the zone id here, use this or var.primary" }
variable "records" {
  description = "a map of all records on this zone"
  type        = map(any)
  default     = {}
}

variable "base_tags" { description = "Base tag to extend" }
