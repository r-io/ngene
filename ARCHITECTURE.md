# ARCHITECTURE

This files provides an overview of the application stack, infrastructure resources, architecture of the application design patterns in use to provide the basic understanding to get started with development. See [Confluence](https://4mation.atlassian.net/wiki/spaces/EC/pages/1683652726/Technical+Documentation+-+Required+Files) for details on the purpose and usage of this file. 

## The Infrastructure Stack

* Link the infrastructure diagram (hyperlink).

1. Elastic beanstalk as the main stack.
2. Details of important resources.
3. Where to find resource names (eg: name of terraform file that stores s3 bucket config).


## The Application Stack

* Backend dependency managed by composer.
* /HTML/Twig/Angular/Vue/React based front-end.
* Less/Scss CSS preprocessor.
* Webpack/Grant based front-end build.

### Backend design pattern

Overview of the the design patterns used in the backend.

### Front-end design pattern

Overview of the the design patterns used in the backend.

### Application directory structure

```
project  
└───Infrastructure - terraform code
│   └───staging - Staging environment infrastructure
│   └───prod - Production environment infrastructure
└───application
│   │   bitbucket-pipeline.yml
│   └───web - Web root directory
│       └─── Controllers - Application controllers
│       └─── Models - Database Models
│       └─── Views
└───assets
└───folder2
    │   file021.txt
    │   file022.txt
```


## Application overview

Details on application features and third party integrations.

### Features
Short description of the use cases of the application in day to day business and details of how these are implemented in application components. eg: this system use JWT for auth, which is implemented via AuthController.php.

### Integrations

1. Forms are synchronised to Salesforce.
2. SendGrid as email gateway.
3. Algolia API for main search function.
4. Imgix for image optimization.
