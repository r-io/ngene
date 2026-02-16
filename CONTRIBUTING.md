# CONTRIBUTING

This file contains guidelines that should be followed when making any changes to the repository. You can use the "plus" icon next to each guideline to automatically add a comment to this pull request

## Development Process

* Always branch off the release branches.
* Only release branches should be merged into master.
* Release branches will be named release-x.x, example: release-1.6.

1. Task is assigned to developer.
2. Developer checks out the latest release or the release relevant to the task `git checkout release-{}`.
3. Developer pulls the latest code from the release branch `git pull`.
4. Developer creates a new branch with the relevant task key from JIRA, for example FLK-123  `git checkout -b FLK-123`.
5. Developer implements the task code, tests locally then commits with relevant details that includes 
the JIRA key (a commit hook could take care of that)   `git commit -am "FLK-123 Updated <feature> to do x"`.
6. Developer pushes the code to origin(or the remote specified) `git push`.
7. Developer makes sure the eslint file is adhered to and there are no errors according to the eslint specification.
8. Developer makes sure that the code doesn't break any existing functionality on other environments.
If data structure is changed the developer will write a migration(patch) to update the data 
and structure in the new environment.
9. Developer creates a pull request for the code with at least 1 reviewer to merge the code into the release branch.

## Go-live procedure

1. All code is collected in a release branch.
2. Lead developer makes sure all environment variables are copied to the environment files in the respective S3 buckets.
3. A PR is created from release-x.x -> master.
4. Lead developer makes sure everything is correct and nothing will break the environment or application.

# Coding Standards

All code submitted must follow our preset coding standard. Ideally the automation will pick up anything that does not meet that standard but in case it doesn't We will also check these as part of the pull request. 

## PHP Follows the Wordpress Coding Standard

All PHP code should follow the [Wordpress](https://make.wordpress.org/core/handbook/best-practices/coding-standards/php/) coding standard.

## Javascript Follows the AirBnB Coding Standard

All Javascript code should follow the [AirBnB](https://github.com/airbnb/javascript) style guide.

# Always Update the Automated tests

Automated testing is a large part of how we keep bugs out of the system. We need to make sure the automated tests are up to date.

## Update PHPUnit tests

When making a pull request for any code that has a related unit test, that test must also be updated if required. 

## Update Javascript tests

When making a pull request for any code that has a related javascript test, that test must also be updated if required. 
  
# General Guidelines

A list of general guidelines we follow and look for in pull requests.

## Make Sure all Edge and Failure Cases are Covered

Code should work in all cases not just the critical path. If a failure happens make sure it is caught and dealt with. try/catch around any external function or call that may result in an error and log that error when it happens. Make sure the user can recover. 

## Make sure the README.md is upto date

if anything about the deployment or purpose of this repository changes the readme should be updatded as part of the commit, so anyone new starting can get going quick. 

## Only add as many Comments as are needed

Comments are to be limited to some specific cases, we dont write comments explaining what the code does they will be out of date as soon as you commit. Self documenting variables names are better then a comment in most cases. Comments are for 

* IDE hinting (eg: variable types, docblocks for method signatures).
* Generating documentation (eg: docblocks for swagger).
* Explaining a rare case or an odd choice. if you have a check that seems unrelated to cover a case tat happened once add a comment. If you are adding logic that seems to go against normal standards or is a temporary fix add a the jira task in a comment and explain why.
