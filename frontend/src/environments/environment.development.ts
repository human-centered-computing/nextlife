export const environment = {
  "production": false,
  "appName": "NextLife",
  "apiBaseUrl": "/api",
  "auth": {
    "url": "http://localhost:8180",
    "realm": "nextid-pilot",
    "clientId": "nextlife-web"
  },
  "features": {
    "localUser": false,
    "globalSearch": true,
    "nextRoleMock": false
  }
} as const;
