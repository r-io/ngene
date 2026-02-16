resource "aws_route53_zone" "primary" {
  count = var.new_route53 ? 1 : 0

  name = var.primary
  tags = merge(
    {
      Name  = "primary_zone",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "aws_route53_record" "map" {
  for_each = var.records

  zone_id = aws_route53_zone.primary[0].zone_id
  name    = each.key
  type    = each.value.type
  ttl     = each.value.ttl
  records = each.value.records
}

resource "aws_ssm_parameter" "primary_zone" {
  name      = "/${var.environment}/${var.client_code}/route53/primary/zone_id"
  value     = var.new_route53 ? aws_route53_zone.primary[0].zone_id : var.existing_primary_zone_id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ssm.primary_zone",
      Stack = "network",
    },
    var.base_tags
  )
}
