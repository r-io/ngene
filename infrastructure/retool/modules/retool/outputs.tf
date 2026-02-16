output "ecs_execution_role_arn" {
  value = aws_iam_role.this.arn
}

output "ecs_service_name" {
  value = aws_ecs_service.this.name
}
