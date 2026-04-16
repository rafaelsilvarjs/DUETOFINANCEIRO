# Guia Rapido

## Abrir o app dentro do VS Code

1. No terminal do projeto, execute:

```bash
npm run dev:vscode
```

2. Espere estas duas confirmacoes:

- backend OK em `http://localhost:4000/api/health`
- frontend OK em `http://localhost:5173`

3. No VS Code, abra:

```text
Simple Browser: Show
```

4. Cole:

```text
http://localhost:5173
```

## Credenciais

- Usuario: `RAFAEL` ou `AMANDA`
- Senha: `Yasmin14.`

## Se nao abrir

- Se `localhost:5173` nao responder, o Vite caiu
- Se o login falhar, confira `localhost:4000/api/health`
- Nao use `localhost:3000` para esta versao atual
