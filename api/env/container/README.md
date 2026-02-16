This docker file is used to run the Altus API inside ECS.
The file is also used to run one off and scheduled tasks.

Generally it is build in the pipeline and then deployed to ECR

# How to build/test

```
docker build -t altus_api -f env/container/Dockerfile .
```
