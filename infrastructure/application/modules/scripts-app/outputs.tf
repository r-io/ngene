output "ecs_execution_role_arn" {
  value = aws_iam_role.execution.arn
}

output "ecs_cluster_arn" {
  value = aws_ecs_cluster.this.arn
}
output "ecs_cluster_id" {
  value = aws_ecs_cluster.this.id
}


output "ecs_cluster_name" {
  value = aws_ecs_cluster.this.name
}

output "ecs_service_name" {
  value = aws_ecs_service.this.name
}

output "ecs_service_arn" {
  value = aws_ecs_service.this.id
}

output "target_group_arn_suffix" {
  value = aws_alb_target_group.this.arn_suffix
}

