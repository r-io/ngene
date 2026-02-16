resource "aws_sns_topic" "alarm_topic" {
  name = "${var.environment}-${var.client_code}-${var.app_name}-alarms"
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-alarms"
  })
}

resource "aws_sns_topic_subscription" "email_subscription" {
  for_each  = toset(var.alarm_emails)
  topic_arn = aws_sns_topic.alarm_topic.arn
  protocol  = "email"
  endpoint  = each.value
}

# ALB Alarms
resource "aws_cloudwatch_metric_alarm" "alb_5xx_errors" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-alb-5xx-errors"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "HTTPCode_Target_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = "60"
  statistic           = "Sum"
  threshold           = "1"
  alarm_description   = "ALB is returning 5xx errors"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    LoadBalancer = var.alb_arn_suffix
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb-5xx-errors"
  })
}

# ALB Healthy Hosts Alarm
resource "aws_cloudwatch_metric_alarm" "alb_healthy_hosts" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-alb-healthy-hosts"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "HealthyHostCount"
  namespace           = "AWS/ApplicationELB"
  period              = "60"
  statistic           = "Average"
  threshold           = "1"
  alarm_description   = "No healthy instances in the target group"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    LoadBalancer = var.alb_arn_suffix
    TargetGroup  = var.target_group_arn_suffix
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb-healthy-hosts"
  })
}

# Script ALB Healthy Hosts Alarm
resource "aws_cloudwatch_metric_alarm" "script_alb_healthy_hosts" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-script-alb-healthy-hosts"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "HealthyHostCount"
  namespace           = "AWS/ApplicationELB"
  period              = "60"
  statistic           = "Average"
  threshold           = "1"
  alarm_description   = "No healthy instances in the script target group"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    LoadBalancer = var.alb_arn_suffix
    TargetGroup  = var.script_target_group_arn_suffix
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-script-alb-healthy-hosts"
  })
}

# ECS Alarms
resource "aws_cloudwatch_metric_alarm" "ecs_cpu_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-ecs-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "ECS Service CPU utilization is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.ecs_service_name
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-ecs-cpu-high"
  })
}

resource "aws_cloudwatch_metric_alarm" "ecs_memory_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-ecs-memory-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "ECS Service memory utilization is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.ecs_service_name
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-ecs-memory-high"
  })
}

# Scheduler Alarms
resource "aws_cloudwatch_metric_alarm" "scheduler_cpu_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-scheduler-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "Scheduler Service CPU utilization is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    ClusterName = var.scheduler_cluster_name
    ServiceName = var.scheduler_service_name
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-scheduler-cpu-high"
  })
}

resource "aws_cloudwatch_metric_alarm" "scheduler_memory_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-scheduler-memory-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "Scheduler Service memory utilization is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    ClusterName = var.scheduler_cluster_name
    ServiceName = var.scheduler_service_name
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-scheduler-memory-high"
  })
}

# RDS Alarms
resource "aws_cloudwatch_metric_alarm" "rds_cpu_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-rds-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/RDS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "RDS CPU utilization is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    DBInstanceIdentifier = var.rds_instance_id
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-rds-cpu-high"
  })
}

resource "aws_cloudwatch_metric_alarm" "rds_free_storage_low" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-rds-storage-low"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "FreeStorageSpace"
  namespace           = "AWS/RDS"
  period              = "300"
  statistic           = "Average"
  threshold           = "1000000000" # 1GB
  alarm_description   = "RDS free storage space is low"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    DBInstanceIdentifier = var.rds_instance_id
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-rds-storage-low"
  })
}

resource "aws_cloudwatch_metric_alarm" "rds_connections_high" {
  alarm_name          = "${var.environment}-${var.client_code}-${var.app_name}-rds-connections-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "DatabaseConnections"
  namespace           = "AWS/RDS"
  period              = "300"
  statistic           = "Average"
  threshold           = "100"
  alarm_description   = "RDS connection count is high"
  alarm_actions       = [aws_sns_topic.alarm_topic.arn]
  dimensions = {
    DBInstanceIdentifier = var.rds_instance_id
  }
  tags = merge(var.base_tags, {
    Stack = "monitoring"
    Name  = "${var.environment}-${var.client_code}-${var.app_name}-rds-connections-high"
  })
}
