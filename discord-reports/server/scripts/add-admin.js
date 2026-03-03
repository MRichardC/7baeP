import { getDb } from '../db.js';
import * as store from '../store.js';

const discordId = process.argv[2];
if (!discordId) {
  console.log('Uso: node server/scripts/add-admin.js <discord_id>');
  console.log('Exemplo: node server/scripts/add-admin.js 123456789012345678');
  process.exit(1);
}

const db = await getDb();
const user = db.data.users.find((u) => u.discord_id === discordId);
if (!user) {
  console.log('❌ Usuário não encontrado. Faça login na aplicação primeiro para criar o registro.');
  process.exit(1);
}

await store.addAdmin(user.id);
console.log('✅ Admin adicionado com sucesso!');
