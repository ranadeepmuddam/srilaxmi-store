FROM node:20-alpine

WORKDIR /app

# Build client
COPY client/package*.json ./client/
RUN npm --prefix client ci
COPY client ./client
RUN npm --prefix client run build

# Install server
COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev
COPY server ./server

# Serve built client from server/public
RUN mkdir -p server/public && cp -r client/dist/* server/public/

EXPOSE 5000
CMD ["node", "server/server.js"]
