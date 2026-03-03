import { getDb } from './db.js';

function nextId(arr) {
  const max = arr.length ? Math.max(...arr.map((x) => x.id || 0)) : 0;
  return max + 1;
}

function now() {
  return new Date().toISOString();
}

export async function getUserByDiscordId(discordId) {
  const db = await getDb();
  return db.data.users.find((u) => u.discord_id === discordId);
}

export async function createOrUpdateUser(discordId, data) {
  const db = await getDb();
  const idx = db.data.users.findIndex((u) => u.discord_id === discordId);
  if (idx >= 0) {
    db.data.users[idx] = {
      ...db.data.users[idx],
      ...data,
      updated_at: now(),
    };
    await db.write();
    return db.data.users[idx];
  }
  const user = {
    id: nextId(db.data.users),
    discord_id: discordId,
    username: data.username,
    global_name: data.global_name || data.username,
    discriminator: data.discriminator || '0',
    avatar: data.avatar || null,
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    created_at: now(),
    updated_at: now(),
  };
  db.data.users.push(user);
  await db.write();
  return user;
}

export async function getUserById(id) {
  const db = await getDb();
  return db.data.users.find((u) => u.id === id);
}

export async function updateUserProfile(userId, data) {
  const db = await getDb();
  const idx = db.data.users.findIndex((u) => u.id === userId);
  if (idx < 0) return null;
  const u = db.data.users[idx];
  db.data.users[idx] = {
    ...u,
    nome: data.nome ?? u.nome,
    posto_grad: data.posto_grad ?? u.posto_grad,
    matricula: data.matricula ?? u.matricula,
    unidade: data.unidade ?? u.unidade,
    cadastro_status: data.cadastro_status ?? u.cadastro_status,
    status: data.status ?? u.status,
    exoneracao_motivo: data.exoneracao_motivo !== undefined ? data.exoneracao_motivo : u.exoneracao_motivo,
    exoneracao_foto: data.exoneracao_foto !== undefined ? data.exoneracao_foto : u.exoneracao_foto,
    exoneracao_data: data.exoneracao_data !== undefined ? data.exoneracao_data : u.exoneracao_data,
    cursos_tags: data.cursos_tags !== undefined ? (Array.isArray(data.cursos_tags) ? data.cursos_tags : []) : u.cursos_tags,
    updated_at: now(),
  };
  await db.write();
  return db.data.users[idx];
}

export async function getPendingUsers() {
  const db = await getDb();
  return db.data.users.filter(
    (u) =>
      (u.cadastro_status === 'pendente' || u.cadastro_status === 'pending') &&
      u.nome &&
      u.matricula &&
      u.unidade
  );
}

export async function getApprovedUsers() {
  const db = await getDb();
  return db.data.users.filter(
    (u) =>
      (u.cadastro_status === 'aprovado') &&
      u.nome &&
      u.matricula &&
      u.unidade
  );
}

export async function getApprovedUsersWithActivity() {
  const users = await getApprovedUsers();
  const db = await getDb();
  const sessions = db.data.activity_sessions || [];
  const fichaRespostas = db.data.ficha_respostas || [];
  return users.map((u) => {
    const userSessions = sessions.filter((s) => s.user_id === u.id);
    const open = userSessions.find((s) => s.ended_at == null);
    let lastActivity = null;
    for (const s of userSessions) {
      const end = s.ended_at ? new Date(s.ended_at) : new Date();
      if (!lastActivity || end > lastActivity) lastActivity = end;
      const start = new Date(s.started_at);
      if (!lastActivity || start > lastActivity) lastActivity = start;
    }
    const userTags = Array.isArray(u.cursos_tags) ? u.cursos_tags : [];
    let tagsFromFichas = [];
    try {
      const fichas = db.data.fichas || [];
      tagsFromFichas = fichaRespostas
        .filter((r) => r.user_id === u.id && r.status === 'aprovado')
        .map((r) => fichas.find((f) => f && f.id === r.ficha_id))
        .filter(Boolean)
        .flatMap((f) => (f && Array.isArray(f.tags) ? f.tags : []));
    } catch (_) {}
    const allTags = [...new Set([...userTags, ...tagsFromFichas])].filter(Boolean);
    return {
      ...u,
      is_online: !!open,
      last_activity: lastActivity ? lastActivity.toISOString() : null,
      cursos_tags: allTags,
    };
  });
}

export async function approveUser(userId) {
  const db = await getDb();
  const idx = db.data.users.findIndex((u) => u.id === userId);
  if (idx < 0) return null;
  const u = db.data.users[idx];
  const wasExonerado = u.cadastro_status === 'exonerado';

  let update = { cadastro_status: 'aprovado', updated_at: now() };
  if (wasExonerado) {
    const patentes = db.data.patentes || [];
    const lowest = patentes.length
      ? patentes.reduce((a, b) => ((a.ordem ?? a.id) >= (b.ordem ?? b.id) ? a : b))
      : null;
    if (lowest) update.posto_grad = lowest.nome;
  }

  db.data.users[idx] = { ...u, ...update };
  await db.write();
  return db.data.users[idx];
}

export async function getGroupsForUser(userId) {
  const db = await getDb();
  const nowStr = now();
  return db.data.permissions
    .filter(
      (p) =>
        p.user_id === userId &&
        db.data.groups.some((g) => g.id === p.group_id && g.is_active) &&
        (!p.expires_at || p.expires_at > nowStr)
    )
    .map((p) => {
      const g = db.data.groups.find((x) => x.id === p.group_id);
      return g ? { ...g, source: p.source, expires_at: p.expires_at } : null;
    })
    .filter(Boolean);
}

export async function getPaidGroups() {
  const db = await getDb();
  return db.data.groups.filter((g) => g.is_active && g.access_type === 'paid');
}

