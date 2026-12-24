# Examenopdracht Web Expert – Voorspellingen-app

Players voorspellen de uitslag van toekomstige wedstrijden en verdienen punten. Een admin voert de uitslagen in.

- **server/**: REST API met Express, Mongoose, MongoDB en JWT (routes → controllers → services → models)
- **server/consumer.js**: aparte consumer die de punten berekent (RabbitMQ)
- **client/**: frontend met Angular 20 (TypeScript)
- **docker/**: docker-compose.yml
- **doc/**: opdracht en wireframe

## Inloggegevens (seed)

| Gebruikersnaam | Wachtwoord | Rol    |
|----------------|------------|--------|
| admin          | admin123   | admin  |
| player1        | player123  | player |
| player2        | player456  | player |

Wachtwoorden worden gehasht opgeslagen met bcrypt.

## Starten

### 1. Instellingen (in de hoofdmap)

```
copy server\.env.example server\.env
```

### 2. Backend

**A. Alles met Docker**

```
cd docker
docker compose up --build
```

Testgegevens laden (tweede terminal, in de map `docker`):

```
docker compose exec api node seed.js
```

**B. Lokaal, tijdens het ontwikkelen**

In de map `docker`:

```
docker compose up -d mongo mongo-express redis rabbitmq
```

In de map `server`:

```
npm install
npm run seed
npm run dev
```

In een extra terminal, in de map `server`:

```
npm run consumer
```

### 3. Client (in de map `client`)

```
npm install
npm start
```

### Adressen

| Wat           | Adres                                      |
|---------------|--------------------------------------------|
| App           | http://localhost:8082                      |
| API           | http://localhost:3000                      |
| mongo-express | http://localhost:8081 (`admin` / `pass`)   |
| RabbitMQ      | http://localhost:15672 (`guest` / `guest`) |

### Tests (in de map `server`)

```
npm test
```

## Endpoints

| Methode | URL                                    | Rol                   |
|---------|----------------------------------------|-----------------------|
| POST    | /security/login                        | iedereen              |
| POST    | /security/refresh                      | met refresh-cookie    |
| POST    | /security/logout                       | iedereen              |
| POST    | /security/login/check                  | ingelogd              |
| GET     | /matches (?status=upcoming / finished) | admin, player         |
| GET     | /teams                                 | admin, player         |
| GET     | /player/predictions                    | player                |
| GET     | /player/ranking                        | player                |
| POST    | /matches/:id/predictions               | player                |
| POST    | /matches/:id/result                    | admin (antwoordt 202) |

De id en de rol van de gebruiker komen uit het JWT-token.
Alle requests staan klaar in `requests.http` (VS Code-extensie REST Client).

## Scoring

- juiste winnaar of gelijkspel: +1
- exacte uitslag: +2 extra (dus 3 punten in totaal)

## Middleware

- **Helmet**: zet veilige HTTP-headers.
- **Morgan**: logt elke request in de terminal.

## Extra punten

1. **Tests voor actie 6**: unit, integration en end-to-end, in `server/test`.
2. **Access- en refresh-tokens**: access token 30 minuten, refresh token 1 week, in httpOnly-cookies. De client vernieuwt automatisch bij een 401.
3. **Caching met Redis** (cache-aside) op `GET /matches`: veel gelezen, zelden gewijzigd. TTL 60 seconden. De cache wordt geleegd bij een nieuwe uitslag.
4. **RabbitMQ**: `POST /matches/:id/result` publiceert `match.result.entered` en antwoordt 202. De consumer berekent de punten.