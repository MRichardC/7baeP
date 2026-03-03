import { Router } from 'express';
import passport from 'passport';
import * as store from '../store.js';

const router = Router();

router.get(
  '/discord',
  passport.authenticate('discord')
);

router.get(
  '/discord/callback',
  passport.authenticate('discord', { failureRedirect: '/?login=failed' }),
  (req, res) => {
    res.redirect('/?connected=1');
  }
);

router.get('/logout', async (req, res) => {
  if (req.user?.id) await store.endOpenSessionForUser(req.user.id);
  req.logout((err) => {
    if (err) return res.status(500).json({ error: 'Erro ao sair' });
    res.redirect('/');
  });
});

router.post('/activity/start', async (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  try {
    await store.addActivitySession(req.user.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar atividade' });
  }
});

const DEFAULT_ACOES_PATENTE_ME = {
  gerenciamento: false,
  aceitar_candidato: false,
  promocao: false,
  rebaixamento: false,
  advertencia: false,
  exoneracao: false,
  enviar_aviso: false,
  ver_painel_militares: false,
  preencher_bo_apreensoes: false,
  ver_menu_penal: false,
  ver_menu_registros: false,
  diretor_instrucao: false,
  instrutor: false,
};

function normalizarNomePatente(s) {
  return (s || '')
    .replace(/\s+/g, ' ')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .trim()
    .toLowerCase();
}

router.get('/me', async (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.json({ user: null });
  }
  const freshUser = await store.getUserById(req.user.id);
  const user = freshUser || req.user;
  const isAdmin = await store.isAdmin(user.id);
  let acoes_autorizadas = null;
  const postoGrad = (user.posto_grad || '').trim();
  if (postoGrad) {
    const patentes = await store.getPatentes();
    const userCargo = normalizarNomePatente(postoGrad);
    const userPatente = patentes.find((p) => normalizarNomePatente(p.nome) === userCargo);
    if (isAdmin) {
      const cargoMaisAlto = patentes[0];
      const nomeCargoMaisAlto = normalizarNomePatente(cargoMaisAlto?.nome);
      if (nomeCargoMaisAlto && userCargo === nomeCargoMaisAlto) {
        acoes_autorizadas = null; /* admin com cargo mais alto = acesso total */
      } else {
        acoes_autorizadas = userPatente ? userPatente.acoes_autorizadas : {};
      }
    } else {
      /* militar: usar ações da patente para mostrar/ocultar Gerenciador etc. */
      acoes_autorizadas = userPatente ? userPatente.acoes_autorizadas : {};
    }
  } else {
    acoes_autorizadas = {};
  }
  const acoesParaEnviar =
    acoes_autorizadas === null
      ? null
      : { ...DEFAULT_ACOES_PATENTE_ME, ...(acoes_autorizadas || {}) };
  const userData = {
    id: user.id,
    discord_id: user.discord_id,
    username: user.username,
    global_name: user.global_name || user.username,
    discriminator: user.discriminator || '0',
    avatar: user.avatar,
    nome: user.nome || null,
    posto_grad: user.posto_grad || null,
    matricula: user.matricula || null,
    unidade: user.unidade || null,
    cadastro_status: user.cadastro_status || null,
    is_admin: isAdmin,
    acoes_autorizadas: acoesParaEnviar,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
  if (user.cadastro_status === 'exonerado') {
    userData.exoneracao_motivo = user.exoneracao_motivo || null;
    userData.exoneracao_foto = user.exoneracao_foto || null;
    userData.exoneracao_data = user.exoneracao_data || null;
  }
  res.json({ user: userData });
});

router.post('/profile', (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  const { nome, matricula, unidade, posto_grad } = req.body || {};
  if (!nome || !matricula || !unidade) {
    return res.status(400).json({
      error: 'Preencha todos os campos: Nome, Matrícula e Unidade',
    });
  }
  store
    .updateUserProfile(req.user.id, {
      nome: String(nome).trim(),
      matricula: String(matricula).trim(),
      unidade: String(unidade).trim(),
      posto_grad: posto_grad ? String(posto_grad).trim() : undefined,
    })
    .then((user) => {
      if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
      res.json({ user });
    })
    .catch((err) => {
      res.status(500).json({ error: err.message || 'Erro ao salvar perfil' });
    });
});

router.post('/cadastro', (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  const { nome, matricula, unidade } = req.body || {};
  if (!nome || !matricula || !unidade) {
    return res.status(400).json({
      error: 'Preencha todos os campos: Nome, Matrícula e Unidade',
    });
  }
  store
    .updateUserProfile(req.user.id, {
      nome: String(nome).trim(),
      matricula: String(matricula).trim(),
      unidade: String(unidade).trim(),
      cadastro_status: 'pendente',
    })
    .then((user) => {
      if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
      res.json({ user });
    })
    .catch((err) => {
      res.status(500).json({ error: err.message || 'Erro ao enviar cadastro' });
    });
});

export default router;
