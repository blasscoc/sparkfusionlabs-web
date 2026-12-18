FROM nginxinc/nginx-unprivileged:1.27-alpine

# Remove default config and install hardened read-only static site config
USER root
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/
RUN chmod -R a=rX /usr/share/nginx/html/

# Run strictly as non-root unprivileged nginx user (UID 101)
USER 101
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
