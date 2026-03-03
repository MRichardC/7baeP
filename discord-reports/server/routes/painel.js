import { Router } from 'express';
import * as store from '../store.js';
import { requireAuth, requireVerPainelMilitares } from '../middleware.js';

const router = Router();

router.use(requireAuth);

/** Apostilas de instrução: listar (apenas as que o usuário pode ler). */
router.get('/apostilas', async (req, res) => {
  try {
    const all = await store.getApostilas();
    const filtered = [];
    for (const a of all) {
      const can = await store.userCanLerApostila(req.user.id, a.id);
      if (can) filtered.push(a);
    }
    res.json({ apostilas: filtered });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar apostilas' });
  }
});

/** Uma apostila (se puder ler). */
router.get('/apostilas/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getApostila(id);
    if (!a) return res.status(404).json({ error: 'Apostila não encontrada' });
    const can = await store.userCanLerApostila(req.user.id, id);
    if (!can) return res.status(403).json({ error: 'Sem permissão para ler esta apostila' });
    res.json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar apostila' });
  }
});

/** Criar apostila (apenas Diretor de Instrução). */
router.post('/apostilas', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode adicionar apostilas' });
    const { titulo, conteudo } = req.body || {};
    const a = await store.addApostila({ titulo, conteudo }, req.user.id);
    res.status(201).json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar apostila' });
  }
});

/** Atualizar apostila (apenas Diretor de Instrução). */
router.put('/apostilas/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode editar apostilas' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getApostila(id);
    if (!a) return res.status(404).json({ error: 'Apostila não encontrada' });
    const { titulo, conteudo } = req.body || {};
    const updated = await store.updateApostila(id, { titulo, conteudo });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar apostila' });
  }
});

/** Excluir apostila (apenas Diretor de Instrução). */
router.delete('/apostilas/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode excluir apostilas' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getApostila(id);
    if (!a) return res.status(404).json({ error: 'Apostila não encontrada' });
    await store.deleteApostila(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir apostila' });
  }
});

/** Listar patentes que podem ler uma apostila (Instrutor ou Diretor). */
router.get('/apostilas/:id/permissoes', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getApostila(id);
    if (!a) return res.status(404).json({ error: 'Apostila não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor de Instrução pode ver/alterar permissões' });
    const patenteIds = await store.getApostilaPermissoes(id);
    res.json({ patente_ids: patenteIds });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar permissões' });
  }
});

/** Definir patentes que podem ler uma apostila (Instrutor ou Diretor). */
router.put('/apostilas/:id/permissoes', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getApostila(id);
    if (!a) return res.status(404).json({ error: 'Apostila não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor de Instrução pode alterar permissões' });
    const { patente_ids } = req.body || {};
    await store.setApostilaPermissoes(id, Array.isArray(patente_ids) ? patente_ids : []);
    const patenteIds = await store.getApostilaPermissoes(id);
    res.json({ patente_ids: patenteIds });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar permissões' });
  }
});

/** Regulamentos: documentos que o comando posta. Todos autenticados podem ler; Diretor de Instrução pode criar/editar/excluir. */
router.get('/regulamentos', async (req, res) => {
  try {
    const list = await store.getRegulamentos();
    res.json({ regulamentos: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar regulamentos' });
  }
});

router.get('/regulamentos/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getRegulamento(id);
    if (!a) return res.status(404).json({ error: 'Documento não encontrado' });
    res.json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar documento' });
  }
});

router.post('/regulamentos', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas o comando pode publicar documentos no regulamento' });
    const { titulo, conteudo } = req.body || {};
    const a = await store.addRegulamento({ titulo, conteudo }, req.user.id);
    res.status(201).json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao publicar documento' });
  }
});

router.put('/regulamentos/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas o comando pode editar documentos do regulamento' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getRegulamento(id);
    if (!a) return res.status(404).json({ error: 'Documento não encontrado' });
    const { titulo, conteudo } = req.body || {};
    const updated = await store.updateRegulamento(id, { titulo, conteudo });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar documento' });
  }
});

