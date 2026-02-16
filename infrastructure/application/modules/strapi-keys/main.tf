resource "random_password" "app_keys" {
  length           = 99
  override_special = "!#$%&*()-_=+[]{}<>:?"
}
resource "aws_ssm_parameter" "strapi_app_key" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/app-keys"
  value     = random_password.app_keys.result
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-app_keys",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "random_password" "api_token_salt" {
  length           = 24
  override_special = "!#$%&*()-_=+[]{}<>:?"
}
resource "aws_ssm_parameter" "strapi_api_token_salt" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/api-token-salt"
  value     = random_password.api_token_salt.result
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-api_token_salt",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "random_password" "admin_jwt_secret" {
  length           = 24
  override_special = "!#$%&*()-_=+[]{}<>:?"
}
resource "aws_ssm_parameter" "strapi_admin_jwt_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/admin-jwt-secret"
  value     = random_password.admin_jwt_secret.result
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-admin_jwt_secret",
      Stack = "network",
    },
    var.base_tags
  )
}

resource "random_password" "jwt_secret" {
  length           = 24
  override_special = "!#$%&*()-_=+[]{}<>:?"
}
resource "aws_ssm_parameter" "strapi_jwt_secret" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/jwt-secret"
  value     = random_password.jwt_secret.result
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "${var.environment}-${var.client_code}-${var.app_name}-jwt_secret",
      Stack = "network",
    },
    var.base_tags
  )
}
