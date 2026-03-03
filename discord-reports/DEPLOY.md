# Deploy - Discord Reports

Guia para hospedar o site na web.

## 1. Subir o código para o GitHub

Se ainda não fez:

```bash
cd c:\Users\Desktop\TESTE\discord-reports
git init
git add .
git commit -m "Preparar para deploy"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/discord-reports.git
git push -u origin main
```

## 2. Escolher uma plataforma

### Opção A: Railway (recomendado)

1. Acesse [railway.app](https://railway.app) e crie conta
2. **New Project** → **Deploy from GitHub** → selecione `discord-reports`
3. Aguarde o deploy
4. Clique no projeto → **Variables** → adicione:

| Variável | Valor |
|----------|-------|
| `DISCORD_CLIENT_ID` | Seu Client ID do Discord |
| `DISCORD_CLIENT_SECRET` | Seu Client Secret |
| `DISCORD_BOT_TOKEN` | Token do bot (opcional) |
| `SESSION_SECRET` | Uma chave aleatória longa (ex: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `PUBLIC_URL` | URL gerada (ex: `https://discord-reports-production-xxxx.up.railway.app`) |
| `NODE_ENV` | `production` |

5. Em **Settings** → **Domains** → gere a URL ou adicione seu domínio
6. Copie a URL e coloque em `PUBLIC_URL`

### Opção B: Render

1. Acesse [render.com](https://render.com)
2. **New** → **Web Service**
3. Conecte o repositório GitHub
4. **Build command:** `npm install`
5. **Start command:** `npm start`
6. **Environment variables:** adicione as mesmas variáveis acima
7. `PUBLIC_URL` = URL do Render (ex: `https://discord-reports.onrender.com`)

## 3. Configurar Discord Developer Portal

1. Acesse [discord.com/developers/applications](https://discord.com/developers/applications)
2. Selecione sua aplicação
3. **OAuth2** → **Redirects** → **Add Redirect**
4. Adicione: `https://SUA-URL-DE-PRODUCAO/auth/discord/callback`

Exemplo: se a URL for `https://discord-reports.railway.app`, o redirect é:
`https://discord-reports.railway.app/auth/discord/callback`

## 4. Domínio próprio (opcional)

- **Railway:** Settings → Domains → Add Custom Domain
- **Render:** Settings → Custom Domains
- Configure o CNAME no seu provedor de DNS
- Atualize `PUBLIC_URL` e o Redirect no Discord para o novo domínio

## Variáveis obrigatórias em produção

| Variável | Obrigatório |
|----------|-------------|
| `DISCORD_CLIENT_ID` | ✅ |
| `DISCORD_CLIENT_SECRET` | ✅ |
| `SESSION_SECRET` | ✅ |
| `PUBLIC_URL` | ✅ (URL pública do site) |
| `DISCORD_BOT_TOKEN` | ❌ (só se usar relatórios no Discord) |
| `PORT` | ❌ (host define automaticamente) |
