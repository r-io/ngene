variable "dns_domains" {
  description = "List of domains to monitor DNS records for, with optional labels per domain"
  type = list(object({
    domain = string
    labels = map(string)
  }))
}

variable "http_urls" {
  description = "List of URLs to monitor HTTP status for, with optional labels per URL"
  type = list(object({
    url    = string
    labels = map(string)
  }))
}

variable "grafana_cloud_access_policy_token" {
  description = "Grafana Cloud access policy token"
  type        = string
  sensitive   = true
}

variable "alert_email_recipients" {
  description = "List of email addresses to receive alert notifications"
  type        = list(string)
  default     = []
}
