FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --no-audit --no-fund

FROM node:22-alpine
RUN apk add --no-cache aria2 ca-certificates tzdata su-exec tini \
 && rm -rf /var/cache/apk/*

ENV NODE_ENV=production \
    PORT=8686 \
    DOWNLOAD_DIR=/downloads \
    CONFIG_DIR=/config \
    TZ=Asia/Shanghai

WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY server ./server
COPY web ./web
COPY docker/aria2.conf.tpl /etc/aria2/aria2.conf.tpl
COPY docker/on-complete.cjs /usr/local/bin/on-complete.cjs
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh /usr/local/bin/on-complete.cjs \
 && mkdir -p /downloads /config

EXPOSE 8686 6881 6881/udp
VOLUME ["/downloads", "/config"]

ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/entrypoint.sh"]
