#STAGE 1: Copy all necessary files from the repo and build the application
FROM node:24 as build

WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
COPY prisma ./prisma
COPY config ./config

RUN npm ci
COPY . .

RUN npm run build

#STAGE 2: Copy necessary files and dist to next container and run it
FROM node:24

WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
COPY prisma ./prisma
COPY config ./config

RUN npm ci --omit=dev
COPY --from=build /app/dist dist
#build our database models
RUN npm run prisma:gen
RUN chown -R node:node /app
USER node
ENTRYPOINT [ "npm", "run", "prod:db" ]