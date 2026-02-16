# output "alb_listener_http" {
#   value       = aws_alb_listener.https
#   description = "ALB Listener"
# }

# output "alb_listener_https" {
#   value       = aws_alb_listener.https
#   description = "ALB Listener"
# }

output "target_id" {
  value       = aws_alb_target_group.this.id
  description = "ALB Target Group ID"
}
