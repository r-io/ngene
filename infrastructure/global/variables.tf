variable "aws_region" {
  description = "The AWS region things are created in"
  default     = "ap-southeast-2"
  type        = string
}

variable "client_code" {
  description = "client code"
  type        = string
}

variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "environment" {
  description = "Environment name: dev, stge, test, prod"
  type        = string
}

variable "new_route53" {
  description = "New Route 53 and domain created, false if domain already exists"
  default     = false
}

variable "parent_domain" {
  description = "Domain for route53 (if Applicable)"
  type        = string
  default     = ""
}

variable "existing_primary_zone_id" {
  description = "Hosted zone id, of an existing zone (generally created via domain registration)"
}

variable "new_deploy" {
  description = "Create new pipeline deploy user"
  default     = false
}

variable "grafana_cloud_access_policy_token" {
  description = "Grafana Cloud access policy token"
  type        = string
  sensitive   = true
}

variable "grafana_monitor_domains" {
  description = "List of domains to monitor DNS records for, with optional labels per domain"
  type = list(object({
    domain = string
    labels = map(string)
  }))
  default = []
}

variable "grafana_monitor_urls" {
  description = "List of URLs to monitor HTTP status for, with optional labels per URL"
  type = list(object({
    url    = string
    labels = map(string)
  }))
  default = []
}

variable "grafana_alert_emails" {
  description = "List of email addresses to receive Grafana alert notifications"
  type        = list(string)
  default     = []
}
