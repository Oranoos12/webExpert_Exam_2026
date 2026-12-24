# Examenopdracht Web Expert – Voorspellingen-app

Admins maken wedstrijden en voeren de uitslag in. Players voorspellen de uitslag van toekomstige wedstrijden en verdienen punten.

- **server/**: REST API met Express, Mongoose, MongoDB en JWT (routes → controllers → services → models), Redis-cache en RabbitMQ
- **server/consumer.js**: aparte consumer die de punten berekent (RabbitMQ)
- **client/**: frontend met Angular 20 (TypeScript), Angular Router en HttpClient

## Starten

### A. Alles met één commando (Docker)

In de hoofdmap (eerst `server/.env` maken):
```
copy server\.env.example server\.env
docker compose up --build
```
Dit start MongoDB, mongo-express, Redis, RabbitMQ, de API en de consumer.

Testgegevens laden (in een tweede terminal):
```
docker compose exec api node seed.js
```

### B. Tijdens het ontwikkelen

1. Alleen de databanken en RabbitMQ in Docker:
   ```
   docker compose up -d mongo mongo-express redis rabbitmq
   ```
2. Server en consumer (elk in een eigen terminal, in `server`):
   ```
   npm install
   copy .env.example .env
   npm run seed
   npm run dev
   npm run consumer
   ```

### Client (in een eigen terminal)
```
cd client
npm install
npm start
```

| Wat           | Adres                                   |
|---------------|-----------------------------------------|
| App (client)  | http://localhost:8082                   |
| API           | http://localhost:3000                   |
| mongo-express | http://localhost:8081 (`admin` / `pass`) |
| RabbitMQ      | http://localhost:15672 (`guest` / `guest`) |

### Tests (in `server`)
```
npm test
```

## Inloggegevens (seed)

| Gebruikersnaam | Wachtwoord | Rol    |
|----------------|------------|--------|
| admin          | admin123   | admin  |
| player1        | player123  | player |
| player2        | player456  | player |

Wachtwoorden worden gehasht opgeslagen met bcrypt.

## Endpoints

| Methode | URL                          | Rol            |
|---------|------------------------------|----------------|
| POST    | /security/login              | iedereen       |
| POST    | /security/refresh            | met refresh-cookie |
| POST    | /security/logout             | iedereen       |
| POST    | /security/login/check        | ingelogd       |
| GET     | /matches (?status=upcoming / finished) | admin, player |
| GET     | /teams                       | admin, player  |
| GET     | /player/predictions          | player         |
| GET     | /player/ranking              | player         |
| POST    | /matches/:id/predictions     | player         |
| POST    | /matches/:id/result          | admin (antwoordt 202) |

De id en de rol van de gebruiker komen uit het JWT-token.
Alle requests staan klaar in `requests.http` (VS Code-extensie REST Client).

## Scoring

- juiste winnaar of gelijkspel: +1
- exacte uitslag: +2 extra (dus 3 punten in totaal)

## Middleware

- **Helmet**: zet veilige HTTP-headers (bescherming tegen o.a. clickjacking, MIME-sniffing en XSS).
- **Morgan**: logt elke request (methode, URL, statuscode, tijd) in de terminal.

## Extra punten

1. **Tests voor actie 6**: `test/unit` (scoring), `test/integration` (services + in-memory MongoDB), `test/e2e` (HTTP met supertest).
2. **Access- en refresh-tokens**: access token 30 minuten (cookie `accessToken`), refresh token 1 week (cookie `refreshToken`, alleen naar `/security`). `POST /security/refresh` geeft een nieuw access token. De client vernieuwt automatisch bij een 401.
3. **Caching met Redis** (cache-aside) op `GET /matches`: veel gelezen (elke player bij elk bezoek), zelden gewijzigd (alleen bij een uitslag). TTL = `CACHE_TTL_SECONDS` (60 s). De cache wordt geïnvalideerd bij `POST /matches/:id/result` en bij de seed.
4. **Asynchrone scoreberekening met RabbitMQ**: `POST /matches/:id/result` slaat de uitslag op, publiceert het event `match.result.entered` en antwoordt `202 Accepted`. De consumer (`consumer.js`) berekent de punten. Alles start met `docker compose up`.