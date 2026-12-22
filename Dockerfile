# Stage 1: Build React App
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build-time Supabase and SSO environment variables
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_ALLOWED_SSO_ORIGINS
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_ALLOWED_SSO_ORIGINS=$VITE_ALLOWED_SSO_ORIGINS

# Run Vite build
RUN npm run build

# Stage 2: Serve static files with unprivileged Nginx (non-root)
FROM nginxinc/nginx-unprivileged:alpine

# Copy custom nginx configuration (supports SPA client-side routing & iframe SSO)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled files from builder stage
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
