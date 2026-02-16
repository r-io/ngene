resource "aws_s3_bucket" "this" {
  bucket = "${var.environment}-${var.client_code}-${var.app_name}-uploads"
}

resource "aws_s3_bucket_ownership_controls" "this" {
  bucket = aws_s3_bucket.this.id
  rule {
    object_ownership = "BucketOwnerPreferred"
  }
}

resource "aws_s3_bucket_public_access_block" "this" {
  bucket = aws_s3_bucket.this.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_acl" "this" {
  depends_on = [
    aws_s3_bucket_ownership_controls.this,
    aws_s3_bucket_public_access_block.this,
  ]

  bucket = aws_s3_bucket.this.id
  acl    = "public-read"
}


resource "aws_ssm_parameter" "s3_upload" {
  name      = "/${var.environment}/${var.client_code}/${var.app_name}/s3/upload_bucket_name"
  value     = aws_s3_bucket.this.id
  overwrite = true
  type      = "String"
  tags = merge(
    {
      Name  = "s3.upload",
      Stack = "application",
    },
    var.base_tags
  )
}
