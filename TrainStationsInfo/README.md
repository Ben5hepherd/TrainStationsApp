# TrainStationsInfo Angular UI

Angular 13 application for viewing National Rail station accessibility data.

The UI calls same-origin `/api` routes. API credentials are held by
`../TrainStationsInfo.BFF`; they must not be placed in Angular environment files or source.

## Prerequisites

- Node.js and npm
- National Rail BFF running locally or a deployment that routes `/api` to it

## Local development

Install dependencies and start the BFF using the instructions in
`../TrainStationsInfo.BFF/README.md`.

In a second terminal:

```powershell
cd .\TrainStationsInfo
npm install
npm start
```

Angular is normally available at `http://localhost:4200`. `proxy.conf.json` forwards `/api` to
`http://localhost:3000`.

## Build

```powershell
npm run build
```

The combined Docker image builds the UI with the Angular production configuration. The resulting
development bundle remains available under `dist/TrainStationsInfo`.

## Tests and lint

```powershell
npm test
npm run lint
npm run e2e
```

Some legacy generated test/tooling dependencies may require additional browser or project configuration.

## Application areas

- Train operator filter
- Step-free access category filter
- Accessible-station pie chart
- Sortable stations datatable
- Responsive card-based dashboard layout

## API configuration

Do not add the National Rail API key to Angular. The BFF owns upstream authentication. If `/api` is not
reachable, confirm the BFF is running and `proxy.conf.json` is being used by `npm start`.
