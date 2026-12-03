# bublifuci

Navigační systém pro kampus **Think different Academy**. Projekt vzniká jako soutěžní práce do [Tour de App](https://tourdeapp.cz/).

Aplikace pomáhá studentům, mentorům a návštěvníkům najít cestu mezi budovami, kolejemi, laboratořemi a místy konání akcí. Správci kampusu mají k dispozici přehled, ve kterém spravují místa a trasy.

> Projekt je ve vývoji. Struktura a technologie níže popisují plánovaný stav pro fázi 1 a budou se upřesňovat.

## Funkce

### Fáze 1 (základ)

- základní webová aplikace (frontend + backend)
- vlastní REST API, které frontend používá
- napojení na databázi
- správa míst v kampusu (vytvoření, úprava, smazání, výpis)

### Plán

- hledání nejkratší trasy mezi dvěma místy
- mapa kampusu s vyznačenou trasou
- kategorie míst (budovy, koleje, laboratoře, akce)
- administrátorský přehled a správa tras
- přizpůsobení pro mobil

## Technologie

| Část | Technologie |
| --- | --- |
| Frontend | [Vite](https://vitejs.dev/), vanilla JavaScript, SCSS |
| Backend | [Node.js](https://nodejs.org/) 20+, [Express](https://expressjs.com/) |
| Databáze | SQLite ([better-sqlite3](https://github.com/WiseLibs/better-sqlite3)) |
| Nasazení | Docker, Docker Compose |

## Struktura projektu

```
.
├── client/              # frontend (Vite + SCSS)
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── api.js       # volání REST API
│       └── styles/
├── server/              # backend (Express)
│   └── src/
│       ├── index.js     # start serveru
│       ├── app.js       # Express aplikace
│       ├── db.js        # připojení k SQLite
│       └── routes/      # REST endpointy
├── Dockerfile
├── docker-compose.yml
├── package.json         # npm workspaces
└── LICENSE
```

## Spuštění

### Požadavky

- Node.js 20 nebo novější
- npm
- (volitelně) Docker

### Lokálně

```bash
npm install
cp .env.example .env
npm run dev
```

Frontend běží na `http://localhost:5173`, API na `http://localhost:3000/api`.

### Produkční build

```bash
npm run build
npm start
```

Server pak na `http://localhost:3000` servíruje frontend i API.

### Docker

```bash
docker compose up --build
```

Aplikace poběží na `http://localhost:3000`. Databáze se ukládá do Docker volume.

### Nasazení na Tour de Cloud

Každý push do `main` spustí GitHub Action `.github/workflows/deploy.yml`, která podle `tourdeapp.yaml` sestaví Docker image z kořenového `Dockerfile` a nahraje ho do Tour de Cloud. Potřebuje:

- repository secret `BUBLIFUK` s tokenem z Tour de Cloud (Settings → Secrets and variables → Actions),
- slug týmu `bublifuci123` v `tourdeapp.yaml` (řádek `image:`).

Nasazení jde spustit i ručně v záložce Actions (Run workflow). Nahranou verzi pak aktivuješ v Tour de Cloud.

### Proměnné prostředí

| Proměnná | Výchozí hodnota | Popis |
| --- | --- | --- |
| `PORT` | `3000` | port serveru |
| `DB_PATH` | `./data/app.db` | cesta k souboru SQLite databáze |

## API

Všechny endpointy jsou pod `/api` a vrací JSON.

| Metoda | Endpoint | Popis |
| --- | --- | --- |
| GET | `/api/v1/health` | stav serveru, vrací `{ "status": "ok" }` |
| GET | `/api/places` | seznam míst |
| GET | `/api/places/:id` | detail místa |
| POST | `/api/places` | vytvoření místa |
| PUT | `/api/places/:id` | úprava místa |
| DELETE | `/api/places/:id` | smazání místa |

Příklad vytvoření místa:

```bash
curl -X POST http://localhost:3000/api/places \
  -H "Content-Type: application/json" \
  -d '{"name": "Budova A", "type": "building", "description": "Hlavní budova"}'
```

## Licence

Projekt je zveřejněn pod licencí [MIT](LICENSE).
