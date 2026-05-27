# syntax=docker/dockerfile:1



FROM node:22-alpine AS base

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci



FROM base AS development

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]



FROM base AS build

ARG VITE_API_URL=http://localhost:8080

ENV VITE_API_URL=$VITE_API_URL

COPY . .

RUN npm run build



FROM nginx:1.27-alpine AS production

COPY docker/nginx-spa.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist/client /usr/share/nginx/html

EXPOSE 3000


