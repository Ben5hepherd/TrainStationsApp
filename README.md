# TrainStationsApp

TrainStationsApp is an Angular proof of concept for exploring National Rail station accessibility data.
The Angular UI calls a small Express back-end-for-front-end (BFF), and the BFF adds the National Rail
API key to upstream requests. The key is not delivered to or embedded in the Angular application.

## Repository structure

- `TrainStationsInfo/`: Angular UI.
- `TrainStationsInfo.BFF/`: Express API proxy and, in the combined deployment, static UI server.
- `Dockerfile`: multi-stage build that creates the Angular production files and combined runtime image.
- `docker-compose.yml`: local combined-container deployment using Docker Compose secrets.
- `TODO.md`: project completion checklist.

## POC scope

This repository is intended for local proof-of-concept use. Docker Compose file-backed secrets are useful
for local runs but are not a production secret manager. Do not publish the POC to the internet without
TLS, upstream abuse controls, authentication/rate limiting as appropriate, and managed production secrets.

## Docker / combined deployment

Create `national_rail_api_key.txt` in the repository root. The file must contain only the API key (no
variable name or quotes).

```powershell
Set-Content -Path .\national_rail_api_key.txt -Value "replace-with-your-api-key"
docker compose up --build
```

Open `http://localhost:3000`.

Compose mounts the file as `/run/secrets/national_rail_api_key`. The file is ignored by Git. Keep the
host/container and Docker daemon access restricted.

To stop:

```powershell
docker compose down
```

## Local development without Docker

Run the BFF and Angular separately.

### 1. Configure the BFF

```powershell
cd .\TrainStationsInfo.BFF
npm install
Copy-Item .env.example .env
```

Create `national_rail_api_key.txt` in the repository root and ensure
`NATIONAL_RAIL_API_KEY_FILE=../national_rail_api_key.txt` remains configured in `.env`.

### 2. Start the BFF

```powershell
npm start
```

The BFF defaults to `http://localhost:3000`.

### 3. Start Angular

In another terminal:

```powershell
cd .\TrainStationsInfo
npm install
npm start
```

Angular defaults to `http://localhost:4200`. Its proxy forwards `/api` requests to the BFF.

## Security notes

- Never put the National Rail key in `environment.ts`, `environment.prod.ts`, Angular source, or `Dockerfile`
  build arguments.
- Rotate/revoke any API key previously committed or shared.
- The browser can call the BFF routes, but it cannot retrieve the upstream key from the current Angular/BFF
  design.
- CORS configuration is useful for browser origin control but is not an authentication or abuse-control layer.
- For a public deployment, use HTTPS and managed secrets plus appropriate upstream rate limiting/caching.

## Validation

```powershell
cd .\TrainStationsInfo
npm run build

cd ..\TrainStationsInfo.BFF
npm start
```

Docker configuration can be checked with:

```powershell
docker compose config
```
