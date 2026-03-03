# Discord Reports

Plataforma para postar relatórios de prisões em canais do Discord. Múltiplos usuários podem conectar suas contas; os grupos aparecem na lista mediante liberação do admin ou compra.

## Pré-requisitos

- Node.js 18+
- Conta Discord
- Aplicação + Bot no [Discord Developer Portal](https://discord.com/developers/applications)

## Configuração

### 1. Discord Developer Portal

1. Crie uma aplicação em https://discord.com/developers/applications
2. Na aba **OAuth2**:
   - Copie o **Client ID** e **Client Secret**
   - Em "Redirects", adicione: `http://localhost:3000/auth/discord/callback`
3. Na aba **Bot**:
   - Crie um bot e copie o **Token**
   - Ative: "Message Content Intent" (se necessário)

### 2. Instalar bot no servidor

Use este link (substitua `SEU_CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=SEU_CLIENT_ID&permissions=2048&scope=bot
```

Permissão 2048 = "Send Messages". O bot precisa estar no servidor e ter permissão no canal.

### 3. Configurar .env

Copie `.env.example` para `.env` e preencha:

```
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
DISCORD_CALLBACK_URL=http://localhost:3000/auth/discord/callback
DISCORD_BOT_TOKEN=...
SESSION_SECRET=uma_string_aleatoria_segura
```

### 4. Instalar e rodar

```bash
cd discord-reports
npm install
npm run init-db
npm run dev
```

Acesse: http://localhost:3000

### 5. Primeiro administrador

1. Faça login na aplicação com seu Discord
2. Descubra seu Discord ID (Modo Desenvolvedor no Discord → botão direito no seu nome → Copiar ID)
3. Execute:

```bash
node server/scripts/add-admin.js SEU_DISCORD_ID
```

### 6. Adicionar grupos (canais)

Com um usuário admin logado, use a API:

**POST** `/api/admin/groups`

```json
{
  "discord_guild_id": "ID_DO_SERVIDOR",
  "discord_channel_id": "ID_DO_CANAL",
  "guild_name": "Nome do Servidor",
  "channel_name": "relatorios",
  "access_type": "admin_approved",
  "price": 0
}
```

**POST** `/api/admin/permissions` (dar acesso a um usuário)

```json
{
  "user_discord_id": "DISCORD_ID_DO_USUARIO",
  "group_id": 1
}
```

## Estrutura

- `public/` – Frontend (HTML, CSS, JS)
- `server/` – Backend Express
- `data/` – SQLite (criado automaticamente)

## Funcionalidades previstas

- [x] Login com Discord
- [x] Seleção de canal
- [x] Postar relatório
- [x] Admin: adicionar grupos e dar permissões
- [ ] Integração de pagamento (comprar acesso)
- [ ] Painel admin web
