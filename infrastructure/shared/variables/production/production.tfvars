client_code = "choic"
app_name    = "choic-shared"
environment = "production"
vpc_azs     = ["ap-southeast-2a", "ap-southeast-2b", "ap-southeast-2c"]
# If the subnets will be paired with the 4M Network, you need to sure the CIDR blocks aren't alreeady in use: 
# https://4mation.atlassian.net/wiki/spaces/EC/pages/567115904/AWS+VPC+Subnet+Groups
vpc_cidr           = "10.3.96.0/20"
vpc_public_subnets = ["10.3.96.0/24", "10.3.97.0/24", "10.3.98.0/24"]

app_port      = 1337
parent_domain = "teamfrostbite.com"
