FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER="^(NEXTROLE_API_URL|NEXTSUPPORT_API_URL|NEXTLOG_API_URL|NEXTNOTIFY_API_URL)$"
ENV NEXTNOTIFY_API_URL=http://nextnotify:8098
ENV NEXTROLE_API_URL=http://host.docker.internal:8191 NEXTSUPPORT_API_URL=http://host.docker.internal:8195 NEXTLOG_API_URL=http://host.docker.internal:8193
COPY --from=build /app/dist/nextlife-angular-template/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
