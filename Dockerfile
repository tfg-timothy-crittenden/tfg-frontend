# ---------- Build from source ----------
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- Common runtime ----------
FROM nginx:alpine AS runtime

RUN mkdir -p /var/cache/nginx && \
    chown -R 101:101 /var/cache/nginx

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

# ---------- CI build ----------
FROM runtime AS ci

COPY dist/ /usr/share/nginx/html/

# ---------- Default local build ----------
FROM runtime AS local

COPY --from=build /app/dist/ /usr/share/nginx/html/
