# Colocar o projeto no ar com seu próprio domínio

Para acessar o site por um endereço tipo **https://reports.seudominio.com** (ou **https://seudominio.com**), use um **domínio** + **Cloudflare Tunnel**. O túnel faz a ponte entre a internet e o servidor rodando no seu PC (ou VPS).

---

## O que você precisa

1. **Um domínio**  
   Pode ser um que você já tenha (ex.: `meusite.com`) ou um subdomínio gratuito (ex.: no No-IP, DuckDNS, ou um subdomínio que algum serviço ofereça).

2. **Conta no Cloudflare** (grátis)  
   Cadastro em: https://dash.cloudflare.com/sign-up

3. **cloudflared** instalado no PC (ou no servidor onde o Node roda).

---

## Parte 1: Domínio no Cloudflare

1. Acesse **https://dash.cloudflare.com** e faça login.
2. Clique em **“Add a site”** e digite seu domínio (ex.: `meusite.com`).
3. Escolha o plano **Free** e continue.
4. O Cloudflare vai mostrar **2 nameservers** (ex.: `nora.ns.cloudflare.com` e `paul.ns.cloudflare.com`).
5. No site onde você **comprou/registrou** o domínio (Registro.br, GoDaddy, Hostinger, etc.), abra a área de **DNS / nameservers** e **troque** os nameservers para os que o Cloudflare passou. Salve.
6. No Cloudflare, clique em **“Done, check nameservers”**. A ativação pode levar alguns minutos ou até 48h (geralmente menos de 1 hora).

Quando o domínio estiver **Active** no Cloudflare, siga para a Parte 2.

---

## Parte 2: Túnel no Cloudflare (cloudflared)

### 2.1 Baixar o cloudflared (Windows)

- https://github.com/cloudflare/cloudflared/releases  
- Baixe **cloudflared-windows-amd64.exe**, renomeie para **cloudflared.exe** e coloque em uma pasta (ex.: `C:\cloudflared\`).

### 2.2 Fazer login no Cloudflare

Abra o PowerShell ou CMD e rode:

```bash
C:\cloudflared\cloudflared.exe tunnel login
```

Vai abrir o navegador para você autorizar. Escolha a conta e o **site (domínio)** que você adicionou. Depois do sucesso, um arquivo de certificado será salvo no seu usuário (isso é normal).

### 2.3 Criar um túnel nomeado

```bash
C:\cloudflared\cloudflared.exe tunnel create discord-reports
```

Anote o **Tunnel ID** que aparecer (ex.: `abc123-def456-...`). O túnel fica salvo.

### 2.4 Configurar o túnel para o seu domínio

Crie um arquivo de configuração. No Windows, por exemplo em **`C:\Users\SEU_USUARIO\.cloudflared\config.yml`** (a pasta `.cloudflared` pode ter sido criada no passo do login). Se não existir, crie a pasta e o arquivo.

Conteúdo do **config.yml** (troque pelos seus dados):

```yaml
tunnel: TUNNEL_ID_AQUI
credentials-file: C:\Users\SEU_USUARIO\.cloudflared\TUNNEL_ID_AQUI.json

ingress:
  - hostname: reports.seudominio.com
    service: http://localhost:3000
  - hostname: seudominio.com
    service: http://localhost:3000
  - service: http_status:404
```

- **TUNNEL_ID_AQUI**: o ID do túnel que você anotou no passo 2.3.  
- **credentials-file**: caminho do arquivo `.json` do túnel (na pasta `.cloudflared` o nome do arquivo é o Tunnel ID + `.json`).  
- **hostname**: o domínio ou subdomínio que você quer usar (ex.: `reports.seudominio.com`).  
- **service**: `http://localhost:3000` é onde o seu `npm start` está rodando. Se usar outra porta, mude aqui.

Salve o arquivo.

### 2.5 Rotear o hostname no Cloudflare

Crie o registro DNS que aponta o domínio para o túnel:

```bash
C:\cloudflared\cloudflared.exe tunnel route dns discord-reports reports.seudominio.com
```

(Substitua `reports.seudominio.com` pelo hostname que você colocou no `config.yml`.)

Isso cria um **CNAME** no Cloudflare apontando para o túnel. Não precisa criar o registro manualmente no painel.

### 2.6 Rodar o túnel

1. Inicie o seu site (na pasta do projeto):

   ```bash
   cd c:\Users\Desktop\TESTE\discord-reports
   npm start
   ```

2. Em **outro** terminal, inicie o túnel:

   ```bash
   C:\cloudflared\cloudflared.exe tunnel run discord-reports
   ```

Enquanto esse comando estiver rodando, o domínio **https://reports.seudominio.com** (ou o que você configurou) vai abrir o seu site.

---

## Parte 3: Configurar o projeto para o domínio

1. Na pasta do projeto, copie o `.env.example` para `.env` (se ainda não tiver `.env`).

2. No **.env**, defina a URL pública e o callback do Discord:

   ```env
   PUBLIC_URL=https://reports.seudominio.com
   DISCORD_CALLBACK_URL=https://reports.seudominio.com/auth/discord/callback
   ```

   (Use exatamente o mesmo hostname que está no `config.yml` do túnel.)

3. No **Discord Developer Portal** (https://discord.com/developers/applications):

   - Abra o seu aplicativo.
   - Em **OAuth2 → Redirects**, adicione:
     - `https://reports.seudominio.com/auth/discord/callback`
   - Salve.

4. Reinicie o servidor (`npm start`) para carregar o novo `.env`.

Depois disso, ao acessar **https://reports.seudominio.com**, o site deve carregar e o login com Discord deve funcionar.

---

## Resumo

| Passo | O que fazer |
|-------|-------------|
| 1 | Ter um domínio e colocar os nameservers no Cloudflare |
| 2 | `cloudflared tunnel login` → autorizar no navegador |
| 3 | `cloudflared tunnel create discord-reports` → anotar Tunnel ID |
| 4 | Criar/editar `config.yml` com hostname e `http://localhost:3000` |
| 5 | `cloudflared tunnel route dns discord-reports reports.seudominio.com` |
| 6 | Rodar `npm start` e em outro terminal `cloudflared tunnel run discord-reports` |
| 7 | No .env: `PUBLIC_URL` e `DISCORD_CALLBACK_URL` com a URL do domínio |
| 8 | No Discord: adicionar o redirect `https://reports.seudominio.com/auth/discord/callback` |

Se você não tiver domínio próprio, dá para usar só o link temporário do Cloudflare (`xxxx.trycloudflare.com`) com a variável `PUBLIC_URL` apontando para esse link e o callback do Discord também; o guia **COMO-USAR-CLOUDFLARE-TUNNEL.md** cobre esse caso.
