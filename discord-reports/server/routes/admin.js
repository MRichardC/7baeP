import { Router } from 'express';
import * as store from '../store.js';
import { requireAuth, requireGerenciamento } from '../middleware.js';

const router = Router();

router.use(requireAuth);
router.use(requireGerenciamento);

function adminNome(req) {
  return req.user?.nome || req.user?.username || req.user?.global_name || 'Admin';
}

router.get('/logs', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 500, 1000);
    const logs = await store.getLogs(limit);
    res.json({ logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar logs' });
  }
});

router.get('/registro-eletronico', async (req, res) => {
  try {
    const registros = await store.getRegistroEletronico();
    res.json({ registros });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar registro eletrônico' });
  }
});

router.get('/stats-by-day', async (req, res) => {
  const days = Math.min(parseInt(req.query.days, 10) || 7, 31);
  try {
    const stats = await store.getStatsByDay(days);
    res.json({ stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar estatísticas' });
  }
});

router.get('/config', async (req, res) => {
  try {
    const config = await store.getConfig();
    res.json(config);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar configuração' });
  }
});

router.put('/config', async (req, res) => {
  try {
    const { acoes_autorizadas } = req.body || {};
    const config = await store.updateConfig({ acoes_autorizadas });
    res.json(config);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar configuração' });
  }
});

router.get('/groups', async (req, res) => {
  try {
    const groups = await store.getAllGroups();
    res.json({ groups });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar grupos' });
  }
});

router.post('/groups', async (req, res) => {
  const {
    discord_guild_id,
    discord_channel_id,
    guild_name,
    channel_name,
    access_type = 'admin_approved',
    price = 0,
  } = req.body;

  if (!discord_guild_id || !discord_channel_id || !guild_name || !channel_name) {
    return res.status(400).json({
      error: 'discord_guild_id, discord_channel_id, guild_name e channel_name são obrigatórios',
    });
  }

  try {
    const group = await store.addGroup({
      discord_guild_id,
      discord_channel_id,
      guild_name,
      channel_name,
      access_type,
      price,
    });
    await store.addLog(req.user.id, adminNome(req), 'grupo_criado', { guild_name, channel_name });
    res.json({ id: group.id, message: 'Grupo adicionado' });
  } catch (err) {
    if (err.message === 'DUPLICATE') {
      return res.status(400).json({ error: 'Este canal já está cadastrado' });
    }
    throw err;
  }
});

router.post('/permissions', async (req, res) => {
  const { user_discord_id, group_id, expires_at } = req.body;

  if (!user_discord_id || !group_id) {
    return res.status(400).json({ error: 'user_discord_id e group_id são obrigatórios' });
  }

  const user = await store.getUserByDiscordId(String(user_discord_id));
  if (!user) {
    return res.status(404).json({ error: 'Usuário não encontrado. Peça para ele fazer login primeiro.' });
  }

  try {
    await store.addPermission(user.id, parseInt(group_id, 10), 'admin_approved', expires_at || null);
    await store.addLog(req.user.id, adminNome(req), 'permissao_concedida', { user_id: user.id, username: user.username, group_id: parseInt(group_id, 10) });
    res.json({ message: 'Permissão concedida' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao conceder permissão' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await store.getAllUsers();
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

router.get('/approved-users', async (req, res) => {
  try {
    const users = await store.getApprovedUsersWithActivity();
    const safe = users.map(({ id, discord_id, username, avatar, nome, matricula, unidade, posto_grad, created_at, updated_at, is_online, last_activity, cursos_tags }) => ({
      id,
      discord_id,
      username,
      avatar,
      nome,
      matricula,
      unidade,
      posto_grad: posto_grad || null,
      is_online: !!is_online,
      last_activity: last_activity || null,
      cursos_tags: Array.isArray(cursos_tags) ? cursos_tags : [],
      created_at,
      updated_at,
    }));
    res.json({ users: safe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar militares aprovados' });
  }
});

router.get('/pending-users', async (req, res) => {
  try {
    const users = await store.getPendingUsers();
    const safe = users.map(({ id, discord_id, username, avatar, nome, matricula, unidade }) => ({
      id,
      discord_id,
      username,
      avatar,
      nome,
      matricula,
      unidade,
    }));
    res.json({ users: safe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar cadastros pendentes' });
  }
});

router.post('/approve-user/:id', async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (isNaN(userId)) {
    return res.status(400).json({ error: 'ID inválido' });
  }
  try {
    const user = await store.approveUser(userId);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
    await store.addLog(req.user.id, adminNome(req), 'cadastro_aprovado', { user_id: user.id, nome: user.nome, matricula: user.matricula });
    res.json({ user, message: 'Cadastro aprovado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao aprovar cadastro' });
  }
});

router.get('/patentes', async (req, res) => {
  try {
    const patentes = await store.getPatentes();
    res.json({ patentes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar patentes' });
  }
});

router.post('/patentes', async (req, res) => {
  const { nome } = req.body || {};
  if (!nome || !String(nome).trim()) {
    return res.status(400).json({ error: 'Nome da patente é obrigatório' });
  }
  try {
    const patente = await store.addPatente(nome.trim());
    await store.addLog(req.user.id, adminNome(req), 'patente_criada', { patente_id: patente.id, nome: patente.nome });
    res.json({ patente, message: 'Patente criada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar patente' });
  }
});

router.put('/patentes/reorder', async (req, res) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'ids é obrigatório e deve ser um array' });
  }
  try {
    const patentes = await store.reorderPatentes(ids);
    await store.addLog(req.user.id, adminNome(req), 'patentes_reordenadas', { ids });
    res.json({ patentes, message: 'Ordem atualizada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao reordenar patentes' });
  }
});

function normalizarPatenteNome(n) {
  return (n || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

router.put('/patentes/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  const { nome, acoes_autorizadas } = req.body || {};
  if (acoes_autorizadas !== undefined && acoes_autorizadas !== null && typeof acoes_autorizadas === 'object') {
    const patentes = await store.getPatentes();
    if (!patentes || !patentes.length) {
      return res.status(400).json({ error: 'Nenhuma patente cadastrada.' });
    }
    const cargoMaisAlto = patentes[0];
    const userCargo = normalizarPatenteNome(req.user?.posto_grad);
    const nomeCargoMaisAlto = normalizarPatenteNome(cargoMaisAlto?.nome);
    if (!nomeCargoMaisAlto || userCargo !== nomeCargoMaisAlto) {
      return res.status(403).json({ error: 'Apenas o cargo mais alto pode autorizar ações das patentes.' });
    }
    try {
      const patente = await store.updatePatenteAcoes(id, acoes_autorizadas);
      if (!patente) return res.status(404).json({ error: 'Patente não encontrada' });
      await store.addLog(req.user.id, adminNome(req), 'patente_acoes_autorizadas', { patente_id: id, nome: patente.nome });
      return res.json({ patente, message: 'Ações autorizadas atualizadas' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao atualizar ações' });
    }
  }
  if (!nome || !String(nome).trim()) {
    return res.status(400).json({ error: 'Nome da patente é obrigatório' });
  }
  try {
    const patente = await store.updatePatente(id, nome.trim());
    if (!patente) return res.status(404).json({ error: 'Patente não encontrada' });
    await store.addLog(req.user.id, adminNome(req), 'patente_renomeada', { patente_id: id, nome: patente.nome });
    res.json({ patente, message: 'Patente renomeada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao renomear patente' });
  }
});

router.delete('/patentes/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const removed = await store.deletePatente(id);
    if (!removed) return res.status(404).json({ error: 'Patente não encontrada' });
    await store.addLog(req.user.id, adminNome(req), 'patente_removida', { patente_id: id, nome: removed.nome });
    res.json({ message: 'Patente removida' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover patente' });
  }
});

router.patch('/users/:id/cursos-tags', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  const { cursos_tags } = req.body || {};
  const tags = Array.isArray(cursos_tags)
    ? cursos_tags.map((t) => String(t).trim()).filter(Boolean)
    : [];
  try {
    const user = await store.updateUserProfile(id, { cursos_tags: tags });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json({ user, message: 'Cursos/Tags atualizados' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar cursos' });
  }
});

router.put('/users/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  const { posto_grad, tipo_alteracao } = req.body || {};
  try {
    const user = await store.updateUserProfile(id, { posto_grad: posto_grad ?? null });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
    await store.addLog(req.user.id, adminNome(req), 'patente_militar_alterada', {
      user_id: id,
      nome: user.nome,
      matricula: user.matricula,
      posto_grad: posto_grad ?? null,
      tipo_alteracao: tipo_alteracao === 'rebaixamento' ? 'rebaixamento' : tipo_alteracao === 'promocao' ? 'promocao' : null,
    });
    res.json({ user, message: 'Usuário atualizado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

router.get('/modelos-punicoes', async (req, res) => {
  try {
    const modelos = await store.getModelosPunicoes();
    res.json({ modelos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar modelos de punições' });
  }
});

router.post('/modelos-punicoes', async (req, res) => {
  const { nome } = req.body || {};
  if (!nome || !String(nome).trim()) {
    return res.status(400).json({ error: 'Nome do modelo é obrigatório' });
  }
  try {
    const modelo = await store.addModeloPunicao(nome.trim());
    await store.addLog(req.user.id, adminNome(req), 'modelo_punicao_criado', { modelo_id: modelo.id, nome: modelo.nome });
    res.json({ modelo, message: 'Modelo de punição criado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar modelo' });
  }
});

router.delete('/modelos-punicoes/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const removed = await store.deleteModeloPunicao(id);
    if (!removed) return res.status(404).json({ error: 'Modelo não encontrado' });
    await store.addLog(req.user.id, adminNome(req), 'modelo_punicao_removido', { modelo_id: id, nome: removed.nome });
    res.json({ message: 'Modelo removido' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover modelo' });
  }
});

router.get('/punicoes-aplicadas', async (req, res) => {
  const { militar } = req.query || {};
  try {
    const punicoes = await store.getPunicoesAplicadas(militar || '');
    res.json({ punicoes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar punições' });
  }
});

router.get('/reports', async (req, res) => {
  const user_id = req.query?.user_id;
  if (!user_id) return res.status(400).json({ error: 'user_id é obrigatório' });
  try {
    const reports = await store.getReportsByUser(parseInt(user_id, 10));
    res.json({ reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar relatórios' });
  }
});

router.delete('/punicoes-aplicadas/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const removed = await store.deletePunicaoAplicada(id);
    if (!removed) return res.status(404).json({ error: 'Punição não encontrada' });
    const user = await store.getUserById(removed.user_id);
    await store.addLog(req.user.id, adminNome(req), 'punicao_removida', { punicao_id: id, militar: user?.nome || user?.username, matricula: user?.matricula });
    res.json({ message: 'Punição removida' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover punição' });
  }
});

router.post('/punicoes-aplicadas', async (req, res) => {
  const { user_id, modelo_id, data, motivo, foto } = req.body || {};
  if (!user_id || !modelo_id) {
    return res.status(400).json({ error: 'user_id e modelo_id são obrigatórios' });
  }
  const aplicadoPor = req.user?.id || null;
  try {
    const punicao = await store.addPunicaoAplicada(
      parseInt(user_id, 10),
      parseInt(modelo_id, 10),
      data || null,
      motivo,
      foto,
      aplicadoPor
    );
    const user = await store.getUserById(parseInt(user_id, 10));
    const modelos = await store.getModelosPunicoes();
    const modelo = modelos.find((m) => m.id === parseInt(modelo_id, 10));
    await store.addLog(req.user.id, adminNome(req), 'punicao_aplicada', { user_id: parseInt(user_id, 10), militar: user?.nome || user?.username, matricula: user?.matricula, modelo: modelo?.nome });
    res.json({ punicao, message: 'Punição aplicada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao aplicar punição' });
  }
});

router.post('/exonerate-user/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  const { motivo, foto } = req.body || {};
  if (!motivo || !String(motivo).trim()) {
    return res.status(400).json({ error: 'O motivo da exoneração é obrigatório' });
  }
  if (!foto || !String(foto).trim()) {
    return res.status(400).json({ error: 'A foto da exoneração é obrigatória' });
  }
  try {
    const user = await store.updateUserProfile(id, {
      cadastro_status: 'exonerado',
      exoneracao_motivo: String(motivo).trim(),
      exoneracao_foto: String(foto).trim(),
      exoneracao_data: new Date().toISOString(),
    });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

    if (req.sessionStore && typeof req.sessionStore.all === 'function') {
      req.sessionStore.all((err, sessions) => {
        if (!err && sessions) {
          Object.keys(sessions).forEach((sid) => {
            const sess = sessions[sid];
            if (sess?.passport?.user === id) {
              req.sessionStore.destroy(sid, () => {});
            }
          });
        }
      });
    }

    await store.addLog(req.user.id, adminNome(req), 'militar_exonerado', { user_id: id, nome: user.nome, matricula: user.matricula, motivo: String(motivo).trim().slice(0, 200) });
    res.json({ user, message: 'Usuário exonerado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao exonerar usuário' });
  }
});

export default router;
