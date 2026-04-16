# FinTrack v2

## Fluxo oficial de desenvolvimento

Esta versao usa:

- Vite/React em `http://localhost:5173`
- Express em `http://localhost:4000`
- Proxy do Vite em `/api` apontando para `localhost:4000`

`src/server.js` permanece apenas como legado e nao deve ser usado para abrir a aplicacao principal.

## Subida recomendada

```bash
npm run dev:vscode
```

O script faz o seguinte:

1. sobe `backend/server.js`
2. espera `http://localhost:4000/api/health`
3. sobe o frontend em `http://localhost:5173`
4. valida que o frontend responde antes de voce abrir a aba no VS Code

## VS Code Simple Browser

Abra o comando:

```text
Simple Browser: Show
```

E use:

```text
http://localhost:5173
```

## Contratos locais

- Frontend: `localhost:5173`
- Backend: `localhost:4000`
- Health check: `localhost:4000/api/health`
- Login: `POST /api/login`

## Diagnostico rapido

- Se `localhost:5173` nao abrir, o Vite nao esta rodando
- Se o login falhar com `ECONNREFUSED`, o backend em `localhost:4000` caiu
- Se o navegador externo abrir mas a aba do VS Code nao, abra manualmente pelo `Simple Browser: Show`
