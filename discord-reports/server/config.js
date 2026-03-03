import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const port = process.env.PORT || 3000;
const publicUrl = process.env.PUBLIC_URL || ''; // ex: https://reports.seudominio.com

export const config = {
  port: Number(port),
  publicUrl: publicUrl.replace(/\/$/, ''), // sem barra no final
  sessionSecret: process.env.SESSION_SECRET || 'change-me-in-production',
  discord: {
    clientId: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    callbackURL: process.env.DISCORD_CALLBACK_URL || (publicUrl ? `${publicUrl.replace(/\/$/, '')}/auth/discord/callback` : `http://localhost:${port}/auth/discord/callback`),
    botToken: process.env.DISCORD_BOT_TOKEN,
  },
};
