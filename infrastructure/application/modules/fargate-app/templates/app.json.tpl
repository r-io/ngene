[
  {
    "name": "${app_name}",
    "image": "${app_image}",
    "cpu": ${fargate_cpu},
    "memory": ${fargate_memory},
    "networkMode": "awsvpc",
    "portMappings": [
      {
        "containerPort": ${app_port},
        "hostPort": ${app_port}
      }
    ],
    "secrets": [
      {
        "name": "DATABASE_PORT",
        "valueFrom": "${db_port}"
      },
      {
        "name": "DATABASE_HOST",
        "valueFrom": "${db_host}"
      },
      {
        "name": "DATABASE_PASSWORD",
        "valueFrom": "${db_password}"
      },
      {
        "name": "DATABASE_USERNAME",
        "valueFrom": "${db_user}"
      },
      {
        "name": "APP_KEYS",
        "valueFrom": "${app_keys}"
      },
      {
        "name": "API_TOKEN_SALT",
        "valueFrom": "${api_token_salt}"
      },
      {
        "name": "ADMIN_JWT_SECRET",
        "valueFrom": "${admin_jwt_secret}"
      },
      {
        "name": "JWT_SECRET",
        "valueFrom": "${jwt_secret}"
      },
      {
        "name": "NGENE_API_KEY",
        "valueFrom": "${ngene_api_key}"
      },
      {
        "name": "CORS_URL",
        "valueFrom": "${cors_url}"
      },
      {
        "name": "FRONTEND_URL",
        "valueFrom": "${frontend_url}"
      },
      {
        "name": "STRIPE_KEY",
        "valueFrom": "${stripe_key}"
      },
      {
        "name": "STRIPE_PRICE_IDS",
        "valueFrom": "${stripe_price_ids}"
      },
      {
        "name": "DEFAULT_EMAIL",
        "valueFrom": "${default_email}"
      },
      {
        "name": "ECS_CLUSTER_NAME",
        "valueFrom": "${ecs_cluster}"
      },
      {
        "name": "ECS_SERVICE_NAME",
        "valueFrom": "${ecs_service}"
      },
      {
        "name": "ECS_SCRIPTS_CLUSTER_NAME",
        "valueFrom": "${ecs_s_cluster}"
      },
      {
        "name": "ECS_SCRIPTS_SERVICE_NAME",
        "valueFrom": "${ecs_s_service}"
      },
      {
        "name": "GOOGLE_RECAPTCHA_SECRET_KEY",
        "valueFrom": "${google_recaptcha_secret_key}"
      }
    ],
    "environment": [
      {
        "name": "DATABASE_NAME",
        "value": "${db_name}"
      },
      {
        "name": "AWS_REGION",
        "value": "${region}"
      },
      {
        "name": "PUBLIC_URL",
        "value": "${PUBLIC_URL}"
      },
      {
        "name": "AWS_BUCKET_URL",
        "value": "${AWS_BUCKET_URL}"
      },
      {
        "name": "NGENE_SCRIPT_API",
        "value": "${scripts_endpoint}"
      },
      {
        "name": "AWS_BUCKET",
        "value": "${AWS_BUCKET}"
      }
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "${log_group}",
        "awslogs-region": "${aws_region}",
        "awslogs-stream-prefix": "ecs"
      }
    }
  }
]