export async function getAllGroups() {
  const db = await getDb();
  return db.data.groups.filter((g) => g.is_active);
}

export async function hasPermission(userId, groupId) {
  const db = await getDb();
  const nowStr = now();
  return db.data.permissions.some(
    (p) =>
      p.user_id === userId &&
      p.group_id === groupId &&
      (!p.expires_at || p.expires_at > nowStr)
  );
}

export async function addGroup(data) {
  const db = await getDb();
  const exists = db.data.groups.some(
    (g) => g.discord_guild_id === data.discord_guild_id && g.discord_channel_id === data.discord_channel_id
  );
  if (exists) throw new Error('DUPLICATE');
  const group = {
    id: nextId(db.data.groups),
    discord_guild_id: data.discord_guild_id,
    discord_channel_id: data.discord_channel_id,
    guild_name: data.guild_name,
    channel_name: data.channel_name,
    access_type: data.access_type || 'admin_approved',
    price: data.price || 0,
    is_active: 1,
    created_at: now(),
  };
  db.data.groups.push(group);
  await db.write();
  return group;
}

export async function addPermission(userId, groupId, source = 'admin_approved', expiresAt = null) {
  const db = await getDb();
  const idx = db.data.permissions.findIndex((p) => p.user_id === userId && p.group_id === groupId);
  const perm = {
    id: nextId(db.data.permissions),
    user_id: userId,
    group_id: groupId,
    source,
    expires_at: expiresAt,
    created_at: now(),
  };
  if (idx >= 0) {
    db.data.permissions[idx] = { ...perm, id: db.data.permissions[idx].id };
  } else {
    db.data.permissions.push(perm);
  }
  await db.write();
  return perm;
}

export async function isAdmin(userId) {
  const db = await getDb();
  return db.data.admins.some((a) => a.user_id === userId);
}

function normalizarNomePatente(s) {
  return (s || '')
    .replace(/\s+/g, ' ')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .trim()
    .toLowerCase();
}

