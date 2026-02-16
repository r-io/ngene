This docker file is used to run the Vive API inside ECS.
The file is also used to run one off and scheduled tasks.

Generally it is build in the pipeline and then deployed to ECR

# How to build/test

```
docker build -t pc -f infrastructure/application/env/container/Dockerfile .
```
docker build -t ${} -f env/container/Dockerfile .