router.delete('/regulamentos/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas o comando pode excluir documentos do regulamento' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getRegulamento(id);
    if (!a) return res.status(404).json({ error: 'Documento não encontrado' });
    await store.deleteRegulamento(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir documento' });
  }
});

/** Fichas de avaliação: listar (apenas as que o usuário pode ler). ?status=1 inclui para cada ficha: pode_responder, inscrito, minha_resposta. */
router.get('/fichas', async (req, res) => {
  try {
    const all = await store.getFichas();
    const filtered = [];
    const comStatus = req.query.status === '1';
    for (const a of all) {
      const can = await store.userCanLerFicha(req.user.id, a.id);
      if (can) {
        const f = { ...a };
        if (comStatus) {
          f.pode_responder = await store.userCanResponderFicha(req.user.id, a.id);
          f.inscrito = !!(await store.getUserInscricaoFicha(req.user.id, a.id));
          const minhaResposta = await store.getFichaRespostaByUser(a.id, req.user.id);
          f.minha_resposta = minhaResposta ? { id: minhaResposta.id, status: minhaResposta.status } : null;
        }
        filtered.push(f);
      }
    }
    res.json({ fichas: filtered });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar fichas' });
  }
});

router.get('/fichas/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const can = await store.userCanLerFicha(req.user.id, id);
    if (!can) return res.status(403).json({ error: 'Sem permissão para ler esta ficha' });
    res.json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar ficha' });
  }
});

router.post('/fichas', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode adicionar fichas' });
    const { titulo, conteudo, perguntas, tags } = req.body || {};
    const a = await store.addFicha({ titulo, conteudo, perguntas, tags }, req.user.id);
    res.status(201).json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar ficha' });
  }
});

router.put('/fichas/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode editar fichas' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const { titulo, conteudo, perguntas, tags } = req.body || {};
    const updated = await store.updateFicha(id, { titulo, conteudo, perguntas, tags });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar ficha' });
  }
});

router.delete('/fichas/:id', async (req, res) => {
  try {
    const can = await store.userCanDiretorInstrucao(req.user.id);
    if (!can) return res.status(403).json({ error: 'Apenas Diretor de Instrução pode excluir fichas' });
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    await store.deleteFicha(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir ficha' });
  }
});

router.get('/fichas/:id/permissoes', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor de Instrução pode ver/alterar permissões' });
    const perms = await store.getFichaPermissoes(id);
    res.json({ permissoes: perms });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar permissões' });
  }
});

router.put('/fichas/:id/permissoes', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor de Instrução pode alterar permissões' });
    const { permissoes } = req.body || {};
    const list = Array.isArray(permissoes) ? permissoes : [];
    await store.setFichaPermissoes(id, list.map((p) => ({ patente_id: p.patente_id, pode_responder: p.pode_responder === true })));
    const updated = await store.getFichaPermissoes(id);
    res.json({ permissoes: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar permissões' });
  }
});

/** Militar se inscreve na ficha (precisa ter permissão "pode responder"). */
router.post('/fichas/:id/inscrever', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const can = await store.userCanResponderFicha(req.user.id, id);
    if (!can) return res.status(403).json({ error: 'Você não tem permissão para responder esta ficha' });
    const ins = await store.addFichaInscricao(id, req.user.id);
    res.status(201).json(ins);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao se inscrever' });
  }
});

/** Ver minha inscrição nesta ficha. */
router.get('/fichas/:id/inscricao', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const ins = await store.getUserInscricaoFicha(req.user.id, id);
    if (!ins) return res.status(404).json({ error: 'Não inscrito' });
    res.json(ins);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar inscrição' });
  }
});

/** Militar envia ou atualiza resposta (precisa estar inscrito). Body: { conteudo } (legado) ou { respostas: [ { pergunta_id, conteudo } ] }. */
router.post('/fichas/:id/respostas', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const can = await store.userCanResponderFicha(req.user.id, id);
    if (!can) return res.status(403).json({ error: 'Você não tem permissão para responder esta ficha' });
    const ins = await store.getUserInscricaoFicha(req.user.id, id);
    if (!ins) return res.status(403).json({ error: 'Inscreva-se primeiro na ficha para poder preencher' });
    const { conteudo, respostas } = req.body || {};
    const resposta = await store.addOrUpdateFichaResposta(id, req.user.id, conteudo, respostas);
    res.json(resposta);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar resposta' });
  }
});

