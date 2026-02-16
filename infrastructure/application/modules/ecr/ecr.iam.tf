locals {
  role_ecr_admin    = format("%s-%s-iam-ecr-admin", var.client_code, var.environment)
  role_ecr_readonly = format("%s-%s-iam-ecr-readonly", var.client_code, var.environment)
}

resource "aws_iam_user" "ecr_user" {
  name = local.ecr_username
  path = "/"
  tags = merge(
    {
      Name  = local.ecr_name,
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_iam_access_key" "ecr_user_access_key" {
  user = aws_iam_user.ecr_user.name
}


resource "aws_iam_user_policy" "ecr_user_policy" {
  name   = format("%s-policy-pushpull", local.ecr_name)
  user   = aws_iam_user.ecr_user.name
  policy = <<EOF
{
   "Version":"2012-10-17",
   "Statement":[
      {
         "Sid":"ListImagesInRepository",
         "Effect":"Allow",
         "Action":[
            "ecr:ListImages"
         ],
         "Resource":"${module.ecr.repository_arn}"
      },
      {
         "Sid":"GetAuthorizationToken",
         "Effect":"Allow",
         "Action":[
            "ecr:GetAuthorizationToken"
         ],
         "Resource":"*"
      },
      {
        "Effect": "Allow",
        "Action": [
            "ssm:GetParameters",
            "ssm:GetParametersByPath"
        ],
        "Resource": "arn:aws:ssm:*:${data.aws_caller_identity.current.account_id}:parameter/${var.environment}/${var.client_code}/*"
      },
      {
        "Sid": "VisualEditor1",
        "Effect": "Allow",
        "Action": "ssm:DescribeParameters",
        "Resource": "*"
      },
      {
         "Sid":"ManageRepositoryContents",
         "Effect":"Allow",
         "Action":[
                "ecr:GetAuthorizationToken",
                "ecr:BatchCheckLayerAvailability",
                "ecr:GetDownloadUrlForLayer",
                "ecr:GetRepositoryPolicy",
                "ecr:DescribeRepositories",
                "ecr:ListImages",
                "ecr:DescribeImages",
                "ecr:BatchGetImage",
                "ecr:InitiateLayerUpload",
                "ecr:UploadLayerPart",
                "ecr:CompleteLayerUpload",
                "ecr:PutImage"
         ],
         "Resource":"${module.ecr.repository_arn}"
      }
   ]
}
EOF
}

resource "aws_ssm_parameter" "ecr_repository_user_username" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/user/username"
  value     = local.ecr_username
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.user.username",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecr_repository_user_access_key" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/user/access_key_id"
  value     = aws_iam_access_key.ecr_user_access_key.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.user.access_key_id",
      Stack = "application",
    },
    var.base_tags
  )
}

resource "aws_ssm_parameter" "ecr_repository_user_access_key_secret" {
  name      = "/${var.environment}/${var.client_code}/ecr/${local.ecr_name}/user/access_key_secret"
  value     = aws_iam_access_key.ecr_user_access_key.secret
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "ecr.${local.ecr_name}.user.access_key_secret",
      Stack = "application",
    },
    var.base_tags
  )
}
