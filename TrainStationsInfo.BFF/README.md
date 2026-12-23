# TrainStationsInfo BFF

Small Express back-end for the National Rail station API.

## Setup

```powershell
cd TrainStationsInfo.BFF
npm install
Copy-Item .env.example .env
```

Set `NATIONAL_RAIL_API_KEY` in `.env`. Start the BFF:

```powershell
npm start
```

The service listens on `http://localhost:3000` by default. Angular development
uses `/api` and is proxied to this service.

## Docker deployment

Create `national_rail_api_key.txt` in the repository root and put only the API
key in the file (no variable name or quotes). Docker Compose mounts it as a
secret.

```powershell
docker compose up --build
```

The combined UI/BFF image serves Angular and `/api` from
`http://localhost:3000`. The API key is supplied as a runtime environment
secret and is not copied into the image or Angular bundle. A Docker build can
succeed without the secret file, but Compose startup will fail until
`national_rail_api_key.txt` exists.
