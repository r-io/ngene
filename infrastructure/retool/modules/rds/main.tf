
locals {
  database_name = replace(var.db_name, "-", "")
  base_tags = {
    Environment = var.environment
    Deployer    = "terraform"
    Vendor      = "4mation"
    Application = var.app_name
  }
}


data "aws_rds_engine_version" "postgresql" {
  engine  = "aurora-postgresql"
  version = "13.6"
}

module "aurora_postgresql_v2" {
  source  = "terraform-aws-modules/rds-aurora/aws"
  version = "7.5.1"

  name              = var.db_name
  database_name     = local.database_name
  engine            = data.aws_rds_engine_version.postgresql.engine
  engine_mode       = "provisioned"
  engine_version    = data.aws_rds_engine_version.postgresql.version
  storage_encrypted = true

  vpc_id                = var.vpc_id
  subnets               = var.vpc_db_subnets
  create_security_group = true
  allowed_cidr_blocks   = concat(var.vpc_public_subnets_cidrs, var.vpc_db_subnet_cidrs)

  monitoring_interval = 60

  apply_immediately   = true
  skip_final_snapshot = true

  db_parameter_group_name         = aws_db_parameter_group.postgresql13.id
  db_cluster_parameter_group_name = aws_rds_cluster_parameter_group.postgresql13.id

  serverlessv2_scaling_configuration = {
    min_capacity = var.min_capacity
    max_capacity = var.max_capacity
  }

  instance_class = "db.serverless"
  instances = {
    one = {}
  }

  tags = merge(
    {
      Name  = "${var.client_code}-${var.environment}",
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_db_parameter_group" "postgresql13" {
  name        = "${var.db_name}-aurora-db-postgres13-parameter-group"
  family      = "aurora-postgresql13"
  description = "${var.db_name}-aurora-db-postgres13-parameter-group"

  tags = merge(
    {
      Name  = format("%s-%s-param-group", var.client_code, var.environment),
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_rds_cluster_parameter_group" "postgresql13" {
  name        = "${var.db_name}-aurora-postgres13-cluster-parameter-group"
  family      = "aurora-postgresql13"
  description = "${var.db_name}-aurora-postgres13-cluster-parameter-group"
  tags = merge(
    {
      Name  = format("%s-%s-cluster-param-group", var.client_code, var.environment),
      Stack = "database",
    },
    local.base_tags
  )
}

##############################
# System Paramters
##############################

resource "aws_ssm_parameter" "rds_username" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/rds/username"
  value     = module.aurora_postgresql_v2.cluster_master_username
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.username",
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_ssm_parameter" "rds_password" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/rds/password"
  value     = module.aurora_postgresql_v2.cluster_master_password
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "rds.password",
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_ssm_parameter" "rds_database_name" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/rds/database_name"
  value     = local.database_name
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.name",
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_ssm_parameter" "rds_port" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/rds/port"
  value     = module.aurora_postgresql_v2.cluster_port
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.password",
      Stack = "database",
    },
    local.base_tags
  )
}

resource "aws_ssm_parameter" "rds_address" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/rds/address"
  value     = module.aurora_postgresql_v2.cluster_endpoint
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "rds.password",
      Stack = "database",
    },
    local.base_tags
  )
}