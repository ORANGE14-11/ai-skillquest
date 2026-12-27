FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json ./
ARG NPM_CONFIG_REGISTRY=https://registry.npmjs.org/
RUN npm ci --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000 --fetch-timeout=300000
COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev:frontend", "--", "--host", "0.0.0.0", "--port", "3000"]
