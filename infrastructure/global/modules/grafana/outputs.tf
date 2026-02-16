output "dns_check_ids" {
  description = "Map of domain names to their corresponding check IDs"
  value       = { for k, v in grafana_synthetic_monitoring_check.dns_checks : k => v.id }
}

output "http_check_ids" {
  description = "Map of URLs to their corresponding check IDs"
  value       = { for k, v in grafana_synthetic_monitoring_check.http_checks : k => v.id }
}
