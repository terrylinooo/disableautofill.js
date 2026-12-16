FROM node:20

WORKDIR /app

# Run as the non-root "node" user (uid 1000), so files generated in the
# bind-mounted project (dist, coverage) are not owned by root on the host.
RUN chown node:node /app
USER node

COPY --chown=node:node package.json ./

RUN npm install

# Only what the development server, the tests and the linter need.
COPY --chown=node:node .eslintignore .eslintrc .prettierrc index.html tsconfig.json vite.config.ts vitest.config.ts vitest.setup.ts ./
COPY --chown=node:node src ./src
COPY --chown=node:node tests ./tests

EXPOSE 9527

CMD ["npm", "run", "dev"]
