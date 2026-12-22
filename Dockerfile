# syntax=docker/dockerfile:1

# ---- build: Vite inlines VITE_* values at build time, so they are build args ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
ARG VITE_BASE_URL=http://localhost:5000/api
ARG VITE_SOCKET_BASE_URL=http://localhost:5000
ARG VITE_GOOGLE_API=
ARG VITE_GOOGLE_CLIENT_ID=
ARG VITE_AWS_S3_BUCKET=
ARG VITE_AWS_S3_REGION=
ENV VITE_BASE_URL=$VITE_BASE_URL \
    VITE_SOCKET_BASE_URL=$VITE_SOCKET_BASE_URL \
    VITE_GOOGLE_API=$VITE_GOOGLE_API \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID \
    VITE_AWS_S3_BUCKET=$VITE_AWS_S3_BUCKET \
    VITE_AWS_S3_REGION=$VITE_AWS_S3_REGION
RUN npm run build

# ---- runtime: static files behind nginx ----
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
