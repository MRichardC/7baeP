import { JSONFilePreset } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'db.json');

const defaultData = {
  users: [],
  groups: [],
  permissions: [],
  admins: [],
  reports: [],
  patentes: [],
  modelos_punicoes: [],
  punicoes_aplicadas: [],
  logs: [],
  activity_sessions: [],
  avisos: [],
  aviso_comments: [],
  aviso_reactions: [],
  registros_bo: [],
  registros_apreensao: [],
  registros_apreensao_veicular: [],
  apostilas: [],
  apostila_permissoes: [],
  regulamentos: [],
  fichas: [],
  ficha_permissoes: [],
  ficha_inscricoes: [],
  ficha_respostas: [],
  config: {
    acoes_autorizadas: {
      promocao: true,
      rebaixamento: true,
      advertencia: true,
      exoneracao: true,
    },
  },
};

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const dbPromise = JSONFilePreset(dbPath, defaultData);

let _db = null;

export async function getDb() {
  if (!_db) _db = await dbPromise;
  return _db;
}
