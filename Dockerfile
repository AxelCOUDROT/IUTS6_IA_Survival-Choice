FROM node:22.14-alpine AS app_node

WORKDIR /var/www

COPY ./survival-choice-pwa/package.json .
RUN npm install

COPY ./survival-choice-pwa .

CMD ["npm", "run", "dev"]