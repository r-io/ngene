FROM node:20.18.1

RUN mkdir /app && chown 1000:1000 -R /app

ENV NODE_ENV production

# Set up working directory that will be used to copy files/directories below :

WORKDIR /app

# Copy package.json to root directory inside Docker container of Strapi app
USER node

COPY api/package.json .
COPY api/package-lock.json .
RUN npm ci

# == Copy required files ==

# In order to launch our Strapi app, we must import it into our image.

# We use the keyword ‘COPY’ to do that.

# The first parameter is the name of the file on the host.

# The second parameter is the path where to put the file on the image.

# ‘.’ or ‘/’ means the file will be put in the image root folder.

COPY api/favicon.ico .
COPY api/public/robots.txt public/
COPY api/src/ src/
COPY api/config/ config/
COPY api/build/ build/


EXPOSE 1337

# We need to define the command to launch when we are going to run the image.

# We use the keyword ‘CMD’ to do that.

CMD ["npm", "run", "start"]