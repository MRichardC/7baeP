import { getDb } from '../db.js';

const db = await getDb();
console.log('✅ Banco de dados inicializado em data/db.json');
console.log('   Estrutura:', Object.keys(db.data));
