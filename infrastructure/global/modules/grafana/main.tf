terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 3.22.3"
    }
  }
}

provider "grafana" {
  alias                     = "cloud"
  cloud_access_policy_token = var.grafana_cloud_access_policy_token
}

data "grafana_cloud_stack" "choicemetrics" {
  provider = grafana.cloud
  slug     = "choicemetrics"
}

resource "grafana_cloud_access_policy" "health_checks_metrics_publish" {
  provider = grafana.cloud

  region = "prod-au-southeast-1"
  name   = "metric-publisher-for-health-checks"
  scopes = ["metrics:write", "stacks:read", "logs:write", "traces:write", "alerts:write"]
  realm {
    type       = "stack"
    identifier = data.grafana_cloud_stack.choicemetrics.id
  }
}

resource "grafana_cloud_access_policy_token" "health_checks_metrics_publish" {
  provider = grafana.cloud

  region           = "prod-au-southeast-1"
  access_policy_id = grafana_cloud_access_policy.health_checks_metrics_publish.policy_id
  name             = "metric-publisher-for-health-checks"
}

resource "grafana_synthetic_monitoring_installation" "health_checks_installation" {
  provider = grafana.cloud

  stack_id              = data.grafana_cloud_stack.choicemetrics.id
  metrics_publisher_key = grafana_cloud_access_policy_token.health_checks_metrics_publish.token
}

resource "grafana_cloud_stack_service_account" "health_checks_sa" {
  provider   = grafana.cloud
  stack_slug = data.grafana_cloud_stack.choicemetrics.slug

  name        = "health_checks_sa"
  role        = "Admin"
  is_disabled = false
}

resource "grafana_cloud_stack_service_account_token" "health_checks_sa_token" {
  provider   = grafana.cloud
  stack_slug = data.grafana_cloud_stack.choicemetrics.slug

  name               = "health_checks_sa_token"
  service_account_id = grafana_cloud_stack_service_account.health_checks_sa.id
}

provider "grafana" {
  alias = "health_checks"

  url  = data.grafana_cloud_stack.choicemetrics.url
  auth = grafana_cloud_stack_service_account_token.health_checks_sa_token.key

  sm_access_token = grafana_synthetic_monitoring_installation.health_checks_installation.sm_access_token
  sm_url          = grafana_synthetic_monitoring_installation.health_checks_installation.stack_sm_api_url
}

data "grafana_synthetic_monitoring_probes" "main" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]
}

# DNS Record Checks
resource "grafana_synthetic_monitoring_check" "dns_checks" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  count = length(var.dns_domains)

  job     = "DNS Check - ${var.dns_domains[count.index].domain}"
  target  = var.dns_domains[count.index].domain
  enabled = true
  probes  = [data.grafana_synthetic_monitoring_probes.main.probes.Sydney]
  labels  = var.dns_domains[count.index].labels

  settings {
    dns {}
  }
}

# HTTP Status Checks
resource "grafana_synthetic_monitoring_check" "http_checks" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]
  count      = length(var.http_urls)

  job     = "HTTP Check - ${var.http_urls[count.index].url}"
  target  = var.http_urls[count.index].url
  enabled = true
  probes  = [data.grafana_synthetic_monitoring_probes.main.probes.Sydney]
  labels  = var.http_urls[count.index].labels

  settings {
    http {
      method              = "GET"
      valid_http_versions = ["HTTP/1.1", "HTTP/2.0"]
      fail_if_not_ssl     = true
    }
  }
}

resource "grafana_folder" "health_checks" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  title = "Health Check Alerts"
}


data "grafana_data_source" "default_prometheus" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  name = "grafanacloud-choicemetrics-prom"
}

