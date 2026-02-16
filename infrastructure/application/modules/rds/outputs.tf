output "rds_cluster_id" {
  value = module.rds.this_db_instance_id
}

output "rds_cluster_endpoint" {
  value = module.rds.this_db_instance_endpoint
}

output "rds_cluster_username" {
  value = module.rds.this_db_instance_username
}

output "rds_cluster_port" {
  value = module.rds.this_db_instance_port
}
