# Initital Setup instructions for Standard Application

Follow the below steps one after another to setup this repository for a new [Standard Application]().

**Confluence Details**:

- [Standard Application at 4mation](https://4mation.atlassian.net/wiki/spaces/EC/pages/2441281539/Serverless)
- [Getting Started: Standard](https://4mation.atlassian.net/wiki/spaces/EC/pages/2551906365/Getting+Started+Service+Integration)

**Original Repository**: [Basic](https://bitbucket.org/4mationtechnologies/Basic)

**Who to talk to when you get stuck**: Kieran Yeates (Head of Engineering)

# Setup Steps

1. delete existing remote `git remote remove origin`
2. add new remote
   ```
       git remote add origin git@bitbucket.org:4mationtechnologies/{{repo_name}}.git
       git push -u origin master
   ```
3. replace occurances of `ngene` with the application name (lowercase)
4. replace occurances of `choic` with the JIRA client/project code (lowercase).
5. replace occurances of `choice-metrics` with app.terraform.io organisation name (lowercase).
6. replace occurances of `teamfrostbite.com` with top level domain that all resources (with domains) will live on.
7. if using a pre existing Route53 zone (not created by this application) replace `{{existing-route53-zone}}`
8. populate `DISTRIBUTION_ID` in `bitbucket-pipelines.yml` file as erquired
9. Update the CIDR/subnets search for `vpc_public_subnets` or `10.xxx` and replace as required
10. run application via `./run.sh`
11. Update README.md file with details
12. push to remote
13. add project to deepsource

# First Deploy

1. add the client profile to your `~/.aws/credentials` file
   ```
       [choic-ngene]
       role_arn = arn:aws:iam::184513356314:role/4mationReadOnly
       source_profile = default
   ```
2. (TODO: add info) run terraform global once from local to get deploy user
3. (TODO: add info) login to aws console and get deploy user creds
4. (TODO: add info)
5. Add the below Repository variables into bitbucket (Repository Settings -> Repository variables)
   a. `AWS_ACCESS_KEY_ID` - (dont make this variable secure, so users can identify which AWS user is being used)
   b. `AWS_SECRET_ACCESS_KEY`
   c. `AWS_ACCOUNT_ID`
   d. `TERRAFORM_TOKEN` - [Process for creating Terraform account](https://4mation.atlassian.net/wiki/spaces/EC/pages/605848247/Terraform+Cloud+State+Storage#TerraformCloudStateStorage-Creatinganaccount)
   e. `APPLICATION_NAME` - (should be the same as value for `ngene`)
   f. `AWS_DEFAULT_REGION`
6. (TODO: add info) run global/shared pipeline
7. (TODO: add info) run uat application pipeline
8. (TODO: add info) run production application pipeline

## Activating HTTPS on application

If you are using the template with `new_route53` set to `false`, Terraform will create a SSL certificate for ({api_sub_domain}.{parent_domain}) in AWS Certificate Manager. To valid the certificate you will need to add the CNAME name & CNAME value in Cerificate Manager to your {parent_domain} DNS.

Once you have done this and the status of the certificate in Certificate Manager changes to Issued, you can re-run the infrastructure pipelines.

This will create a HTTPS listener for your load balancer and change the HTTP listener to redirect to HTTPS. You will need to make sure {api_sub_domain}.{parent_domain} CNAME record on your DNS points to the load balancer URL, as this will be the only url that can access the application.

## How to add a feature

1. updated ARCHITECTURE.md

## Finally

1. Delete this file