/** Retorna true se o usuário é admin ou tem patente com gerenciamento permitido. */
export async function userHasGerenciamento(userId) {
  if (await isAdmin(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = normalizarNomePatente(postoGrad);
  const patente = patentes.find((p) => normalizarNomePatente(p.nome) === userCargo);
  return Boolean(patente?.acoes_autorizadas?.gerenciamento);
}

export async function userCanEnviarAviso(userId) {
  if (await isAdmin(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = normalizarNomePatente(postoGrad);
  const patente = patentes.find((p) => normalizarNomePatente(p.nome) === userCargo);
  return Boolean(patente?.acoes_autorizadas?.enviar_aviso);
}

export async function userCanVerPainelMilitares(userId) {
  if (await isAdmin(userId)) return true;
  if (await userHasGerenciamento(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = normalizarNomePatente(postoGrad);
  const patente = patentes.find((p) => normalizarNomePatente(p.nome) === userCargo);
  return Boolean(patente?.acoes_autorizadas?.ver_painel_militares);
}

export async function userCanPreencherBoApreensoes(userId) {
  if (await isAdmin(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = normalizarNomePatente(postoGrad);
  const patente = patentes.find((p) => normalizarNomePatente(p.nome) === userCargo);
  return Boolean(patente?.acoes_autorizadas?.preencher_bo_apreensoes);
}

export async function addAdmin(userId) {
  const db = await getDb();
  if (db.data.admins.some((a) => a.user_id === userId)) return;
  db.data.admins.push({
    id: nextId(db.data.admins),
    user_id: userId,
    created_at: now(),
  });
  await db.write();
}

export async function getGroupById(id) {
  const db = await getDb();
  return db.data.groups.find((g) => g.id === id);
}

export async function addReport(userId, groupId, content) {
  const db = await getDb();
  db.data.reports.push({
    id: nextId(db.data.reports),
    user_id: userId,
    group_id: groupId,
    content,
    created_at: now(),
  });
  await db.write();
}

export async function getReportsByUser(userId) {
  const db = await getDb();
  const reports = (db.data.reports || []).filter((r) => r.user_id === userId);
  const groups = db.data.groups || [];
  return reports
    .map((r) => {
      const group = groups.find((g) => g.id === r.group_id);
      return {
        id: r.id,
        content: r.content,
        created_at: r.created_at,
        group_name: group ? (group.channel_name || group.guild_name || '—') : '—',
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getNextNumeroBo(list) {
  const year = new Date().getFullYear();
  const sameYear = list.filter((r) => {
    const y = new Date(r.created_at || 0).getFullYear();
    return y === year;
  });
  const num = sameYear.length + 1;
  const pad = String(num).padStart(3, '0');
  return `N:${pad}/${year}`;
}

export async function addRegistroBo(userId, content, foto = null) {
  const db = await getDb();
  if (!db.data.registros_bo) db.data.registros_bo = [];
  const list = db.data.registros_bo;
  const numero = getNextNumeroBo(list);
  const contentComNumero = `${numero}\n\n${content}`;
  const item = { id: nextId(list), user_id: userId, content: contentComNumero, foto: foto || null, created_at: now() };
  list.push(item);
  await db.write();
  return item;
}

export async function deleteRegistroBo(id) {
  const db = await getDb();
  if (!db.data.registros_bo) return null;
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  if (isNaN(numId)) return null;
  const idx = db.data.registros_bo.findIndex((r) => r.id === numId);
  if (idx < 0) return null;
  const [removed] = db.data.registros_bo.splice(idx, 1);
  await db.write();
  return removed;
}

export async function getRegistrosBo() {
  const db = await getDb();
  const list = db.data.registros_bo || [];
  const users = db.data.users || [];
  return list
    .map((r) => {
      const user = users.find((u) => u.id === r.user_id);
      return {
        id: r.id,
        content: r.content,
        foto: r.foto || null,
        created_at: r.created_at,
        author_nome: user?.nome || user?.username || '—',
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addRegistroApreensao(userId, content, foto = null) {
  const db = await getDb();
  if (!db.data.registros_apreensao) db.data.registros_apreensao = [];
  const list = db.data.registros_apreensao;
  const item = { id: nextId(list), user_id: userId, content, foto: foto || null, created_at: now() };
  list.push(item);
  await db.write();
  return item;
}

export async function deleteRegistroApreensao(id) {
  const db = await getDb();
  if (!db.data.registros_apreensao) return null;
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  if (isNaN(numId)) return null;
  const idx = db.data.registros_apreensao.findIndex((r) => r.id === numId);
  if (idx < 0) return null;
  const [removed] = db.data.registros_apreensao.splice(idx, 1);
  await db.write();
  return removed;
}

export async function getRankSemanal() {
  const db = await getDb();
  const users = db.data.users || [];
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoff = sevenDaysAgo.toISOString();

  const getNome = (userId) => {
    const u = users.find((x) => x.id === userId);
    return u?.nome || u?.username || '—';
  };

  const registrosBo = db.data.registros_bo || [];
  const registrosApreensao = db.data.registros_apreensao || [];
  const sessions = db.data.activity_sessions || [];

  const prisoesPorUser = {};
  registrosBo.forEach((r) => {
    if (r.created_at && r.created_at >= cutoff) {
      prisoesPorUser[r.user_id] = (prisoesPorUser[r.user_id] || 0) + 1;
    }
  });

  const apreensoesPorUser = {};
  registrosApreensao.forEach((r) => {
    if (r.created_at && r.created_at >= cutoff) {
      apreensoesPorUser[r.user_id] = (apreensoesPorUser[r.user_id] || 0) + 1;
    }
  });

  const tempoPorUser = {};
  sessions.forEach((s) => {
    const start = new Date(s.started_at);
    if (s.started_at >= cutoff) {
      const end = s.ended_at ? new Date(s.ended_at) : new Date();
      const ms = end.getTime() - start.getTime();
      tempoPorUser[s.user_id] = (tempoPorUser[s.user_id] || 0) + ms;
    }
  });

  const topPrisoes = Object.entries(prisoesPorUser)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([userId, count]) => ({ user_id: parseInt(userId, 10), nome: getNome(parseInt(userId, 10)), count }));

  const topTempo = Object.entries(tempoPorUser)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([userId, ms]) => {
      const totalSeconds = Math.floor(ms / 1000);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const pad = (n) => String(n).padStart(2, '0');
      return { user_id: parseInt(userId, 10), nome: getNome(parseInt(userId, 10)), tempo_formatado: h > 0 ? `${h}h ${pad(m)}min` : `${m}min` };
    });

  const topApreensoes = Object.entries(apreensoesPorUser)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([userId, count]) => ({ user_id: parseInt(userId, 10), nome: getNome(parseInt(userId, 10)), count }));

  return { top_prisoes: topPrisoes, top_tempo: topTempo, top_apreensoes: topApreensoes };
}

export async function getRegistrosApreensao() {
  const db = await getDb();
  const list = db.data.registros_apreensao || [];
  const users = db.data.users || [];
  return list
    .map((r) => {
      const user = users.find((u) => u.id === r.user_id);
      return {
        id: r.id,
        content: r.content,
        foto: r.foto || null,
        created_at: r.created_at,
        author_nome: user?.nome || user?.username || '—',
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addRegistroApreensaoVeicular(userId, content) {
  const db = await getDb();
  if (!db.data.registros_apreensao_veicular) db.data.registros_apreensao_veicular = [];
  const list = db.data.registros_apreensao_veicular;
  const item = { id: nextId(list), user_id: userId, content, created_at: now() };
  list.push(item);
  await db.write();
  return item;
}

export async function getRegistrosApreensaoVeicular() {
  const db = await getDb();
  const list = db.data.registros_apreensao_veicular || [];
  const users = db.data.users || [];
  return list
    .map((r) => {
      const user = users.find((u) => u.id === r.user_id);
      return {
        id: r.id,
        content: r.content,
        created_at: r.created_at,
        author_nome: user?.nome || user?.username || '—',
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function getAvisos(currentUserId = null) {
  const db = await getDb();
  const avisos = db.data.avisos || [];
  const users = db.data.users || [];
  const comments = db.data.aviso_comments || [];
  const reactions = db.data.aviso_reactions || [];
  return avisos
    .map((a) => {
      const user = users.find((u) => u.id === a.user_id);
      const commentCount = comments.filter((c) => c.aviso_id === a.id).length;
      const reactionCount = reactions.filter((r) => r.aviso_id === a.id).length;
      const userReacted = currentUserId && reactions.some((r) => r.aviso_id === a.id && r.user_id === currentUserId);
      return {
        id: a.id,
        user_id: a.user_id,
        content: a.content,
        created_at: a.created_at,
        author_nome: user?.nome || user?.username || '—',
        author_posto_grad: user?.posto_grad || '—',
        author_avatar: user?.avatar || null,
        comment_count: commentCount,
        reaction_count: reactionCount,
        user_reacted: !!userReacted,
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addAviso(userId, content) {
  const db = await getDb();
  if (!db.data.avisos) db.data.avisos = [];
  const list = db.data.avisos;
  const aviso = {
    id: nextId(list),
    user_id: userId,
    content: (content || '').trim(),
    created_at: now(),
  };
  list.push(aviso);
  await db.write();
  return aviso;
}

export async function getAvisoComments(avisoId) {
  const db = await getDb();
  const comments = (db.data.aviso_comments || []).filter((c) => c.aviso_id === avisoId);
  const users = db.data.users || [];
  return comments
    .map((c) => {
      const user = users.find((u) => u.id === c.user_id);
      return {
        id: c.id,
        content: c.content,
        created_at: c.created_at,
        author_nome: user?.nome || user?.username || '—',
        author_posto_grad: user?.posto_grad || '—',
        author_avatar: user?.avatar || null,
      };
    })
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

export async function addAvisoComment(avisoId, userId, content) {
  const db = await getDb();
  if (!db.data.aviso_comments) db.data.aviso_comments = [];
  const list = db.data.aviso_comments;
  const comment = {
    id: nextId(list),
    aviso_id: avisoId,
    user_id: userId,
    content: (content || '').trim(),
    created_at: now(),
  };
  list.push(comment);
  await db.write();
  return comment;
}

export async function toggleAvisoReaction(avisoId, userId) {
  const db = await getDb();
  if (!db.data.aviso_reactions) db.data.aviso_reactions = [];
  const list = db.data.aviso_reactions;
  const idx = list.findIndex((r) => r.aviso_id === avisoId && r.user_id === userId);
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push({ aviso_id: avisoId, user_id: userId });
  }
  await db.write();
  return { reacted: idx < 0 };
}

export async function deleteAviso(avisoId, userId) {
  const db = await getDb();
  const list = db.data.avisos || [];
  const aviso = list.find((a) => a.id === avisoId);
  if (!aviso) return null;
  const admin = await isAdmin(userId);
  if (aviso.user_id !== userId && !admin) return false;
  const idx = list.findIndex((a) => a.id === avisoId);
  if (idx < 0) return null;
  list.splice(idx, 1);
  if (db.data.aviso_comments) {
    db.data.aviso_comments = db.data.aviso_comments.filter((c) => c.aviso_id !== avisoId);
  }
  if (db.data.aviso_reactions) {
    db.data.aviso_reactions = db.data.aviso_reactions.filter((r) => r.aviso_id !== avisoId);
  }
  await db.write();
  return aviso;
}

/** Estatísticas por dia (últimos 7 dias): Apreensões, Multas aplicadas, Boletins registrados */
export async function getStatsByDay(days = 7) {
  const db = await getDb();
  const reports = db.data.reports || [];
  const punicoes = db.data.punicoes_aplicadas || [];
  const result = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const dayStr = d.toISOString().slice(0, 10);
    const apreensoes = reports.filter((r) => {
      const t = new Date(r.created_at).getTime();
      return t >= d.getTime() && t < next.getTime();
    }).length;
    const multas = punicoes.filter((p) => {
      const t = new Date(p.data || p.created_at).getTime();
      return t >= d.getTime() && t < next.getTime();
    }).length;
    const boletins = reports.filter((r) => {
      const t = new Date(r.created_at).getTime();
      return t >= d.getTime() && t < next.getTime();
    }).length;
    result.push({
      date: dayStr,
      label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
      apreensoes,
      multas_aplicadas: multas,
      boletins_registrados: boletins,
    });
  }
  return result;
}

export async function getAllUsers() {
  const db = await getDb();
  return db.data.users.map(
    ({ id, discord_id, username, avatar, nome, matricula, unidade, cadastro_status, created_at }) => ({
      id,
      discord_id,
      username,
      avatar,
      nome,
      matricula,
      unidade,
      cadastro_status,
      created_at,
    })
  );
}

const DEFAULT_ACOES_PATENTE = {
  promocao: false,
  rebaixamento: false,
  advertencia: false,
  exoneracao: false,
  aceitar_candidato: false,
  gerenciamento: false,
  enviar_aviso: false,
  ver_painel_militares: false,
  preencher_bo_apreensoes: false,
  ver_menu_penal: false,
  ver_menu_registros: false,
  diretor_instrucao: false,
  instrutor: false,
};

export async function getPatentes() {
  const db = await getDb();
  const list = db.data.patentes || [];
  const sorted = [...list].sort((a, b) => (a.ordem ?? a.id) - (b.ordem ?? b.id));
  return sorted.map((p) => ({
    ...p,
    acoes_autorizadas: { ...DEFAULT_ACOES_PATENTE, ...(p.acoes_autorizadas || {}) },
  }));
}

export async function addPatente(nome) {
  const db = await getDb();
  if (!db.data.patentes) db.data.patentes = [];
  const list = db.data.patentes;
  const maxOrdem = list.length ? Math.max(...list.map((p) => p.ordem ?? p.id), 0) : 0;
  const patente = {
    id: nextId(list),
    nome: String(nome).trim(),
    ordem: maxOrdem + 1,
    created_at: now(),
    acoes_autorizadas: {},
  };
  list.push(patente);
  await db.write();
  return { ...patente, acoes_autorizadas: { ...DEFAULT_ACOES_PATENTE } };
}

export async function updatePatente(id, nome) {
  const db = await getDb();
  const p = (db.data.patentes || []).find((x) => x.id === id);
  if (!p) return null;
  p.nome = String(nome).trim();
  await db.write();
  return p;
}

const ACOES_KEYS = ['gerenciamento', 'aceitar_candidato', 'promocao', 'rebaixamento', 'advertencia', 'exoneracao', 'enviar_aviso', 'ver_painel_militares', 'preencher_bo_apreensoes', 'ver_menu_penal', 'ver_menu_registros', 'diretor_instrucao', 'instrutor'];

export async function updatePatenteAcoes(id, acoes) {
  const db = await getDb();
  const p = (db.data.patentes || []).find((x) => x.id === id);
  if (!p) return null;
  p.acoes_autorizadas = {};
  const input = acoes && typeof acoes === 'object' ? acoes : {};
  ACOES_KEYS.forEach((k) => {
    p.acoes_autorizadas[k] = input[k] === true;
  });
  await db.write();
  return { ...p, acoes_autorizadas: { ...DEFAULT_ACOES_PATENTE, ...p.acoes_autorizadas } };
}

export async function reorderPatentes(ids) {
  const db = await getDb();
  const list = db.data.patentes || [];
  ids.forEach((id, index) => {
    const p = list.find((x) => x.id === id);
    if (p) p.ordem = index;
  });
  list.sort((a, b) => a.ordem - b.ordem);
  await db.write();
  return list;
}

export async function deletePatente(id) {
  const db = await getDb();
  const idx = (db.data.patentes || []).findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const removed = db.data.patentes.splice(idx, 1)[0];
  await db.write();
  return removed;
}

export async function userCanDiretorInstrucao(userId) {
  if (await isAdmin(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = (postoGrad || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const patente = patentes.find((p) => (p.nome || '').replace(/\s+/g, ' ').trim().toLowerCase() === userCargo);
  return Boolean(patente?.acoes_autorizadas?.diretor_instrucao);
}

export async function userCanInstrutor(userId) {
  if (await isAdmin(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = (postoGrad || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const patente = patentes.find((p) => (p.nome || '').replace(/\s+/g, ' ').trim().toLowerCase() === userCargo);
  return Boolean(patente?.acoes_autorizadas?.instrutor);
}

export async function userCanLerApostila(userId, apostilaId) {
  if (await userCanDiretorInstrucao(userId)) return true;
  if (await userCanInstrutor(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = (postoGrad || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const userPatente = patentes.find((p) => (p.nome || '').replace(/\s+/g, ' ').trim().toLowerCase() === userCargo);
  if (!userPatente) return false;
  const db = await getDb();
  const perms = (db.data.apostila_permissoes || []).filter((x) => x.apostila_id === apostilaId);
  return perms.some((x) => x.patente_id === userPatente.id);
}

export async function getApostilas() {
  const db = await getDb();
  return (db.data.apostilas || []).slice().sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
}

export async function getApostila(id) {
  const db = await getDb();
  return (db.data.apostilas || []).find((a) => a.id === id) || null;
}

export async function addApostila(data, createdByUserId) {
  const db = await getDb();
  if (!db.data.apostilas) db.data.apostilas = [];
  const list = db.data.apostilas;
  const apostila = {
    id: nextId(list),
    titulo: String(data.titulo || '').trim(),
    conteudo: String(data.conteudo || '').trim(),
    created_at: now(),
    updated_at: now(),
    created_by: createdByUserId,
  };
  list.push(apostila);
  await db.write();
  return apostila;
}

export async function updateApostila(id, data) {
  const db = await getDb();
  const a = (db.data.apostilas || []).find((x) => x.id === id);
  if (!a) return null;
  if (data.titulo !== undefined) a.titulo = String(data.titulo).trim();
  if (data.conteudo !== undefined) a.conteudo = String(data.conteudo).trim();
  a.updated_at = now();
  await db.write();
  return a;
}

export async function deleteApostila(id) {
  const db = await getDb();
  const list = db.data.apostilas || [];
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  const removed = list.splice(idx, 1)[0];
  const perms = db.data.apostila_permissoes || [];
  const toRemove = perms.filter((p) => p.apostila_id === id);
  toRemove.forEach((p) => perms.splice(perms.indexOf(p), 1));
  await db.write();
  return removed;
}

export async function getApostilaPermissoes(apostilaId) {
  const db = await getDb();
  return (db.data.apostila_permissoes || []).filter((p) => p.apostila_id === apostilaId).map((p) => p.patente_id);
}

export async function setApostilaPermissoes(apostilaId, patenteIds) {
  const db = await getDb();
  if (!db.data.apostila_permissoes) db.data.apostila_permissoes = [];
  const perms = db.data.apostila_permissoes;
  db.data.apostila_permissoes = perms.filter((p) => p.apostila_id !== apostilaId);
  const ids = Array.isArray(patenteIds) ? patenteIds : [];
  ids.forEach((patenteId) => {
    db.data.apostila_permissoes.push({ apostila_id: apostilaId, patente_id: patenteId });
  });
  await db.write();
  return ids;
}

/** Regulamentos: documentos que o comando posta (todos podem ler, comando pode criar/editar/excluir). */
export async function getRegulamentos() {
  const db = await getDb();
  return (db.data.regulamentos || []).slice().sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
}

export async function getRegulamento(id) {
  const db = await getDb();
  return (db.data.regulamentos || []).find((a) => a.id === id) || null;
}

export async function addRegulamento(data, createdByUserId) {
  const db = await getDb();
  if (!db.data.regulamentos) db.data.regulamentos = [];
  const list = db.data.regulamentos;
  const doc = {
    id: nextId(list),
    titulo: String(data.titulo || '').trim(),
    conteudo: String(data.conteudo || '').trim(),
    created_at: now(),
    updated_at: now(),
    created_by: createdByUserId,
  };
  list.push(doc);
  await db.write();
  return doc;
}

export async function updateRegulamento(id, data) {
  const db = await getDb();
  const a = (db.data.regulamentos || []).find((x) => x.id === id);
  if (!a) return null;
  if (data.titulo !== undefined) a.titulo = String(data.titulo).trim();
  if (data.conteudo !== undefined) a.conteudo = String(data.conteudo).trim();
  a.updated_at = now();
  await db.write();
  return a;
}

export async function deleteRegulamento(id) {
  const db = await getDb();
  const list = db.data.regulamentos || [];
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  const removed = list.splice(idx, 1)[0];
  await db.write();
  return removed;
}

export async function userCanLerFicha(userId, fichaId) {
  if (await userCanDiretorInstrucao(userId)) return true;
  if (await userCanInstrutor(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = (postoGrad || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const userPatente = patentes.find((p) => (p.nome || '').replace(/\s+/g, ' ').trim().toLowerCase() === userCargo);
  if (!userPatente) return false;
  const db = await getDb();
  const perms = (db.data.ficha_permissoes || []).filter((x) => x.ficha_id === fichaId);
  return perms.some((x) => x.patente_id === userPatente.id);
}

export async function userCanResponderFicha(userId, fichaId) {
  if (await userCanDiretorInstrucao(userId)) return true;
  const user = await getUserById(userId);
  const postoGrad = (user?.posto_grad || '').trim();
  if (!postoGrad) return false;
  const patentes = await getPatentes();
  const userCargo = (postoGrad || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const userPatente = patentes.find((p) => (p.nome || '').replace(/\s+/g, ' ').trim().toLowerCase() === userCargo);
  if (!userPatente) return false;
  const db = await getDb();
  const perms = (db.data.ficha_permissoes || []).filter((x) => x.ficha_id === fichaId && x.patente_id === userPatente.id);
  return perms.some((x) => x.pode_responder === true);
}

export async function getFichas() {
  const db = await getDb();
  return (db.data.fichas || []).slice().sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
}

export async function getFicha(id) {
  const db = await getDb();
  return (db.data.fichas || []).find((a) => a.id === id) || null;
}

const TIPOS_PERGUNTA = ['texto', 'discursiva', 'curta', 'longa', 'unica_escolha', 'multipla_escolha'];

function normalizePerguntas(perguntas) {
  if (!Array.isArray(perguntas)) return [];
  return perguntas.map((p, i) => {
    const tipo = TIPOS_PERGUNTA.includes(p.tipo) ? p.tipo : 'texto';
    const out = {
      id: p.id != null ? p.id : i + 1,
      enunciado: String(p.enunciado || '').trim(),
      tipo,
    };
    if (tipo === 'unica_escolha' || tipo === 'multipla_escolha') {
      out.opcoes = Array.isArray(p.opcoes) ? p.opcoes.filter((o) => String(o || '').trim()).map((o) => String(o).trim()) : [];
      if (out.opcoes.length === 0) out.opcoes = ['Opção 1'];
    }
    if (tipo === 'multipla_escolha' && Array.isArray(p.opcoes_corretas)) {
      const opcoesSet = new Set((out.opcoes || []).map((o) => String(o).trim()));
      out.opcoes_corretas = p.opcoes_corretas.filter((t) => opcoesSet.has(String(t).trim()));
    }
    return out;
  });
}

export async function addFicha(data, createdByUserId) {
  const db = await getDb();
  if (!db.data.fichas) db.data.fichas = [];
  const list = db.data.fichas;
  const tags = Array.isArray(data.tags) ? data.tags.map((t) => String(t).trim()).filter(Boolean) : [];
  const ficha = {
    id: nextId(list),
    titulo: String(data.titulo || '').trim(),
    conteudo: String(data.conteudo || '').trim(),
    perguntas: normalizePerguntas(data.perguntas),
    tags,
    created_at: now(),
    updated_at: now(),
    created_by: createdByUserId,
  };
  list.push(ficha);
  await db.write();
  return ficha;
}

export async function updateFicha(id, data) {
  const db = await getDb();
  const a = (db.data.fichas || []).find((x) => x.id === id);
  if (!a) return null;
  if (data.titulo !== undefined) a.titulo = String(data.titulo).trim();
  if (data.conteudo !== undefined) a.conteudo = String(data.conteudo).trim();
  if (data.perguntas !== undefined) a.perguntas = normalizePerguntas(data.perguntas);
  if (data.tags !== undefined) a.tags = Array.isArray(data.tags) ? data.tags.map((t) => String(t).trim()).filter(Boolean) : [];
  a.updated_at = now();
  await db.write();
  return a;
}

export async function deleteFicha(id) {
  const db = await getDb();
  const list = db.data.fichas || [];
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  const removed = list.splice(idx, 1)[0];
  db.data.ficha_permissoes = (db.data.ficha_permissoes || []).filter((p) => p.ficha_id !== id);
  db.data.ficha_inscricoes = (db.data.ficha_inscricoes || []).filter((i) => i.ficha_id !== id);
  db.data.ficha_respostas = (db.data.ficha_respostas || []).filter((r) => r.ficha_id !== id);
  await db.write();
  return removed;
}

export async function getFichaPermissoes(fichaId) {
  const db = await getDb();
  return (db.data.ficha_permissoes || []).filter((p) => p.ficha_id === fichaId);
}

export async function setFichaPermissoes(fichaId, permissoes) {
  const db = await getDb();
  if (!db.data.ficha_permissoes) db.data.ficha_permissoes = [];
  db.data.ficha_permissoes = db.data.ficha_permissoes.filter((p) => p.ficha_id !== fichaId);
  const list = Array.isArray(permissoes) ? permissoes : [];
  list.forEach(({ patente_id, pode_responder }) => {
    db.data.ficha_permissoes.push({
      ficha_id: fichaId,
      patente_id: patente_id,
      pode_responder: pode_responder === true,
    });
  });
  await db.write();
  return db.data.ficha_permissoes.filter((p) => p.ficha_id === fichaId);
}

// Inscrição: militar se inscreve na ficha para poder preencher
export async function addFichaInscricao(fichaId, userId) {
  const db = await getDb();
  if (!db.data.ficha_inscricoes) db.data.ficha_inscricoes = [];
  const exists = db.data.ficha_inscricoes.some((i) => i.ficha_id === fichaId && i.user_id === userId);
  if (exists) return db.data.ficha_inscricoes.find((i) => i.ficha_id === fichaId && i.user_id === userId);
  const ins = {
    id: nextId(db.data.ficha_inscricoes),
    ficha_id: fichaId,
    user_id: userId,
    created_at: now(),
  };
  db.data.ficha_inscricoes.push(ins);
  await db.write();
  return ins;
}

export async function getUserInscricaoFicha(userId, fichaId) {
  const db = await getDb();
  return (db.data.ficha_inscricoes || []).find((i) => i.ficha_id === fichaId && i.user_id === userId) || null;
}

export async function getFichaInscricoes(fichaId) {
  const db = await getDb();
  return (db.data.ficha_inscricoes || []).filter((i) => i.ficha_id === fichaId);
}

// Resposta: militar preenche o questionário; instrutor analisa (aprovado/reprovado)
// respostas: [ { pergunta_id, conteudo } ]. Se não enviar respostas, usa conteudo (legado).
function normalizeRespostas(respostas) {
  if (!Array.isArray(respostas)) return [];
  return respostas.map((r) => ({
    pergunta_id: r.pergunta_id != null ? r.pergunta_id : r.id,
    conteudo: String(r.conteudo ?? '').trim(),
  }));
}

export async function addOrUpdateFichaResposta(fichaId, userId, conteudo, respostas) {
  const db = await getDb();
  if (!db.data.ficha_respostas) db.data.ficha_respostas = [];
  const existing = (db.data.ficha_respostas || []).find((r) => r.ficha_id === fichaId && r.user_id === userId);
  const respostasNorm = respostas !== undefined ? normalizeRespostas(respostas) : undefined;
  if (existing) {
    if (respostasNorm !== undefined) existing.respostas = respostasNorm;
    else if (conteudo !== undefined) existing.conteudo = String(conteudo).trim();
    existing.updated_at = now();
    await db.write();
    return existing;
  }
  const res = {
    id: nextId(db.data.ficha_respostas),
    ficha_id: fichaId,
    user_id: userId,
    conteudo: respostasNorm === undefined ? String(conteudo ?? '').trim() : '',
    respostas: respostasNorm !== undefined ? respostasNorm : [],
    status: 'pendente',
    created_at: now(),
    updated_at: now(),
    avaliado_por: null,
    avaliado_em: null,
    avaliacao_perguntas: [],
  };
  db.data.ficha_respostas.push(res);
  await db.write();
  return res;
}

export async function getFichaRespostaByUser(fichaId, userId) {
  const db = await getDb();
  return (db.data.ficha_respostas || []).find((r) => r.ficha_id === fichaId && r.user_id === userId) || null;
}

export async function getFichaRespostas(fichaId) {
  const db = await getDb();
  return (db.data.ficha_respostas || []).filter((r) => r.ficha_id === fichaId);
}

export async function getFichaRespostaById(respostaId) {
  const db = await getDb();
  return (db.data.ficha_respostas || []).find((r) => r.id === parseInt(respostaId, 10)) || null;
}

export async function updateFichaRespostaAvaliacao(respostaId, status, avaliadoPorUserId) {
  const db = await getDb();
  const r = (db.data.ficha_respostas || []).find((x) => x.id === parseInt(respostaId, 10));
  if (!r) return null;
  if (status !== 'aprovado' && status !== 'reprovado') return r;
  r.status = status;
  r.avaliado_por = avaliadoPorUserId;
  r.avaliado_em = now();
  r.updated_at = now();
  await db.write();
  return r;
}

const RESULTADOS_PERGUNTA = ['acertou', 'errou', 'meio_acerto'];

export async function updateFichaRespostaAvaliacaoPerguntas(respostaId, avaliacoes) {
  const db = await getDb();
  const r = (db.data.ficha_respostas || []).find((x) => x.id === parseInt(respostaId, 10));
  if (!r) return null;
  if (!Array.isArray(avaliacoes)) return r;
  if (!r.avaliacao_perguntas) r.avaliacao_perguntas = [];
  const map = new Map(r.avaliacao_perguntas.map((a) => [a.pergunta_id, a]));
  avaliacoes.forEach((a) => {
    const pid = a.pergunta_id != null ? a.pergunta_id : a.id;
    const res = RESULTADOS_PERGUNTA.includes(a.resultado) ? a.resultado : null;
    if (res) map.set(pid, { pergunta_id: pid, resultado: res });
  });
  r.avaliacao_perguntas = [...map.entries()].map(([pergunta_id, a]) => ({ pergunta_id, resultado: a.resultado }));
  r.updated_at = now();
  await db.write();
  return r;
}

export async function getModelosPunicoes() {
  const db = await getDb();
  return db.data.modelos_punicoes || [];
}

export async function addModeloPunicao(nome) {
  const db = await getDb();
  if (!db.data.modelos_punicoes) db.data.modelos_punicoes = [];
  const list = db.data.modelos_punicoes;
  const modelo = {
    id: nextId(list),
    nome: String(nome).trim(),
    created_at: now(),
  };
  list.push(modelo);
  await db.write();
  return modelo;
}

export async function deleteModeloPunicao(id) {
  const db = await getDb();
  const list = db.data.modelos_punicoes || [];
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const removed = list.splice(idx, 1)[0];
  await db.write();
  return removed;
}

export async function getPunicoesAplicadas(filtroMilitar) {
  const db = await getDb();
  let punicoes = db.data.punicoes_aplicadas || [];
  const modelos = db.data.modelos_punicoes || [];
  const users = db.data.users || [];

  if (filtroMilitar && String(filtroMilitar).trim()) {
    const q = String(filtroMilitar).trim().toLowerCase();
    const userIds = users
      .filter((u) => u.cadastro_status === 'aprovado' && u.nome && u.matricula && u.unidade)
      .filter((u) => {
        const nome = (u.nome || '').toLowerCase();
        const matricula = (u.matricula || '').toString();
        const username = (u.username || '').toLowerCase();
        return nome.includes(q) || matricula.includes(q) || username.includes(q);
      })
      .map((u) => u.id);
    punicoes = punicoes.filter((p) => userIds.includes(p.user_id));
  }

  return punicoes.map((p) => {
    const user = users.find((u) => u.id === p.user_id);
    const modelo = modelos.find((m) => m.id === p.modelo_id);
    const aplicadoPor = users.find((u) => u.id === p.aplicado_por);
    return {
      ...p,
      militar_nome: user?.nome || user?.username || '—',
      militar_matricula: user?.matricula || '—',
      modelo_nome: modelo?.nome || '—',
      aplicado_por_nome: aplicadoPor ? (aplicadoPor.nome || aplicadoPor.username || '—') : '—',
    };
  }).sort((a, b) => new Date(b.data || b.created_at) - new Date(a.data || a.created_at));
}

export async function addPunicaoAplicada(userId, modeloId, data, motivo, foto, aplicadoPorUserId) {
  const db = await getDb();
  if (!db.data.punicoes_aplicadas) db.data.punicoes_aplicadas = [];
  const list = db.data.punicoes_aplicadas;
  const punicao = {
    id: nextId(list),
    user_id: userId,
    modelo_id: modeloId,
    data: data || now(),
    motivo: motivo ? String(motivo).trim() : null,
    foto: foto ? String(foto).trim() : null,
    aplicado_por: aplicadoPorUserId || null,
    created_at: now(),
  };
  list.push(punicao);
  await db.write();
  return punicao;
}

export async function deletePunicaoAplicada(id) {
  const db = await getDb();
  const list = db.data.punicoes_aplicadas || [];
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const removed = list.splice(idx, 1)[0];
  await db.write();
  return removed;
}

export async function addLog(adminId, adminNome, action, details = {}) {
  const db = await getDb();
  if (!db.data.logs) db.data.logs = [];
  const list = db.data.logs;
  const entry = {
    id: nextId(list),
    admin_id: adminId,
    admin_nome: adminNome || '—',
    action,
    details: typeof details === 'object' ? details : { texto: String(details) },
    created_at: now(),
  };
  list.push(entry);
  await db.write();
  return entry;
}

export async function getLogs(limit = 500) {
  const db = await getDb();
  const list = db.data.logs || [];
  return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, limit);
}

export async function addActivitySession(userId) {
  const db = await getDb();
  if (!db.data.activity_sessions) db.data.activity_sessions = [];
  const list = db.data.activity_sessions;
  const open = list.find((s) => s.user_id === userId && s.ended_at == null);
  if (open) return open;
  for (const s of list) {
    if (s.user_id === userId && s.ended_at == null) {
      s.ended_at = now();
      break;
    }
  }
  const session = {
    id: nextId(list),
    user_id: userId,
    started_at: now(),
    ended_at: null,
  };
  list.push(session);
  await db.write();
  return session;
}

export async function endOpenSessionForUser(userId) {
  const db = await getDb();
  const list = db.data.activity_sessions || [];
  const open = list.find((s) => s.user_id === userId && s.ended_at == null);
  if (!open) return null;
  open.ended_at = now();
  await db.write();
  return open;
}

export async function getRegistroEletronico() {
  const db = await getDb();
  const users = (db.data.users || []).filter(
    (u) => u.cadastro_status === 'aprovado' && u.nome && u.matricula && u.unidade
  );
  const sessions = db.data.activity_sessions || [];
  return users.map((u) => {
    const userSessions = sessions.filter((s) => s.user_id === u.id);
    let totalMs = 0;
    let lastActivity = null;
    for (const s of userSessions) {
      const start = new Date(s.started_at).getTime();
      const end = s.ended_at ? new Date(s.ended_at).getTime() : Date.now();
      totalMs += end - start;
      if (!lastActivity || new Date(s.started_at) > lastActivity) lastActivity = new Date(s.started_at);
      if (s.ended_at && new Date(s.ended_at) > lastActivity) lastActivity = new Date(s.ended_at);
    }
    const totalSeconds = Math.floor(totalMs / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const pad = (n) => String(n).padStart(2, '0');
    const tempoFormatado = h > 0 ? `${h}h ${pad(m)}min` : `${m}min`;
    return {
      id: u.id,
      nome: u.nome || u.username,
      matricula: u.matricula,
      posto_grad: u.posto_grad || '—',
      tempo_ativo_segundos: totalSeconds,
      tempo_ativo_formatado: totalSeconds > 0 ? tempoFormatado : '—',
      ultima_atividade: lastActivity ? lastActivity.toISOString() : null,
    };
  }).sort((a, b) => new Date(b.ultima_atividade || 0) - new Date(a.ultima_atividade || 0));
}

const DEFAULT_ACOES = {
  promocao: true,
  rebaixamento: true,
  advertencia: true,
  exoneracao: true,
};

export async function getConfig() {
  const db = await getDb();
  const config = db.data.config || {};
  const acoes = config.acoes_autorizadas || {};
  return {
    acoes_autorizadas: {
      promocao: acoes.promocao !== false,
      rebaixamento: acoes.rebaixamento !== false,
      advertencia: acoes.advertencia !== false,
      exoneracao: acoes.exoneracao !== false,
    },
  };
}

export async function updateConfig(data) {
  const db = await getDb();
  if (!db.data.config) db.data.config = {};
  if (data.acoes_autorizadas && typeof data.acoes_autorizadas === 'object') {
    db.data.config.acoes_autorizadas = {
      ...(db.data.config.acoes_autorizadas || DEFAULT_ACOES),
      ...data.acoes_autorizadas,
    };
  }
  await db.write();
  return getConfig();
}
