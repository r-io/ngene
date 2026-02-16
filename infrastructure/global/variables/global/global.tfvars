client_code = "choic"
app_name    = "choic-global"
environment = "global"

new_route53              = true
parent_domain            = "choice.teamfrostbite.com"
existing_primary_zone_id = ""

new_deploy = true

grafana_monitor_domains = [
  {
    domain = "www.choice-metrics.com"
    labels = {
      "type"     = "website"
      "severity" = "critical"
    }
  },
  {
    domain = "choice-metrics.com"
    labels = {
      "type"     = "website"
      "severity" = "critical"
    }
  },
  {
    domain = "files.choice-metrics.com"
    labels = {
      "type"     = "website"
      "severity" = "critical"
    }
  }
]

grafana_monitor_urls = [
  {
    url = "https://ngene.choice-metrics.com/login"
    labels = {
      "type"        = "platform",
      "environment" = "production",
      "severity"    = "critical"
    }
  },
  {
    url = "https://api.choice.teamfrostbite.com/_health"
    labels = {
      "type"        = "platform",
      "environment" = "production",
      "severity"    = "critical"
    }
  },
  {
    url = "https://scripts.choice.teamfrostbite.com/api/health"
    labels = {
      "type"        = "platform",
      "environment" = "production",
      "severity"    = "critical"
    }
  },
  {
    url = "https://uat.ngene.choice.teamfrostbite.com/login"
    labels = {
      "type"        = "platform",
      "environment" = "uat",
      "severity"    = "major"
    }
  },
  {
    url = "https://uat-api.choice.teamfrostbite.com/_health"
    labels = {
      "type"        = "platform",
      "environment" = "uat",
      "severity"    = "major"
    }
  },
  {
    url = "https://uat-scripts.choice.teamfrostbite.com/api/health"
    labels = {
      "type"        = "platform",
      "environment" = "uat",
      "severity"    = "major"
    }
  }
]

grafana_alert_emails = [
  "choicemetrics@4mation.com.au",
  "choicemetrics@gmail.com"
]
