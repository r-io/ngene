client_code = "choic"
app_name    = "ngene"
environment = "production"

## Backend
db_name                      = "ngene"
sub_domain                   = "api"
script_domain                = "scripts"
parent_domain                = "choice.teamfrostbite.com"
db_size                      = "db.t4g.large"
app_port                     = 1337
instance_count               = 1
fargate_cpu                  = 1024
fargate_memory               = 2048
script_instance_count        = 1
script_fargate_cpu           = 1024
script_fargate_memory        = 2048
alb_listener_priority        = 110
script_alb_listener_priority = 120
use_private_database         = false

## Frontend
cdn_domain  = "teamfrostbite.com"
cdn_aliases = ["ngene.choice.teamfrostbite.com", "www.ngene.choice.teamfrostbite.com", "app.ngene.choice.teamfrostbite.com"]

## Monitoring
alarm_emails = ["choicemetrics@4mation.com.au", "choicemetrics@gmail.com"]