# Alert Rules for DNS Checks
resource "grafana_rule_group" "dns_check_alerts" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  count = length(var.dns_domains)

  name             = "DNS Check Alert - ${replace(var.dns_domains[count.index].domain, "/", "_")}"
  folder_uid       = grafana_folder.health_checks.uid
  interval_seconds = 60

  rule {
    name      = "DNS Check Failed - ${replace(var.dns_domains[count.index].domain, "/", "_")}"
    condition = "C"
    data {
      ref_id = "A"
      relative_time_range {
        from = 300
        to   = 0
      }
      datasource_uid = data.grafana_data_source.default_prometheus.uid
      model = jsonencode({
        expr          = "probe_success{job=\"${grafana_synthetic_monitoring_check.dns_checks[count.index].job}\"} == 0"
        intervalMs    = 1000
        maxDataPoints = 43200
        refId         = "A"
      })
    }

    data {
      ref_id = "B"
      relative_time_range {
        from = 0
        to   = 0
      }
      datasource_uid = "__expr__"
      model = jsonencode({
        conditions = [
          {
            evaluator = {
              params = []
              type   = "gt"
            }
            operator = {
              type = "and"
            }
            query = {
              params = ["B"]
            }
            reducer = {
              params = []
              type   = "last"
            }
            type = "query"
          }
        ]
        datasource = {
          type = "__expr__"
          uid  = "__expr__"
        }
        settings = {
          mode             = "replaceNN"
          replaceWithValue = 0
        }
        expression    = "A"
        intervalMs    = 1000
        maxDataPoints = 43200
        reducer       = "last"
        refId         = "B"
        type          = "reduce"
      })
    }

    data {
      ref_id = "C"
      relative_time_range {
        from = 0
        to   = 0
      }
      datasource_uid = "__expr__"
      model = jsonencode({
        conditions = [
          {
            evaluator = {
              params = [0]
              type   = "eq"
            }
            operator = {
              type = "and"
            }
            query = {
              params = ["C"]
            }
            reducer = {
              params = []
              type   = "last"
            }
            type = "query"
          }
        ]
        datasource = {
          type = "__expr__"
          uid  = "__expr__"
        }
        expression    = "B"
        intervalMs    = 1000
        maxDataPoints = 43200
        refId         = "C"
        type          = "threshold"
      })
    }

    no_data_state  = "OK"
    exec_err_state = "Error"
    for            = "5m"
  }
}

# Alert Rules for HTTP Checks
resource "grafana_rule_group" "http_check_alerts" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  count = length(var.http_urls)

  name             = "HTTP Check Alert - ${replace(var.http_urls[count.index].url, "/", "_")}"
  folder_uid       = grafana_folder.health_checks.uid
  interval_seconds = 60

  rule {
    name      = "HTTP Check Failed - ${replace(var.http_urls[count.index].url, "/", "_")}"
    condition = "C"
    data {
      ref_id = "A"
      relative_time_range {
        from = 300
        to   = 0
      }
      datasource_uid = data.grafana_data_source.default_prometheus.uid
      model = jsonencode({
        expr          = "sum_over_time(probe_success{job=\"${grafana_synthetic_monitoring_check.http_checks[count.index].job}\"}[3m])" # Get the number of successful probes over the last 3 minutes
        intervalMs    = 60000                                                                                                          # 1 minute in milliseconds to match the frequency of the probe
        maxDataPoints = 43200
        refId         = "A"
      })
    }

    data {
      ref_id = "B"
      relative_time_range {
        from = 0
        to   = 0
      }
      datasource_uid = "__expr__"
      model = jsonencode({
        conditions = [
          {
            evaluator = {
              params = []
              type   = "gt"
            }
            operator = {
              type = "and"
            }
            query = {
              params = ["B"]
            }
            reducer = {
              params = []
              type   = "last"
            }
            type = "query"
          }
        ]
        datasource = {
          type = "__expr__"
          uid  = "__expr__"
        }
        settings = {
          mode             = "replaceNN"
          replaceWithValue = 0
        }
        expression    = "A"
        intervalMs    = 1000
        maxDataPoints = 43200
        reducer       = "last"
        refId         = "B"
        type          = "reduce"
      })
    }

    data {
      ref_id = "C"
      relative_time_range {
        from = 0
        to   = 0
      }
      datasource_uid = "__expr__"
      model = jsonencode({
        conditions = [
          {
            evaluator = { # 2 or more failures in the last 3 minutes triggers the alert
              params = [2]
              type   = "lt"
            }
            operator = {
              type = "and"
            }
            query = {
              params = ["C"]
            }
            reducer = {
              params = []
              type   = "last"
            }
            type = "query"
          }
        ]
        datasource = {
          type = "__expr__"
          uid  = "__expr__"
        }
        expression    = "B"
        intervalMs    = 1000
        maxDataPoints = 43200
        refId         = "C"
        type          = "threshold"
      })
    }

    no_data_state  = "OK"
    exec_err_state = "Error"
    for            = "5m"
  }
}

# Email Contact Point
resource "grafana_contact_point" "email" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  name = "Email Notifications"

  email {
    addresses = var.alert_email_recipients
    message   = "{{ .Title }}\n{{ .Message }}\n\nAlert: {{ .AlertRuleName }}\nSeverity: {{ .Labels.severity }}\nValue: {{ .Value }}"
    subject   = "{{ .AlertRuleName }} - {{ .Status }}"
  }
}

# Notification Policy
resource "grafana_notification_policy" "health_checks_policy" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  contact_point   = grafana_contact_point.email.name
  group_by        = ["alertname"]
  repeat_interval = "1h"

  policy {
    contact_point   = grafana_contact_point.email.name
    group_by        = ["alertname"]
    repeat_interval = "1h"
  }
}
