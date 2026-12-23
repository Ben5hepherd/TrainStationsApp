# TrainStationsInfo BFF

Express back-end-for-front-end for the National Rail station API.

The BFF exposes:

- `GET /api/stations`
- `GET /api/stations/:crs`
- `GET /api/stations/tocs/:toc`
- `GET /health`

It adds `x-apikey` to upstream National Rail requests. The key is not returned to the Angular app.

## Local development

```powershell
cd .\TrainStationsInfo.BFF
npm install
Copy-Item .env.example .env
```

Create or use `../national_rail_api_key.txt` as the API key file referenced by
`.env.example`, then start:

```powershell
npm start
```

The BFF defaults to `http://localhost:3000`. Angular's development proxy forwards `/api` to it.

Configure `NATIONAL_RAIL_API_KEY_FILE` to point to a server-side secret file. Docker Compose uses
`/run/secrets/national_rail_api_key`.

## Configuration

Environment values:

- `NATIONAL_RAIL_API_KEY_FILE`: secret-file path.
- `NATIONAL_RAIL_API_BASE_URL`: upstream National Rail API base URL.
- `PORT`: listening port (default `3000`).
- `CORS_ORIGINS`: comma-separated allowed browser origins.
- `UI_DIRECTORY`: optional static Angular build directory used in combined/container deployments.

## Docker/combined deployment

From the repository root, create `national_rail_api_key.txt` containing only the API key:

```powershell
Set-Content -Path .\national_rail_api_key.txt -Value "replace-with-your-api-key"
docker compose up --build
```

Open `http://localhost:3000`. Compose mounts the file as a Docker secret and Express prefers the mounted
secret file.

The combined image serves Angular static assets and `/api` routes from the same Express process.

## POC and security

This setup is intended for local POC use. Docker Compose file-backed secrets are not a production secret
manager. For anything public or shared, use managed secrets, HTTPS, upstream abuse controls/rate limiting,
and appropriate deployment/network authentication.

Do not commit `.env` or `national_rail_api_key.txt`.
