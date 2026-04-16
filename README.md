# FinTrack - Visualizacao no VS Code

Aplicacao de controle de gastos com frontend React/Vite e backend Express/SQLite.

## Stack ativa

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`
- Entry point do backend: `backend/server.js`
- O arquivo `src/server.js` e legado e nao faz parte do fluxo principal desta versao

## Como abrir no centro do VS Code

### 1. Instalar dependencias

```bash
cd c:\Users\DELL\Desktop\FINTECH
npm install
```

### 2. Subir frontend e backend na ordem certa

```bash
npm run dev:vscode
```

Esse comando:

- inicia o backend primeiro em `localhost:4000`
- valida `GET /api/health`
- inicia o Vite em `localhost:5173`
- valida que o frontend respondeu com HTTP `200`

### 3. Abrir na aba interna do VS Code

Use o comando:

```text
Simple Browser: Show
```

Depois cole:

```text
http://localhost:5173
```

## Credenciais

- Usuario: `RAFAEL` ou `AMANDA`
- Senha: `Yasmin14.`

## Backup do SQLite

- Backup automático ao iniciar o backend
- Backup automático diário enquanto o servidor estiver rodando
- Retenção dos 30 backups JSON mais recentes em `backups/`
- Backup manual por comando:

```bash
npm run backup:db
```

- Cada backup salva todos os lançamentos em um arquivo `.json` com data e metadados

## Troubleshooting rapido

### A aba interna nao abre

- confirme que `npm run dev:vscode` continua rodando no terminal
- confirme que `http://localhost:5173` responde antes de abrir o Simple Browser

### O login falha com erro de proxy

- confirme que o backend responde em `http://localhost:4000/api/health`
- o frontend depende do backend para `/api/login`, `/api/gastos` e `/api/stats`

### Confusao com `localhost:3000`

- `localhost:3000` pertence ao fluxo antigo
- a stack atual usa `localhost:5173` para o frontend e `localhost:4000` para a API

## Estrutura relevante

```text
FINTECH/
|-- src/            # app React atual
|-- backend/        # backend Express atual
|-- data/           # SQLite
|-- scripts/        # automacoes locais
|-- public/         # arquivos estaticos
|-- vite.config.ts  # proxy /api -> localhost:4000
```
