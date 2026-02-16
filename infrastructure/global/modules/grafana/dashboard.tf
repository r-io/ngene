resource "grafana_dashboard" "health_checks" {
  provider   = grafana.health_checks
  depends_on = [grafana_synthetic_monitoring_installation.health_checks_installation]

  folder = grafana_folder.health_checks.uid

  config_json = jsonencode({
    title         = "Health Checks Overview"
    description   = "A dashboard for monitoring the status of the health checks"
    uid           = "health-checks-overview"
    tags          = ["health-checks", "monitoring"]
    timezone      = "browser"
    schemaVersion = 41
    version       = 1
    panels = [
      {
        datasource = {
          type = "prometheus"
          uid  = "grafanacloud-prom"
        }
        fieldConfig = {
          defaults = {
            custom = {
              hideFrom = {
                legend  = false
                tooltip = false
                viz     = false
              }
              scaleDistribution = {
                type = "linear"
              }
            }
          },
          overrides = []
        }
        gridPos = {
          h = 15
          w = 24
          x = 0
          y = 0
        }
        id = 1
        options = {
          calculate = false
          cellGap   = 1
          cellValues = {
            unit = ""
          }
          color = {
            exponent = 0.5
            fill     = "dark-orange"
            max      = 3
            min      = 0
            mode     = "scheme"
            reverse  = true
            scale    = "exponential"
            scheme   = "RdYlGn"
            steps    = 4
          },
          exemplars = {
            color = "rgba(255,0,255,0.7)"
          }
          filterValues = {
            le = -1
          }
          legend = {
            show = true
          }
          rowsFrame = {
            layout = "auto"
          }
          tooltip = {
            mode           = "single"
            showColorScale = false
            yHistogram     = false
          }
          yAxis = {
            axisLabel     = "Site"
            axisPlacement = "left"
            reverse       = false
          }
        }
        pluginVersion = "12.0.0-86898"
        targets = [
          {
            datasource = {
              type = "prometheus"
              uid  = "grafanacloud-prom"
            }
            disableTextWrap     = false
            editorMode          = "builder"
            expr                = "sum_over_time(probe_success{}[3m])"
            fullMetaSearch      = false
            includeNullMetadata = true
            interval            = "1m"
            legendFormat        = "__auto"
            range               = true
            refId               = "A"
            useBackend          = false
          },
          {
            datasource = {
              name = "Expression"
              type = "__expr__"
              uid  = "__expr__"
            },
            expression = "A",
            hide       = false,
            reducer    = "last",
            refId      = "B",
            type       = "reduce"
            settings = {
              mode             = "replaceNN"
              replaceWithValue = 0
            }
          }
        ]
        title = "Site Health"
        transformations = [
          {
            id = "labelsToFields"
            options = {
              keepLabels = [
                "instance"
              ]
              mode       = "columns"
              valueLabel = "instance"
            }
          }
        ]
        type = "heatmap"
      }
    ]
  })
}
