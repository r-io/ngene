client_code = "choic"
app_name    = "ngene"
environment = "uat"

## Backend
db_name                      = "ngene"
sub_domain                   = "uat-api"
script_domain                = "uat-scripts"
parent_domain                = "choice.teamfrostbite.com"
db_size                      = "db.t4g.small"
app_port                     = 1337
alb_listener_priority        = 110
script_alb_listener_priority = 120
use_private_database         = false

## Frontend
cdn_domain  = "teamfrostbite.com"
cdn_aliases = ["uat.ngene.choice.teamfrostbite.com"]

## Monitoring
alarm_emails = ["choicemetrics@4mation.com.au"]