/** Minha resposta nesta ficha. */
router.get('/fichas/:id/minha-resposta', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const can = await store.userCanLerFicha(req.user.id, id);
    if (!can) return res.status(403).json({ error: 'Sem permissão' });
    const r = await store.getFichaRespostaByUser(id, req.user.id);
    if (!r) return res.status(404).json({ error: 'Nenhuma resposta enviada' });
    res.json(r);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar resposta' });
  }
});

/** Listar respostas da ficha (instrutor ou diretor). */
router.get('/fichas/:id/respostas', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor pode ver as respostas' });
    const list = await store.getFichaRespostas(id);
    const users = await Promise.all(list.map((r) => store.getUserById(r.user_id)));
    const respostas = list.map((r) => ({
      ...r,
      user: users.find((u) => u && u.id === r.user_id) || { id: r.user_id, username: '?', global_name: '?' },
    }));
    res.json({ respostas });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar respostas' });
  }
});

/** Instrutor/Diretor avalia resposta (aprovado ou reprovado). */
router.put('/fichas/:id/respostas/:respostaId', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const respostaId = parseInt(req.params.respostaId, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor pode avaliar' });
    const r = await store.getFichaRespostaById(respostaId);
    if (!r || r.ficha_id !== id) return res.status(404).json({ error: 'Resposta não encontrada' });
    const { status } = req.body || {};
    if (status !== 'aprovado' && status !== 'reprovado') {
      return res.status(400).json({ error: 'Status deve ser aprovado ou reprovado' });
    }
    const updated = await store.updateFichaRespostaAvaliacao(respostaId, status, req.user.id);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao avaliar' });
  }
});

/** Instrutor/Diretor marca por pergunta: acertou, errou ou meio acerto. */
router.put('/fichas/:id/respostas/:respostaId/avaliacao-perguntas', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const respostaId = parseInt(req.params.respostaId, 10);
    const a = await store.getFicha(id);
    if (!a) return res.status(404).json({ error: 'Ficha não encontrada' });
    const canInstrutor = await store.userCanInstrutor(req.user.id);
    const canDiretor = await store.userCanDiretorInstrucao(req.user.id);
    if (!canInstrutor && !canDiretor) return res.status(403).json({ error: 'Apenas Instrutor ou Diretor pode avaliar' });
    const r = await store.getFichaRespostaById(respostaId);
    if (!r || r.ficha_id !== id) return res.status(404).json({ error: 'Resposta não encontrada' });
    const { avaliacoes } = req.body || {};
    const list = Array.isArray(avaliacoes) ? avaliacoes : [];
    const updated = await store.updateFichaRespostaAvaliacaoPerguntas(respostaId, list);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar avaliação por pergunta' });
  }
});

router.use(requireVerPainelMilitares);

/** Rank semanal: top 3 prisoes, top 3 tempo, top 3 apreensões (últimos 7 dias). */
router.get('/rank-semanal', async (req, res) => {
  try {
    const rank = await store.getRankSemanal();
    res.json(rank);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar rank semanal' });
  }
});

/** Lista militares aprovados para exibir no painel da página inicial (quem tem ver_painel_militares). */
router.get('/approved-users', async (req, res) => {
  try {
    const users = await store.getApprovedUsersWithActivity();
    const safe = users.map(
      ({ id, discord_id, username, avatar, nome, matricula, unidade, posto_grad, created_at, updated_at, is_online, last_activity, cursos_tags }) => ({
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
      })
    );
    res.json({ users: safe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar militares' });
  }
});

/** Atualizar cursos/tags do militar (quem tem ver_painel_militares). */
router.patch('/users/:id/cursos-tags', requireVerPainelMilitares, async (req, res) => {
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

export default router;
