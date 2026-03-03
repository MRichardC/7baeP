# Como expor o site para teste com Cloudflare Tunnel

O Cloudflare Tunnel cria um link público (HTTPS) que aponta para o seu servidor rodando no seu PC. Assim você pode testar o site de outro celular ou compartilhar com alguém sem abrir portas no roteador.

---

## Passo 1: Subir o seu site

No terminal, na pasta do projeto:

```bash
cd c:\Users\Desktop\TESTE\discord-reports
npm start
```

Deixe esse terminal aberto. O site deve estar em: **http://localhost:3000**

---

## Passo 2: Baixar o cloudflared (Windows)

1. Acesse: **https://github.com/cloudflare/cloudflared/releases**
2. Na última versão, baixe o arquivo **`cloudflared-windows-amd64.exe`** (ou `cloudflared-windows-386.exe` se for PC 32 bits).
3. Renomeie para **`cloudflared.exe`** e coloque em uma pasta que você lembre (ex.: `C:\cloudflared\` ou na pasta do seu projeto).

Ou pelo PowerShell (como administrador), para baixar direto:

```powershell
# Criar pasta e baixar (ajuste a URL se a versão mudar)
New-Item -ItemType Directory -Force -Path C:\cloudflared
Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile "C:\cloudflared\cloudflared.exe"
```

---

## Passo 3: Criar o túnel (modo rápido, sem conta)

Abra **outro** terminal (PowerShell ou CMD) e rode:

```bash
C:\cloudflared\cloudflared.exe tunnel --url http://localhost:3000
```

*(Se você colocou o `cloudflared.exe` em outra pasta, use esse caminho.)*

O programa vai:
- Conectar ao Cloudflare
- Gerar um link público (algo como `https://xxxxx-xxxx.trycloudflare.com`)

**Copie esse link** e abra no navegador (ou no celular). Esse link é o seu site acessível pela internet.

- Enquanto o terminal do `cloudflared` estiver aberto, o link funciona.
- Fechou o terminal = link para de funcionar (na próxima vez o link pode ser outro).

---

## Resumo rápido

| O que fazer | Comando / ação |
|-------------|----------------|
| 1. Iniciar o site | `npm start` (na pasta `discord-reports`) |
| 2. Em outro terminal, criar túnel | `C:\cloudflared\cloudflared.exe tunnel --url http://localhost:3000` |
| 3. Usar o link | Abrir no navegador o `https://....trycloudflare.com` que aparecer no terminal |

---

## Observações

- **Discord OAuth:** Se você configurou o app do Discord com redirect `http://localhost:3000`, ao acessar pelo link do Cloudflare o callback ainda vai para localhost. Para login pelo link público funcionar, você precisa adicionar no Discord Developer Portal a URL de callback do túnel (ex.: `https://seu-link.trycloudflare.com/api/auth/discord/callback`). Sem isso, o “Login com Discord” pode falhar quando acessar pelo link.
- **Cookies/sessão:** O domínio do link é diferente de localhost, então a sessão de um não vale no outro.
- **Só para teste:** Esse modo é ideal para testar. Para produção você usaria um túnel nomeado com conta Cloudflare e domínio próprio.

Se quiser, na próxima pergunta você pode dizer em que passo parou (por exemplo: “já baixei o cloudflared”) que eu te guio no que falta.
