output "cf_arn" {
  value = module.cloudfront_s3_cdn.cf_arn
}

output "cf_domain_name" {
  value = module.cloudfront_s3_cdn.cf_domain_name
}

output "cf_id" {
  value = module.cloudfront_s3_cdn.cf_id
}

output "cf_bucket_name" {
  value = module.cloudfront_s3_cdn.s3_bucket
}

output "cf_bucket_arn" {
  value = module.cloudfront_s3_cdn.s3_bucket_arn
}

