FROM node:22-alpine AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM nginx:1.27-alpine
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER="^(NEXTROLE_API_URL|NEXTSUPPORT_API_URL|NEXTLOG_API_URL|NEXTVOICE_API_URL|NEXTORG_API_URL)$"
ENV NEXTORG_API_URL=http://host.docker.internal:8199
ENV NEXTVOICE_API_URL=http://host.docker.internal:8197
ENV NEXTROLE_API_URL=http://host.docker.internal:8191 NEXTSUPPORT_API_URL=http://host.docker.internal:8195 NEXTLOG_API_URL=http://host.docker.internal:8193
COPY --from=build /app/dist/nextlife-angular-template/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

LABEL org.opencontainers.image.source="https://github.com/human-centered-computing/nextlife" \
      org.nextlife.source.kind="independent-product"
