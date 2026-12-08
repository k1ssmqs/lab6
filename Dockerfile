FROM node:22-alpine

WORKDIR /app

# Спочатку копіюємо лише залежності, щоб їх шар кешувався між збірками
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 8080

CMD ["node", "src/server.js"]
