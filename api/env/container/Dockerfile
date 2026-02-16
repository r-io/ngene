FROM node:20.18.1-alpine AS build

# Add SSH and Git needed to access repo
RUN apk add --no-cache openssh-client git &&\
   corepack enable &&\
   yarn set version 4.5.0

# Create app directory and set proper ownership
RUN mkdir /app && chown -R 1000:1000 /app

# Set up working directory that will be used to copy files/directories below :

WORKDIR /app

USER node

# Copy package.json to root directory inside Docker container of Strapi app
COPY api/package.json api/yarn.lock api/.yarnrc.yml ./

# Configured SSH access

ARG SSH_PRIVATE_KEY
RUN mkdir -p ~/.ssh/ && \
    chmod 700 ~/.ssh &&\
    (umask 077 ; echo "$SSH_PRIVATE_KEY" | tr -d '\r' > ~/.ssh/id_rsa) &&\
    touch ~/.ssh/known_hosts &&\
    ssh-keyscan -T 60 bitbucket.org >> ~/.ssh/known_hosts && \
    yarn install --immutable && \
    rm -rf ~/.ssh

# == Copy required files ==

# In order to launch our Strapi app, we must import it into our image.

# We use the keyword 'COPY' to do that.

# The first parameter is the name of the file on the host.

# The second parameter is the path where to put the file on the image.

# '.' or '/' means the file will be put in the image root folder.
FROM node:20.18.1-alpine AS deploy

RUN yarn global add pm2
ENV NODE_ENV=production

# Create app directory and set proper ownership
RUN mkdir /app && chown -R node:node /app

WORKDIR /app

USER node

COPY api/favicon.ico .
COPY api/public/ public/
COPY api/src/ src/
COPY api/config/ config/
COPY api/dist/ dist/
COPY api/templates/ templates/
COPY api/env/container/ecosystem.config.js ecosystem.config.js
COPY api/env/container/server.js server.js
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

EXPOSE 1337

# We need to define the command to launch when we are going to run the image.

# We use the keyword 'CMD' to do that.

# The following command will execute "yarn start".

CMD ["pm2-runtime", "--json", "start", "ecosystem.config.js", "--env", "production"]
