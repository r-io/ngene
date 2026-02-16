resource "aws_iam_user" "pipeline" {
  name = "pipeline"
  path = "/"
}

resource "aws_iam_access_key" "pipeline_access_key" {
  user = aws_iam_user.pipeline.name
}


resource "aws_iam_user_policy" "deploy_policy" {
  name = "deploy"
  user = aws_iam_user.pipeline.name

  policy = <<EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "application-autoscaling:*",
                "cloudfront:*",
                "ecs:*",
                "ecr:*",
                "acm:*",
                "s3:*",
                "cloudformation:*",
                "ec2:*",
                "autoscaling:*",
                "logs:*",
                "ssm:*",
                "iam:*",
                "elasticloadbalancing:*",
                "rds:*",
                "route53:*"
            ],
            "Resource": "*"
        }
    ]
}
EOF
}


resource "aws_ssm_parameter" "deploy_user_key" {
  name      = "/${var.environment}/${var.client_code}/iam/deploy_user/access_key_id"
  value     = aws_iam_access_key.pipeline_access_key.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "iam.deploy_user.access_key_id",
      Stack = "security",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "deploy_access_key_secret" {
  name      = "/${var.environment}/${var.client_code}/iam/deploy_user/access_key_secret"
  value     = aws_iam_access_key.pipeline_access_key.secret
  overwrite = true
  type      = "SecureString"
  tags = merge(
    {
      Name  = "iam.deploy_user.access_key_secret",
      Stack = "security",
    },
    var.base_tags
  )
}
