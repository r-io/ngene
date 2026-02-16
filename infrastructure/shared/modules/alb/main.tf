
#
# A Shared Loadbalancer for all apps in the vpc
#

resource "aws_security_group" "this" {
  name        = "${var.environment}-${var.client_code}-shared-alb-all"
  description = "Allow all traffic to ALB"
  vpc_id      = var.vpc_id

  ingress {
    description      = "Https"
    from_port        = 443
    to_port          = 443
    protocol         = "tcp"
    cidr_blocks      = ["0.0.0.0/0"]
    ipv6_cidr_blocks = ["::/0"]
  }

  ingress {
    description      = "http"
    from_port        = 80
    to_port          = 80
    protocol         = "tcp"
    cidr_blocks      = ["0.0.0.0/0"]
    ipv6_cidr_blocks = ["::/0"]
  }

  egress {
    from_port        = 0
    to_port          = 0
    protocol         = "-1"
    cidr_blocks      = ["0.0.0.0/0"]
    ipv6_cidr_blocks = ["::/0"]
  }

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-shared-alb-security-group",
      Stack = "security",
    },
    var.base_tags
  )
}

resource "aws_alb" "this" {
  name            = "${var.environment}-${var.app_name}-alb"
  subnets         = var.public_subnet_ids
  security_groups = concat(var.security_group_ids, [aws_security_group.this.id])

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-shared-alb",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_alb_target_group" "this" {
  name        = "${var.environment}-${var.app_name}-tg"
  port        = var.app_port
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-shared-alb-target-group",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_acm_certificate" "cert" {
  domain_name               = "*.${var.parent_domain}"
  subject_alternative_names = []
  validation_method         = "DNS"

  tags = merge(
    {
      Name  = "${var.environment}-alb-cert",
      Stack = "security",
    },
    var.base_tags
  )

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_alb_listener" "http" {
  load_balancer_arn = aws_alb.this.id
  port              = 80
  protocol          = "HTTP"

  dynamic "default_action" {
    for_each = aws_acm_certificate.cert.status == "ISSUED" ? [1] : []
    content {
      type = "redirect"

      redirect {
        port        = "443"
        protocol    = "HTTPS"
        status_code = "HTTP_301"
      }
    }
  }

  dynamic "default_action" {
    for_each = aws_acm_certificate.cert.status == "ISSUED" ? [] : [1]
    content {
      type = "fixed-response"

      fixed_response {
        content_type = "text/plain"
        message_body = "Not Found"
        status_code  = "404"
      }
    }
  }

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb-listener",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_alb_listener" "https" {
  load_balancer_arn = aws_alb.this.arn
  port              = 443
  protocol          = aws_acm_certificate.cert.status == "ISSUED" ? "HTTPS" : "HTTP"
  certificate_arn   = aws_acm_certificate.cert.status == "ISSUED" ? aws_acm_certificate.cert.arn : ""
  ssl_policy        = aws_acm_certificate.cert.status == "ISSUED" ? "ELBSecurityPolicy-2016-08" : ""
  default_action {
    type = "fixed-response"

    fixed_response {
      content_type = "text/plain"
      message_body = "Not Found - Artefy Infrastructure"
      status_code  = "404"
    }
  }

  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb-listener",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "alb_target_id" {
  name      = "/${var.environment}/${var.client_code}/alb/${var.app_name}/target_id"
  value     = aws_alb_target_group.this.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb_target_id",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "alb_id" {
  name      = "/${var.environment}/${var.client_code}/alb/${var.app_name}/id"
  value     = aws_alb.this.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb_id",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "alb_dns_name" {
  name      = "/${var.environment}/${var.client_code}/alb/${var.app_name}/dns_name"
  value     = aws_alb.this.dns_name
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb_dns_name",
      Stack = "network",
    },
    var.base_tags
  )
}


resource "aws_ssm_parameter" "alb_https_listener_arn" {
  name      = "/${var.environment}/${var.client_code}/alb/${var.app_name}/https_listener_arn"
  value     = aws_alb_listener.https.arn
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-alb_https_listener_arn",
      Stack = "network",
    },
    var.base_tags
  )
}

