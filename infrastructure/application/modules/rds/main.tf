resource "random_password" "password" {
  length           = 16
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

locals {
  db_identifier = replace("${var.client_code}-${var.environment}-${var.db_engine}-${var.db_identifier_suffix}", "_", "-")
}

module "rds" {
  source  = "terraform-aws-modules/rds/aws"
  version = "2.34.0"

  name = var.db_name

  identifier                = local.db_identifier
  final_snapshot_identifier = format("%s-final-snapshot", local.db_identifier)
  engine                    = var.db_engine
  engine_version            = var.db_engine_version
  deletion_protection       = var.db_deletion_protection

  multi_az            = var.db_multi_az
  publicly_accessible = true

  # DB parameter group and DB option group
  option_group_name      = var.db_option_group_name
  create_db_option_group = var.db_create_db_option_group
  family                 = var.db_family
  major_engine_version   = var.db_major_engine_version

  instance_class    = var.db_instance_class
  allocated_storage = var.db_allocated_storage
  storage_encrypted = var.db_storage_encrypted

  username = var.db_username
  password = random_password.password.result
  port     = var.db_port

  apply_immediately      = var.db_apply_immediately
  subnet_ids             = var.vpc_db_subnet_ids
  vpc_security_group_ids = [var.vpc_default_security_group_id]

  maintenance_window      = var.db_maintenance_window
  backup_window           = var.db_backup_window
  backup_retention_period = var.db_backup_retention_period

  monitoring_interval    = var.db_monitoring_interval
  monitoring_role_name   = var.db_monitoring_role_name
  create_monitoring_role = var.db_create_monitoring_role

  enabled_cloudwatch_logs_exports = var.db_enabled_cloudwatch_logs_exports

  tags = merge(
    {
      Name  = format("%s-%s-%s-%s", var.client_code, var.environment, var.db_engine, replace(var.db_engine_version, ".", "-")),
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_id" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/id"
  value     = module.rds.this_db_instance_id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.id",
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_endpoint" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/endpoint"
  value     = module.rds.this_db_instance_endpoint
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.endpoint",
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_database_name" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/database_name"
  value     = var.db_name
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.database_name",
      Stack = "database",
    },
    var.base_tags
  )
}


resource "aws_ssm_parameter" "rds_address" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/address"
  value     = module.rds.this_db_instance_address
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.address",
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_port" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/port"
  value     = module.rds.this_db_instance_port
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.port",
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_username" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/username"
  value     = var.db_username
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.username",
      Stack = "database",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "rds_password" {
  name      = "/${var.environment}/${var.client_code}/rds/${var.db_identifier_suffix}/password"
  value     = random_password.password.result
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "rds.password",
      Stack = "database",
    },
    var.base_tags
  )
}

