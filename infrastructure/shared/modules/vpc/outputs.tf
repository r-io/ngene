output "vpc_id" {
  value = module.vpc.vpc_id
}

output "vpc_default_security_group_id" {
  value = module.vpc.default_security_group_id
}

output "vpc_public_subnets" {
  value = module.vpc.public_subnets
}

output "vpc_public_subnets_cidr_blocks" {
  value = module.vpc.public_subnets_cidr_blocks
}

output "vpc_public_route_table_ids" {
  value = module.vpc.public_route_table_ids
}
