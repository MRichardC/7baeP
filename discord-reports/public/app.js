const API = '';
let currentUser = null;

function getBaseURL() {
  return window.location.origin || '';
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3500);
}

async function fetchUser() {
  const res = await fetch(`${API}/auth/me`, { credentials: 'include' });
  return res.json();
}

async function fetchGroups() {
  const res = await fetch(`${API}/api/groups`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar grupos');
  return res.json();
}

async function saveProfile(data) {
  const res = await fetch(`${API}/auth/profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Erro ao salvar');
  return json.user;
}

async function saveCadastro(data) {
  const res = await fetch(`${API}/auth/cadastro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Erro ao enviar cadastro');
  return json.user;
}

async function fetchPendingUsers() {
  const res = await fetch(`${API}/api/admin/pending-users`, { credentials: 'include' });
  if (!res.ok) return [];
  const data = await res.json();
  return data.users || data;
}

async function fetchApprovedUsers() {
  const res = await fetch(`${API}/api/admin/approved-users`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.');
    if (res.status === 403) throw new Error('Acesso negado. Sem permissão de gerenciamento.');
    throw new Error(data?.error || 'Erro ao carregar militares.');
  }
  return Array.isArray(data?.users) ? data.users : [];
}

/** Usado na página inicial para quem tem permissão "Ver painel militares". */
async function fetchApprovedUsersForPainel() {
  const res = await fetch(`${API}/api/painel/approved-users`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.');
    if (res.status === 403) throw new Error(data?.error || 'Acesso negado. Sem permissão para ver o painel militares.');
    throw new Error(data?.error || 'Erro ao carregar militares.');
  }
  return Array.isArray(data?.users) ? data.users : [];
}

async function fetchRankSemanal() {
  const res = await fetch(`${API}/api/painel/rank-semanal`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar rank semanal');
  return data;
}

async function fetchApostilas() {
  const res = await fetch(`${API}/api/painel/apostilas`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao listar apostilas');
  return data.apostilas || [];
}

async function fetchApostila(id) {
  const res = await fetch(`${API}/api/painel/apostilas/${id}`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar apostila');
  return data;
}

async function createApostilaApi(body) {
  const res = await fetch(`${API}/api/painel/apostilas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao criar apostila');
  return data;
}

async function updateApostilaApi(id, body) {
  const res = await fetch(`${API}/api/painel/apostilas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao atualizar apostila');
  return data;
}

async function deleteApostilaApi(id) {
  const res = await fetch(`${API}/api/painel/apostilas/${id}`, { method: 'DELETE', credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao excluir apostila');
  return data;
}

async function fetchApostilaPermissoesApi(id) {
  const res = await fetch(`${API}/api/painel/apostilas/${id}/permissoes`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar permissões');
  return data.patente_ids || [];
}

async function saveApostilaPermissoesApi(id, patenteIds) {
  const res = await fetch(`${API}/api/painel/apostilas/${id}/permissoes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ patente_ids: patenteIds }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao salvar permissões');
  return data.patente_ids || [];
}

async function fetchRegulamentos() {
  const res = await fetch(`${API}/api/painel/regulamentos`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao listar documentos');
  return data.regulamentos || [];
}

async function fetchRegulamento(id) {
  const res = await fetch(`${API}/api/painel/regulamentos/${id}`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar documento');
  return data;
}

async function createRegulamentoApi(body) {
  const res = await fetch(`${API}/api/painel/regulamentos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao publicar documento');
  return data;
}

async function updateRegulamentoApi(id, body) {
  const res = await fetch(`${API}/api/painel/regulamentos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao atualizar documento');
  return data;
}

async function deleteRegulamentoApi(id) {
  const res = await fetch(`${API}/api/painel/regulamentos/${id}`, { method: 'DELETE', credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao excluir documento');
  return data;
}

async function fetchFichas(comStatus = false) {
  const url = comStatus ? `${API}/api/painel/fichas?status=1` : `${API}/api/painel/fichas`;
  const res = await fetch(url, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao listar fichas');
  return data.fichas || [];
}

async function fetchFicha(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar ficha');
  return data;
}

async function createFichaApi(body) {
  const res = await fetch(`${API}/api/painel/fichas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao criar ficha');
  return data;
}

async function updateFichaApi(id, body) {
  const res = await fetch(`${API}/api/painel/fichas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao atualizar ficha');
  return data;
}

async function deleteFichaApi(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}`, { method: 'DELETE', credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao excluir ficha');
  return data;
}

async function fetchFichaPermissoesApi(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}/permissoes`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar permissões');
  return data.permissoes || [];
}

async function saveFichaPermissoesApi(id, permissoes) {
  const res = await fetch(`${API}/api/painel/fichas/${id}/permissoes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ permissoes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao salvar permissões');
  return data.permissoes || [];
}

async function inscreverFichaApi(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}/inscrever`, { method: 'POST', credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao se inscrever');
  return data;
}

async function enviarRespostaFichaApi(id, conteudo, respostas) {
  const body = respostas !== undefined && respostas !== null ? { respostas } : { conteudo: conteudo || '' };
  const res = await fetch(`${API}/api/painel/fichas/${id}/respostas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao enviar resposta');
  return data;
}

async function fetchMinhaRespostaFichaApi(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}/minha-resposta`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao carregar resposta');
  return data;
}

async function fetchFichaRespostasApi(id) {
  const res = await fetch(`${API}/api/painel/fichas/${id}/respostas`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao listar respostas');
  return data.respostas || [];
}

async function avaliarRespostaFichaApi(fichaId, respostaId, status) {
  const res = await fetch(`${API}/api/painel/fichas/${fichaId}/respostas/${respostaId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao avaliar');
  return data;
}

async function saveAvaliacaoPerguntasFichaApi(fichaId, respostaId, avaliacoes) {
  const res = await fetch(`${API}/api/painel/fichas/${fichaId}/respostas/${respostaId}/avaliacao-perguntas`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ avaliacoes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Erro ao salvar');
  return data;
}

const HIERARQUIA_PATENTES = {
  'general de exército': 1, 'general de divisão': 2, 'general de brigada': 3,
  coronel: 4, 'tenente-coronel': 5, tenente: 6, major: 7, capitão: 8,
  aspirante: 9, subtenente: 10, subten: 11, '1º sargento': 12, '2º sargento': 13,
  '3º sargento': 14, '3sargento': 14, '2sargento': 13, '1sargento': 12,
  cabo: 15, soldado: 16,
};

function ordemPatente(posto) {
  if (!posto || !String(posto).trim()) return 99;
  const key = String(posto).toLowerCase().replace(/\s+/g, ' ').trim();
  return HIERARQUIA_PATENTES[key] ?? 50;
}

function formatLastSeen(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `${diffDays} dias atrás`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atrás`;
  return d.toLocaleDateString('pt-BR');
}

function getMilitarStatus(user) {
  if (user.is_online) return { text: 'Ativo', class: 'ativo' };
  const last = user.last_activity ? new Date(user.last_activity).getTime() : null;
  if (!last) return { text: 'Inativo', class: 'inativo' };
  const diffDays = Math.floor((Date.now() - last) / 86400000);
  if (diffDays >= 1) return { text: `${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} off`, class: 'off' };
  return { text: 'Inativo', class: 'inativo' };
}

async function fetchPatentes() {
  const res = await fetch(`${API}/api/admin/patentes`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar patentes');
  const data = await res.json();
  return data.patentes || [];
}

async function createPatente(nome) {
  const res = await fetch(`${API}/api/admin/patentes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ nome }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao criar patente');
  return data.patente;
}

async function updateUserCursosTags(userId, tags) {
  const base = window.__militaresPanelType || 'painel';
  const url = base === 'admin'
    ? `${API}/api/admin/users/${userId}/cursos-tags`
    : `${API}/api/painel/users/${userId}/cursos-tags`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ cursos_tags: tags }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao atualizar cursos');
  return data;
}

async function updateUserPostoGrad(userId, postoGrad, tipoAlteracao) {
  const body = { posto_grad: postoGrad };
  if (tipoAlteracao === 'promocao' || tipoAlteracao === 'rebaixamento') body.tipo_alteracao = tipoAlteracao;
  const res = await fetch(`${API}/api/admin/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao atualizar patente');
  return data.user;
}

async function exonerateUser(userId, motivo, foto) {
  const res = await fetch(`${API}/api/admin/exonerate-user/${userId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ motivo, foto }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao exonerar usuário');
  return data.user;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string' && result.startsWith('data:')) resolve(result);
      else reject(new Error('Formato de arquivo inválido'));
    };
    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

async function updatePatente(id, nome) {
  const res = await fetch(`${API}/api/admin/patentes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ nome }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao renomear patente');
  return data.patente;
}

async function deletePatente(id) {
  const res = await fetch(`${API}/api/admin/patentes/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao excluir patente');
}

async function reorderPatentes(ids) {
  const res = await fetch(`${API}/api/admin/patentes/reorder`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ids }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao reordenar');
  return data.patentes;
}

async function approveUserById(userId) {
  const res = await fetch(`${API}/api/admin/approve-user/${userId}`, {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao aprovar');
  return data;
}

async function fetchModelosPunicoes() {
  const res = await fetch(`${API}/api/admin/modelos-punicoes`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar modelos');
  const data = await res.json();
  return data.modelos || [];
}

async function createModeloPunicao(nome) {
  const res = await fetch(`${API}/api/admin/modelos-punicoes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ nome }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao criar modelo');
  return data.modelo;
}

async function deleteModeloPunicao(id) {
  const res = await fetch(`${API}/api/admin/modelos-punicoes/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao excluir modelo');
}

async function aplicarPunicao(userId, modeloId, motivo, foto) {
  const res = await fetch(`${API}/api/admin/punicoes-aplicadas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ user_id: userId, modelo_id: modeloId, motivo: motivo || null, foto: foto || null }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao aplicar punição');
  return data.punicao;
}

async function deletePunicaoAplicada(id) {
  const res = await fetch(`${API}/api/admin/punicoes-aplicadas/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao remover punição');
}

async function fetchPunicoesAplicadas(militar) {
  const q = militar && String(militar).trim() ? '?militar=' + encodeURIComponent(String(militar).trim()) : '';
  const res = await fetch(`${API}/api/admin/punicoes-aplicadas${q}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar punições');
  const data = await res.json();
  return data.punicoes || [];
}

async function fetchLogs() {
  const res = await fetch(`${API}/api/admin/logs?limit=500`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar logs');
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Resposta inválida do servidor. Reinicie o servidor (npm start) e tente novamente.');
  }
  const data = await res.json();
  return data.logs || [];
}

async function fetchRegistroEletronico() {
  const res = await fetch(`${API}/api/admin/registro-eletronico`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar registro eletrônico');
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Resposta inválida do servidor. Reinicie o servidor (npm start) e tente novamente.');
  }
  const data = await res.json();
  return data.registros || [];
}

async function fetchReportsByUser(userId) {
  const res = await fetch(`${API}/api/admin/reports?user_id=${encodeURIComponent(userId)}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar relatórios');
  const data = await res.json();
  return data.reports || [];
}

async function fetchAvisos() {
  const res = await fetch(`${API}/api/avisos`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar avisos');
  const data = await res.json();
  return data.avisos || [];
}

async function postAviso(content) {
  const res = await fetch(`${API}/api/avisos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Erro ao publicar aviso');
  }
  return res.json();
}

async function fetchAvisoComments(avisoId) {
  const res = await fetch(`${API}/api/avisos/${avisoId}/comments`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar comentários');
  const data = await res.json();
  return data.comments || [];
}

async function postAvisoComment(avisoId, content) {
  const res = await fetch(`${API}/api/avisos/${avisoId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Erro ao publicar comentário');
  }
  return res.json();
}

function renderMuralAvisos(avisos) {
  const container = document.getElementById('mural-avisos-list');
  if (!container) return;
  if (!Array.isArray(avisos) || !avisos.length) {
    container.innerHTML = '<p class="muted">Nenhum aviso ainda. Seja o primeiro a publicar.</p>';
    container.classList.remove('mural-avisos-grid');
    return;
  }
  container.classList.add('mural-avisos-grid');
  const canDelete = (a) => currentUser && (currentUser.id === a.user_id || currentUser.is_admin);
  container.innerHTML = avisos
    .map(
      (a) => `
    <article class="mural-aviso-item" data-aviso-id="${a.id}">
      <div class="mural-aviso-item-header">
        <img class="mural-aviso-item-avatar" src="${escapeHtml(a.author_avatar || '')}" alt="" onerror="this.style.display='none'" />
        <div class="mural-aviso-item-author">
          <div class="mural-aviso-item-author-name">${escapeHtml(a.author_nome)}</div>
          <div class="mural-aviso-item-author-rank">${escapeHtml(a.author_posto_grad)}</div>
        </div>
        <span class="mural-aviso-item-header-right">
          <span class="mural-aviso-item-date">${escapeHtml(formatLogDate(a.created_at))}</span>
          ${canDelete(a) ? `<button type="button" class="btn-delete-aviso" data-aviso-id="${a.id}" title="Excluir aviso"><i class="fas fa-times"></i></button>` : ''}
        </span>
      </div>
      <div class="mural-aviso-item-content">${escapeHtml(a.content)}</div>
      <div class="mural-aviso-item-reactions">
        <button type="button" class="reaction-ciencia ${a.user_reacted ? 'active' : ''}" data-aviso-id="${a.id}" title="Ciente">
          <i class="fas ${a.user_reacted ? 'fa-check' : 'fa-user'}"></i> ${a.user_reacted ? 'Ciente' : a.reaction_count || '0'}
        </button>
        <button type="button" class="reaction-comment" data-aviso-id="${a.id}" title="Comentários">
          <i class="fas fa-comment"></i> ${a.comment_count ?? 0}
        </button>
      </div>
    </article>
  `
    )
    .join('');

  container.querySelectorAll('.reaction-ciencia').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); handleReacaoCiencia(btn.dataset.avisoId); });
  });
  container.querySelectorAll('.reaction-comment').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); abrirModalComentarios(btn.dataset.avisoId); });
  });
  container.querySelectorAll('.btn-delete-aviso').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); handleDeleteAviso(btn.dataset.avisoId); });
  });
}

let modalComentariosAvisoId = null;

async function abrirModalComentarios(avisoId) {
  modalComentariosAvisoId = avisoId;
  const listEl = document.getElementById('modal-comentarios-list');
  const inputEl = document.getElementById('modal-comentario-input');
  if (inputEl) inputEl.value = '';
  if (listEl) listEl.innerHTML = '<p class="muted">Carregando...</p>';
  abrirModal('modal-comentarios-aviso');
  try {
    const comments = await fetchAvisoComments(avisoId);
    renderModalComentariosList(comments);
  } catch {
    if (listEl) listEl.innerHTML = '<p class="muted">Erro ao carregar comentários.</p>';
  }
  setTimeout(() => inputEl?.focus(), 100);
}

function renderModalComentariosList(comments) {
  const listEl = document.getElementById('modal-comentarios-list');
  if (!listEl) return;
  if (!comments?.length) {
    listEl.innerHTML = '<p class="muted">Nenhum comentário ainda.</p>';
    return;
  }
  listEl.innerHTML = comments
    .map(
      (c) => `
    <div class="comentario-item">
      <img class="comentario-item-avatar" src="${escapeHtml(c.author_avatar || '')}" alt="" onerror="this.style.display='none'" />
      <div class="comentario-item-body">
        <div class="comentario-item-header">
          <span class="comentario-item-author">${escapeHtml(c.author_nome)}</span>
          <span class="comentario-item-date">${escapeHtml(formatLogDate(c.created_at))}</span>
        </div>
        <div class="comentario-item-content">${escapeHtml(c.content)}</div>
      </div>
    </div>
  `
    )
    .join('');
}

async function handleReacaoCiencia(avisoId) {
  const btn = document.querySelector(`.mural-aviso-item[data-aviso-id="${avisoId}"] .reaction-ciencia`);
  if (btn) btn.disabled = true;
  try {
    const res = await fetch(`${API}/api/avisos/${avisoId}/reactions`, { method: 'POST', credentials: 'include' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro');
    if (btn) {
      btn.classList.toggle('active', data.user_reacted);
      btn.innerHTML = `<i class="fas ${data.user_reacted ? 'fa-check' : 'fa-user'}"></i> ${data.user_reacted ? 'Ciente' : data.reaction_count}`;
    }
  } catch (e) {
    showToast(e?.message || 'Erro ao registrar ciência.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleDeleteAviso(avisoId) {
  if (!confirm('Excluir este aviso? Esta ação não pode ser desfeita.')) return;
  try {
    const res = await fetch(`${API}/api/avisos/${avisoId}`, { method: 'DELETE', credentials: 'include' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro ao excluir');
    if (data.avisos) renderMuralAvisos(data.avisos);
    showToast('Aviso excluído.', 'success');
  } catch (e) {
    showToast(e?.message || 'Erro ao excluir aviso.', 'error');
  }
}

async function fetchConfig() {
  const res = await fetch(`${API}/api/admin/config`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar configuração');
  const data = await res.json();
  return data;
}

async function saveConfig(acoes) {
  const res = await fetch(`${API}/api/admin/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ acoes_autorizadas: acoes }),
  });
  if (!res.ok) throw new Error('Erro ao salvar configuração');
  return res.json();
}

function formatLogActionLabel(action, details) {
  const d = details || {};
  if (action === 'cadastro_aprovado') return `Candidato aceito: ${d.nome || '—'} (mat. ${d.matricula || '—'})`;
  if (action === 'militar_exonerado') return `Exonerado: ${d.nome || '—'} (mat. ${d.matricula || '—'})`;
  if (action === 'patente_militar_alterada') {
    const tipo = d.tipo_alteracao === 'promocao' ? 'Promoção' : d.tipo_alteracao === 'rebaixamento' ? 'Rebaixamento' : 'Patente alterada';
    return `${tipo}: ${d.nome || '—'} → ${d.posto_grad || '—'}`;
  }
  if (action === 'punicao_aplicada') return `Advertência aplicada: ${d.modelo || '—'} a ${d.militar || '—'} (mat. ${d.matricula || '—'})`;
  if (action === 'punicao_removida') return `Advertência removida: ${d.militar || '—'} (mat. ${d.matricula || '—'})`;
  if (action === 'patente_acoes_autorizadas') return `Autorizou ações da patente: ${d.nome || '—'}`;
  const labels = {
    patente_criada: `Patente criada: "${d.nome || '—'}"`,
    patentes_reordenadas: 'Ordem das patentes alterada',
    patente_renomeada: `Patente renomeada: "${d.nome || '—'}"`,
    patente_removida: `Patente removida: "${d.nome || '—'}"`,
    modelo_punicao_criado: `Modelo de punição criado: "${d.nome || '—'}"`,
    modelo_punicao_removido: `Modelo de punição removido: "${d.nome || '—'}"`,
    grupo_criado: `Canal adicionado: ${d.channel_name || '—'} (${d.guild_name || '—'})`,
    permissao_concedida: `Permissão concedida (usuário ID ${d.user_id || '—'})`,
  };
  return labels[action] || action;
}

let logsCache = [];

function filterLogs(logs, actionFilter, searchText) {
  let out = logs;
  if (actionFilter && String(actionFilter).trim()) {
    out = out.filter((log) => log.action === actionFilter);
  }
  const q = searchText && String(searchText).trim().toLowerCase();
  if (q) {
    out = out.filter((log) => {
      const label = formatLogActionLabel(log.action, log.details);
      const who = (log.admin_nome || '').toLowerCase();
      const detailsStr = JSON.stringify(log.details || {}).toLowerCase();
      return label.toLowerCase().includes(q) || who.includes(q) || detailsStr.includes(q);
    });
  }
  return out;
}

function renderLogsTableRows(logs) {
  return logs
    .map(
      (log) => `
      <tr>
        <td class="logs-date">${formatLogDate(log.created_at)}</td>
        <td class="logs-who">${escapeHtml(log.admin_nome || '—')}</td>
        <td class="logs-action">${escapeHtml(formatLogActionLabel(log.action, log.details))}</td>
      </tr>
    `
    )
    .join('');
}

function applyLogsFilters() {
  const container = document.getElementById('logs-list-container');
  const tbody = container?.querySelector('.logs-table tbody');
  const select = document.getElementById('logs-filter-action');
  const input = document.getElementById('logs-search');
  if (!tbody || !select || !input) return;
  const actionValue = (select && select.value) || '';
  const searchValue = (input && input.value) || '';
  const filtered = filterLogs(logsCache, actionValue, searchValue);
  tbody.innerHTML = renderLogsTableRows(filtered);
  const emptyRow = tbody.querySelector('tr');
  if (!emptyRow && filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" class="logs-empty">Nenhum registro encontrado com os filtros aplicados.</td></tr>';
  }
}

async function renderLogsList() {
  const container = document.getElementById('logs-list-container');
  if (!container) return;
  try {
    const logs = await fetchLogs();
    logsCache = logs || [];
    const select = document.getElementById('logs-filter-action');
    const input = document.getElementById('logs-search');
    const actionValue = select ? select.value : '';
    const searchValue = input ? input.value.trim() : '';
    const filtered = filterLogs(logsCache, actionValue, searchValue);

    if (!logsCache.length) {
      container.innerHTML = '<p class="muted">Nenhum registro de ação ainda.</p>';
      return;
    }
    container.innerHTML = `
      <div class="logs-table-wrap">
        <table class="logs-table">
          <thead>
            <tr>
              <th>DATA/HORA</th>
              <th>QUEM</th>
              <th>AÇÃO</th>
            </tr>
          </thead>
          <tbody>
            ${renderLogsTableRows(filtered)}
          </tbody>
        </table>
      </div>
    `;
    const tbody = container.querySelector('.logs-table tbody');
    if (filtered.length === 0 && tbody) {
      tbody.innerHTML = '<tr><td colspan="3" class="logs-empty">Nenhum registro encontrado com os filtros aplicados.</td></tr>';
    }

    select?.removeEventListener('change', applyLogsFilters);
    input?.removeEventListener('input', applyLogsFilters);
    select?.addEventListener('change', applyLogsFilters);
    input?.addEventListener('input', applyLogsFilters);
  } catch (e) {
    container.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar logs.'}</p>`;
  }
}

function formatLogDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatRegistroData(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function renderRegistroEletronico() {
  const container = document.getElementById('registro-eletronico-container');
  if (!container) return;
  try {
    const registros = await fetchRegistroEletronico();
    if (!registros.length) {
      container.innerHTML = '<p class="muted">Nenhum militar aprovado ou nenhum tempo registrado ainda.</p>';
      return;
    }
    container.innerHTML = `
      <div class="registro-table-wrap">
        <table class="militares-table registro-table">
          <thead>
            <tr>
              <th>MILITAR</th>
              <th>MATRÍCULA</th>
              <th>PATENTE</th>
              <th>TEMPO ATIVO</th>
              <th>ÚLTIMA ATIVIDADE</th>
            </tr>
          </thead>
          <tbody>
            ${registros
              .map(
                (r) => `
              <tr>
                <td>${escapeHtml(r.nome || '—')}</td>
                <td>${escapeHtml(r.matricula || '—')}</td>
                <td>${escapeHtml(r.posto_grad || '—')}</td>
                <td>${escapeHtml(r.tempo_ativo_formatado || '—')}</td>
                <td>${formatRegistroData(r.ultima_atividade)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (e) {
    container.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar registro eletrônico.'}</p>`;
  }
}

async function postReport(groupId, content) {
  const res = await fetch(`${API}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ group_id: groupId, content }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao enviar');
  return data;
}

async function postRegistroBo(content, foto, objetos, partes, equipe, prefixoViatura) {
  const res = await fetch(`${API}/api/registros/bo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      content,
      foto: foto || null,
      objetos: objetos || null,
      partes: partes || null,
      equipe: equipe || null,
      prefixo_viatura: prefixoViatura || null,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao registrar B.O');
  return data;
}

async function fetchRegistrosBo() {
  const res = await fetch(`${API}/api/registros/bo`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar Registros B.O');
  const data = await res.json();
  return data.registros || [];
}

async function deleteRegistroBo(id) {
  const res = await fetch(`${API}/api/registros/bo/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao excluir B.O');
  return data.registros || [];
}

async function deleteRegistroApreensao(id) {
  const res = await fetch(`${API}/api/registros/apreensao/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao excluir registro de apreensão');
  return data.registros || [];
}

async function fetchRegistrosApreensao() {
  const res = await fetch(`${API}/api/registros/apreensao`, { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar Registros Apreensão');
  const data = await res.json();
  return data.registros || [];
}

async function postRegistroApreensao(content, foto) {
  const res = await fetch(`${API}/api/registros/apreensao`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ content, foto: foto || null }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao registrar apreensão');
  return data.registros || [];
}

function renderRegistrosList(containerId, registros, canDelete = false, deleteTitle = 'Excluir') {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!registros || !registros.length) {
    container.innerHTML = '<p class="muted">Nenhum registro.</p>';
    return;
  }
  container.innerHTML = registros
    .map(
      (r) => `
    <div class="registro-item" data-registro-id="${r.id}">
      ${canDelete ? `<button type="button" class="registro-item-delete" title="${deleteTitle}" data-delete-id="${r.id}" aria-label="Excluir"><i class="fas fa-times"></i></button>` : ''}
      <div class="registro-item-meta">
        <span class="registro-item-id">#${r.id}</span>
        <span class="registro-item-author">${escapeHtml(r.author_nome || '—')}</span>
        <span class="registro-item-date">${formatRegistroDate(r.created_at)}</span>
      </div>
      <pre class="registro-item-content">${escapeHtml(r.content || '')}</pre>${r.foto && r.foto.startsWith('data:image') ? `<img src="${r.foto}" alt="Foto dos objetos apreendidos" class="registro-item-foto">` : ''}
    </div>`
    )
    .join('');
}

function formatRegistroDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function loadRegistrosSecao(sec) {
  const map = {
    'registros-bo': { fetch: fetchRegistrosBo, listId: 'registros-bo-list' },
    'registros-apreensao': { fetch: fetchRegistrosApreensao, listId: 'registros-apreensao-list' },
  };
  const cfg = map[sec];
  if (!cfg) return;
  try {
    const registros = await cfg.fetch();
    const canDeleteBo = sec === 'registros-bo' && canGerenciamento();
    const canDeleteApreensao = sec === 'registros-apreensao' && canGerenciamento();
    const canDelete = canDeleteBo || canDeleteApreensao;
    const deleteTitle = canDeleteBo ? 'Excluir B.O' : canDeleteApreensao ? 'Excluir apreensão' : 'Excluir';
    renderRegistrosList(cfg.listId, registros, canDelete, deleteTitle);
  } catch (e) {
    const container = document.getElementById(cfg.listId);
    if (container) container.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar.'}</p>`;
  }
}

async function renderApostilasList() {
  const listEl = document.getElementById('apostilas-list');
  const btnNova = document.getElementById('btn-nova-apostila');
  if (!listEl) return;
  if (btnNova) btnNova.classList.toggle('hidden', !canDiretorInstrucao());
  try {
    const apostilas = await fetchApostilas();
    const canDir = canDiretorInstrucao();
    const canInstr = canInstrutor();
    if (!apostilas.length) {
      listEl.innerHTML = '<p class="muted">Nenhuma apostila disponível.</p>';
      return;
    }
    listEl.innerHTML = apostilas
      .map(
        (a) => `
        <div class="apostila-item" data-id="${a.id}">
          <span class="apostila-item-titulo">${escapeHtml(a.titulo || 'Sem título')}</span>
          <div class="apostila-item-actions">
            <button type="button" class="btn-apostila btn-apostila-ver" data-id="${a.id}" title="Ler"> <i class="fas fa-eye"></i> </button>
            ${canDir ? `<button type="button" class="btn-apostila btn-apostila-editar" data-id="${a.id}" title="Editar"><i class="fas fa-edit"></i></button><button type="button" class="btn-apostila btn-apostila-excluir" data-id="${a.id}" title="Excluir"><i class="fas fa-trash"></i></button>` : ''}
            ${canDir || canInstr ? `<button type="button" class="btn-apostila btn-apostila-permissoes" data-id="${a.id}" title="Quem pode ler"><i class="fas fa-key"></i></button>` : ''}
          </div>
        </div>`
      )
      .join('');
  } catch (e) {
    listEl.innerHTML = `<p class="muted error-msg">${escapeHtml(e?.message || 'Erro ao carregar apostilas.')}</p>`;
  }
}

async function renderFichasList() {
  const listEl = document.getElementById('fichas-list');
  const btnNova = document.getElementById('btn-nova-ficha');
  if (!listEl) return;
  if (btnNova) btnNova.classList.toggle('hidden', !canDiretorInstrucao());
  try {
    const fichas = await fetchFichas(true);
    const canDir = canDiretorInstrucao();
    const canInstr = canInstrutor();
    if (!fichas.length) {
      listEl.innerHTML = '<p class="muted">Nenhuma ficha disponível.</p>';
      return;
    }
    listEl.innerHTML = fichas
      .map(
        (a) => {
          const podeResponder = a.pode_responder === true;
          const inscrito = a.inscrito === true;
          const minhaResposta = a.minha_resposta || null;
          const statusLabel = minhaResposta ? (minhaResposta.status === 'aprovado' ? 'Aprovado' : minhaResposta.status === 'reprovado' ? 'Reprovado' : 'Pendente') : '';
          const statusClass = minhaResposta ? (minhaResposta.status === 'aprovado' ? 'ficha-status-aprovado' : minhaResposta.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente') : '';
          return `
        <div class="apostila-item" data-id="${a.id}">
          <span class="apostila-item-titulo">${escapeHtml(a.titulo || 'Sem título')}</span>
          ${minhaResposta ? `<span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>` : ''}
          <div class="apostila-item-actions">
            <button type="button" class="btn-ficha btn-ficha-ver" data-id="${a.id}" title="Ler"> <i class="fas fa-eye"></i> </button>
            ${podeResponder && !inscrito ? `<button type="button" class="btn-ficha btn-ficha-inscrever" data-id="${a.id}" title="Inscrever-se"><i class="fas fa-user-plus"></i></button>` : ''}
            ${podeResponder && inscrito && !minhaResposta ? `<button type="button" class="btn-ficha btn-ficha-preencher" data-id="${a.id}" title="Preencher questionário"><i class="fas fa-edit"></i></button>` : ''}
            ${podeResponder && minhaResposta ? `<button type="button" class="btn-ficha btn-ficha-ver-minha-resposta" data-id="${a.id}" title="Ver minha resposta"><i class="fas fa-file-alt"></i></button>` : ''}
            ${canDir ? `<button type="button" class="btn-ficha btn-ficha-editar" data-id="${a.id}" title="Editar"><i class="fas fa-edit"></i></button><button type="button" class="btn-ficha btn-ficha-excluir" data-id="${a.id}" title="Excluir"><i class="fas fa-trash"></i></button>` : ''}
            ${canDir || canInstr ? `<button type="button" class="btn-ficha btn-ficha-permissoes" data-id="${a.id}" title="Quem pode ler e responder"><i class="fas fa-key"></i></button><button type="button" class="btn-ficha btn-ficha-respostas" data-id="${a.id}" title="Ver respostas e avaliar"><i class="fas fa-list-check"></i></button>` : ''}
          </div>
        </div>`;
        }
      )
      .join('');
  } catch (e) {
    listEl.innerHTML = `<p class="muted error-msg">${escapeHtml(e?.message || 'Erro ao carregar fichas.')}</p>`;
  }
}

async function renderRegulamentoContent() {
  const listEl = document.getElementById('regulamentos-list');
  const btnNovo = document.getElementById('btn-novo-regulamento');
  if (!listEl) return;
  if (btnNovo) btnNovo.classList.toggle('hidden', !canDiretorInstrucao());
  try {
    const list = await fetchRegulamentos();
    const canDir = canDiretorInstrucao();
    if (!list.length) {
      listEl.innerHTML = '<p class="muted">Nenhum documento publicado ainda.</p>';
      return;
    }
    listEl.innerHTML = list
      .map(
        (a) => `
        <div class="apostila-item" data-id="${a.id}">
          <span class="apostila-item-titulo">${escapeHtml(a.titulo || 'Sem título')}</span>
          <div class="apostila-item-actions">
            <button type="button" class="btn-apostila btn-regulamento-ver" data-id="${a.id}" title="Ler"><i class="fas fa-eye"></i></button>
            ${canDir ? `<button type="button" class="btn-apostila btn-regulamento-editar" data-id="${a.id}" title="Editar"><i class="fas fa-edit"></i></button><button type="button" class="btn-apostila btn-regulamento-excluir" data-id="${a.id}" title="Excluir"><i class="fas fa-trash"></i></button>` : ''}
          </div>
        </div>`
      )
      .join('');
  } catch (e) {
    listEl.innerHTML = `<p class="muted error-msg">${escapeHtml(e?.message || 'Erro ao carregar documentos.')}</p>`;
  }
}

async function renderConclusaoContent() {
  const container = document.getElementById('conclusao-fichas-container');
  if (!container) return;
  try {
    const fichas = await fetchFichas(true);
    const canInstr = canInstrutor();
    const canDir = canDiretorInstrucao();
    const verResultadosMilitares = canInstr || canDir;

    if (!fichas.length) {
      container.innerHTML = '<p class="muted">Nenhuma ficha de avaliação disponível.</p>';
      return;
    }

    if (verResultadosMilitares) {
      const fichasComRespostas = await Promise.all(
        fichas.map(async (f) => {
          const respostas = await fetchFichaRespostasApi(f.id);
          return { ...f, respostas: respostas || [] };
        })
      );
      container.innerHTML = fichasComRespostas
        .map((f) => {
          const resumo = (f.respostas && f.respostas.length)
            ? f.respostas
                .map((r) => {
                  const nome = (r.user && (r.user.global_name || r.user.username)) || '?';
                  const st = r.status === 'aprovado' ? 'Aprovado' : r.status === 'reprovado' ? 'Reprovado' : 'Pendente';
                  const cls = r.status === 'aprovado' ? 'ficha-status-aprovado' : r.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
                  return `<span class="conclusao-militar-item"><strong>${escapeHtml(nome)}</strong> <span class="ficha-status-badge ${cls}">${escapeHtml(st)}</span></span>`;
                })
                .join(' ')
            : '<span class="muted">Nenhum militar respondeu</span>';
          return `
          <div class="conclusao-ficha-item">
            <div class="conclusao-ficha-header">
              <span class="conclusao-ficha-titulo">${escapeHtml(f.titulo || 'Sem título')}</span>
            </div>
            <div class="conclusao-ficha-militares">${resumo}</div>
            <button type="button" class="btn btn-secondary btn-ficha btn-ficha-respostas-conclusao" data-id="${f.id}" title="Ver respostas dos militares"><i class="fas fa-list-check"></i> Ver respostas</button>
          </div>`;
        })
        .join('');
    } else {
      const comMinhaResposta = fichas.filter((a) => a.minha_resposta);
      if (!comMinhaResposta.length) {
        container.innerHTML = '<p class="muted">Você ainda não respondeu nenhuma ficha. Acesse "Ficha de avaliação" para se inscrever e responder.</p>';
        return;
      }
      container.innerHTML = comMinhaResposta
        .map((a) => {
          const statusLabel = a.minha_resposta.status === 'aprovado' ? 'Aprovado' : a.minha_resposta.status === 'reprovado' ? 'Reprovado' : 'Pendente';
          const statusClass = a.minha_resposta.status === 'aprovado' ? 'ficha-status-aprovado' : a.minha_resposta.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
          return `
          <div class="conclusao-ficha-item">
            <div class="conclusao-ficha-header">
              <span class="conclusao-ficha-titulo">${escapeHtml(a.titulo || 'Sem título')}</span>
              <span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
            </div>
            <button type="button" class="btn btn-secondary btn-ficha btn-ficha-ver-minha-resposta" data-id="${a.id}" title="Ver minha resposta"><i class="fas fa-file-alt"></i> Ver resposta</button>
          </div>`;
        })
        .join('');
    }
  } catch (e) {
    container.innerHTML = `<p class="muted error-msg">${escapeHtml(e?.message || 'Erro ao carregar resultados.')}</p>`;
  }
}

async function abrirModalMinhaRespostaFicha(id) {
  try {
    const [ficha, resposta] = await Promise.all([fetchFicha(id), fetchMinhaRespostaFichaApi(id)]);
    document.getElementById('modal-ficha-minha-resposta-title').textContent = ficha.titulo || 'Minha resposta';
    const statusEl = document.getElementById('modal-ficha-minha-resposta-status');
    const statusLabel = resposta.status === 'aprovado' ? 'Aprovado' : resposta.status === 'reprovado' ? 'Reprovado' : 'Pendente';
    const statusClass = 'ficha-status-' + (resposta.status || 'pendente');
    statusEl.innerHTML = 'Status: <span class="ficha-status-badge ' + statusClass + '">' + escapeHtml(statusLabel) + '</span>';
    statusEl.className = 'ficha-minha-resposta-status';
    const contentEl = document.getElementById('modal-ficha-minha-resposta-conteudo');
    const respostasArr = Array.isArray(resposta.respostas) && resposta.respostas.length ? resposta.respostas : null;
    if (respostasArr && Array.isArray(ficha.perguntas) && ficha.perguntas.length) {
      const mapRespostas = new Map(respostasArr.map((r) => [r.pergunta_id, r.conteudo || '']));
      const avaliacaoMap = new Map((resposta.avaliacao_perguntas || []).map((a) => [a.pergunta_id, a.resultado]));
      contentEl.innerHTML = ficha.perguntas
        .map((p) => {
          const enc = (p.enunciado || '').trim();
          const encSafe = enc && enc.includes('<') ? enc : (enc.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
          const resp = mapRespostas.get(p.id) ?? mapRespostas.get(String(p.id)) ?? '';
          const respHtml = formatRespostaConteudoParaExibir(p.tipo, resp);
          if (p.tipo === 'texto') return `<div class="ficha-ver-resposta-bloco"><div class="ficha-ver-enunciado">${encSafe || ''}</div></div>`;
          const corretasHtml = p.tipo === 'multipla_escolha' && Array.isArray(p.opcoes_corretas) && p.opcoes_corretas.length ? '<div class="ficha-ver-corretas"><strong>Resposta(s) correta(s):</strong> ' + p.opcoes_corretas.map((t) => escapeHtml(t)).join(', ') + '</div>' : '';
          const resultado = avaliacaoMap.get(p.id) ?? avaliacaoMap.get(String(p.id)) ?? '';
          const resultadoLabel = resultado === 'acertou' ? 'Acertou' : resultado === 'errou' ? 'Errou' : resultado === 'meio_acerto' ? 'Meio acerto' : '';
          const resultadoClass = resultado === 'acertou' ? 'ficha-resultado-acertou' : resultado === 'errou' ? 'ficha-resultado-errou' : resultado === 'meio_acerto' ? 'ficha-resultado-meio' : '';
          const resultadoHtml = resultadoLabel ? `<div class="ficha-ver-resultado-militar ${resultadoClass}"><strong>Avaliação do instrutor:</strong> ${escapeHtml(resultadoLabel)}</div>` : '';
          return `<div class="ficha-ver-resposta-bloco"><div class="ficha-ver-enunciado">${encSafe || ''}</div><div class="ficha-ver-resposta-label">Sua resposta:</div><div class="apostila-conteudo-body">${respHtml}</div>${corretasHtml}${resultadoHtml}</div>`;
        })
        .join('');
      contentEl.classList.remove('apostila-conteudo-body-plain');
    } else {
      const raw = resposta.conteudo || '';
      if (raw.trim() && raw.includes('<')) {
        contentEl.innerHTML = raw;
        contentEl.classList.remove('apostila-conteudo-body-plain');
      } else {
        contentEl.innerHTML = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        contentEl.classList.add('apostila-conteudo-body-plain');
      }
    }
    abrirModal('modal-ficha-minha-resposta');
  } catch (err) {
    showToast(err?.message || 'Erro ao carregar', 'error');
  }
}

async function abrirModalFichaRespostas(id) {
  try {
    const ficha = await fetchFicha(id);
    const respostas = await fetchFichaRespostasApi(id);
    window.__lastFichaRespostas = respostas;
    window.__lastFichaFicha = ficha;
    document.getElementById('modal-ficha-respostas-title').textContent = 'Respostas: ' + (ficha.titulo || 'Ficha');
    const listEl = document.getElementById('ficha-respostas-list');
    listEl.dataset.fichaId = id;
    if (!respostas.length) {
      listEl.innerHTML = '<p class="muted">Nenhuma resposta ainda.</p>';
    } else {
      listEl.innerHTML = respostas
        .map((r) => {
          const nome = (r.user && (r.user.global_name || r.user.username)) || '?';
          const statusLabel = r.status === 'aprovado' ? 'Aprovado' : r.status === 'reprovado' ? 'Reprovado' : 'Pendente';
          const statusClass = r.status === 'aprovado' ? 'ficha-status-aprovado' : r.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
          return `
          <div class="ficha-resposta-item" data-resposta-id="${r.id}">
            <span class="ficha-resposta-nome">${escapeHtml(nome)}</span>
            <span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
            <div class="ficha-resposta-actions">
              <button type="button" class="btn-ficha btn-ficha-ver-resposta" data-resposta-id="${r.id}" data-militar="${escapeHtml(nome)}" title="Ver resposta"><i class="fas fa-eye"></i></button>
              ${r.status === 'pendente' ? `<button type="button" class="btn-ficha btn-ficha-aprovar" data-resposta-id="${r.id}" title="Aprovar"><i class="fas fa-check"></i></button><button type="button" class="btn-ficha btn-ficha-reprovar" data-resposta-id="${r.id}" title="Reprovar"><i class="fas fa-times"></i></button>` : ''}
            </div>
          </div>`;
        })
        .join('');
    }
    abrirModal('modal-ficha-respostas');
  } catch (err) {
    showToast(err?.message || 'Erro ao listar respostas', 'error');
  }
}

document.getElementById('registros-bo-list')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('.registro-item-delete');
  if (!btn) return;
  const id = btn.dataset.deleteId;
  if (!id) return;
  e.preventDefault();
  if (!confirm('Excluir este B.O?')) return;
  try {
    const registros = await deleteRegistroBo(id);
    renderRegistrosList('registros-bo-list', registros, canGerenciamento(), 'Excluir B.O');
    showToast('B.O excluído.');
  } catch (err) {
    showToast(err?.message || 'Erro ao excluir B.O', 'error');
  }
});

document.getElementById('registros-apreensao-list')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('.registro-item-delete');
  if (!btn) return;
  const id = btn.dataset.deleteId;
  if (!id) return;
  e.preventDefault();
  if (!confirm('Excluir este registro de apreensão?')) return;
  try {
    const registros = await deleteRegistroApreensao(id);
    renderRegistrosList('registros-apreensao-list', registros, canGerenciamento(), 'Excluir apreensão');
    showToast('Registro de apreensão excluído.');
  } catch (err) {
    showToast(err?.message || 'Erro ao excluir registro de apreensão', 'error');
  }
});

let sessionTimerInterval = null;
const SESSION_STORAGE_KEY = 'sessionStartedAt';

function formatSessionDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

function updateSessionTimerDisplay() {
  const wrap = document.getElementById('session-timer-wrap');
  const textEl = document.getElementById('session-timer-text');
  if (!wrap || !textEl) return;
  const started = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!started) return;
  const elapsed = Date.now() - parseInt(started, 10);
  textEl.textContent = `Tempo de sessão: ${formatSessionDuration(elapsed)}`;
}

function startSessionTimer() {
  if (sessionTimerInterval) {
    clearInterval(sessionTimerInterval);
    sessionTimerInterval = null;
  }
  if (!sessionStorage.getItem(SESSION_STORAGE_KEY)) {
    sessionStorage.setItem(SESSION_STORAGE_KEY, String(Date.now()));
  }
  const wrap = document.getElementById('session-timer-wrap');
  if (wrap) {
    wrap.classList.remove('hidden');
    updateSessionTimerDisplay();
    sessionTimerInterval = setInterval(updateSessionTimerDisplay, 1000);
  }
}

function stopSessionTimer() {
  if (sessionTimerInterval) {
    clearInterval(sessionTimerInterval);
    sessionTimerInterval = null;
  }
  const wrap = document.getElementById('session-timer-wrap');
  if (wrap) wrap.classList.add('hidden');
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

function renderAuthArea(user) {
  const area = document.getElementById('auth-area');
  if (!user) {
    stopSessionTimer();
    area.innerHTML = '';
    return;
  }
  const displayName = user.global_name || user.username;
  const createdDate = user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : '';
  area.innerHTML = `
    <div class="user-menu">
      <button type="button" class="btn-avatar-menu" id="btn-avatar-menu" title="${displayName}">
        ${user.avatar ? `<img src="${user.avatar}" alt="${displayName}">` : '<i class="fas fa-user"></i>'}
      </button>
      <div id="user-dropdown" class="user-dropdown hidden">
        <div class="user-dropdown-profile">
          <div class="user-dropdown-avatar">
            ${user.avatar ? `<img src="${user.avatar}" alt="${displayName}">` : '<i class="fas fa-user"></i>'}
          </div>
          <div class="user-dropdown-details">
            <span class="user-dropdown-name">${displayName}</span>
            <span class="user-dropdown-tag">@${user.username}</span>
            ${user.discord_id ? `<span class="user-dropdown-id">ID: ${user.discord_id}</span>` : ''}
            ${createdDate ? `<span class="user-dropdown-created">Conectado em ${createdDate}</span>` : ''}
          </div>
          <a href="${API}/auth/logout" class="btn btn-logout">Sair</a>
        </div>
      </div>
    </div>
  `;
  startSessionTimer();
  document.getElementById('btn-avatar-menu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const dropdown = document.getElementById('user-dropdown');
    dropdown?.classList.toggle('hidden');
  });
}

function renderProfileInfo(user) {
  const el = document.getElementById('profile-info');
  if (!el || !user) return;
  const displayName = user.global_name || user.username;
  const tag = user.discriminator && user.discriminator !== '0' ? `#${user.discriminator}` : '';
  el.innerHTML = `
    <div class="profile-avatar">
      ${user.avatar ? `<img src="${user.avatar}" alt="${displayName}">` : '<i class="fas fa-user fa-2x"></i>'}
    </div>
    <div class="profile-details">
      <p><strong>${displayName}${tag}</strong></p>
      ${user.username !== displayName ? `<p class="profile-username">@${user.username}</p>` : ''}
      <p class="profile-discord-id">ID: ${user.discord_id}</p>
      ${user.created_at ? `<p class="profile-created">Conectado em ${new Date(user.created_at).toLocaleDateString('pt-BR')}</p>` : ''}
    </div>
  `;
}

function renderCadastroComExoneracao(user) {
  const block = document.getElementById('cadastro-exoneracao-block');
  const title = document.getElementById('modalCadastroTitle');
  const subtitle = document.querySelector('.modal-cadastro-subtitle');
  if (!block) return;
  if (!user || !user.exoneracao_motivo) {
    block.classList.add('hidden');
    block.innerHTML = '';
    if (title) title.textContent = 'Complete seu cadastro';
    if (subtitle) subtitle.textContent = 'Preencha suas informações. O cadastro ficará pendente até aprovação do administrador.';
    return;
  }
  block.classList.remove('hidden');
  block.innerHTML = `
    <div class="exoneracao-anterior">
      <h3><i class="fas fa-exclamation-triangle"></i> Exoneração anterior</h3>
      <p class="exoneracao-motivo"><strong>Motivo:</strong> ${user.exoneracao_motivo}</p>
      ${user.exoneracao_foto ? `<div class="exoneracao-foto"><img src="${user.exoneracao_foto}" alt="Foto da exoneração"></div>` : ''}
      <p class="exoneracao-aviso">Você deve refazer o cadastro para solicitar nova aprovação.</p>
    </div>
  `;
  if (title) title.textContent = 'Novo cadastro – Exoneração anterior';
  if (subtitle) subtitle.textContent = 'Refaça seu cadastro. O administrador avaliará sua solicitação.';
  const nomeInput = document.getElementById('cadastro-nome');
  const matriculaInput = document.getElementById('cadastro-matricula');
  const unidadeInput = document.getElementById('cadastro-unidade');
  if (nomeInput && user.nome) nomeInput.value = user.nome;
  if (matriculaInput && user.matricula) matriculaInput.value = user.matricula;
  if (unidadeInput && user.unidade) unidadeInput.value = user.unidade;
}

function abrirModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function fecharModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('hidden');
  }
}

function renderLoginPrompt() {
  document.getElementById('pagina-inicial').classList.remove('hidden');
  document.getElementById('modal-login').classList.add('hidden');
  document.getElementById('dashboard').classList.add('hidden');
}

const SECOES_PENAL = ['relatorios', 'apreensoes'];
const SECOES_REGISTROS = ['registros-bo', 'registros-apreensao'];
const SECOES_CURSOS = ['cursos-apostila', 'cursos-ficha', 'cursos-conclusao'];

const TODAS_SECOES_PAINEL = [
  'inicial', 'relatorios', 'apreensoes', 'registros-bo', 'registros-apreensao',
  'cursos-apostila', 'cursos-ficha', 'cursos-conclusao', 'regulamento'
];

function mostrarSecaoPainel(sec) {
  if (SECOES_PENAL.includes(sec) && !canPreencherBoApreensoes()) {
    mostrarSecaoPainel('inicial');
    showToast('Seu cargo não está autorizado a preencher B.O e Apreensões.', 'error');
    return;
  }
  TODAS_SECOES_PAINEL.forEach((s) => {
    const el = document.getElementById('section-' + s);
    if (el) {
      el.classList.add('hidden');
      el.style.display = 'none';
    }
  });
  const target = document.getElementById('section-' + sec);
  if (target) {
    target.classList.remove('hidden');
    target.style.display = 'flex';
  }
  document.querySelectorAll('#sidebar-main .sidebar-item[data-section]').forEach((el) => {
    el.classList.toggle('active', el.dataset.section === sec);
  });
  document.querySelectorAll('#sidebar-main .sidebar-sub-item').forEach((el) => {
    el.classList.toggle('active', el.dataset.section === sec);
  });
  const groupPenal = document.getElementById('sidebar-group-penal');
  if (groupPenal) {
    groupPenal.classList.toggle('open', SECOES_PENAL.includes(sec));
  }
  const groupRegistros = document.getElementById('sidebar-group-registros');
  if (groupRegistros) {
    groupRegistros.classList.toggle('open', SECOES_REGISTROS.includes(sec));
  }
  const groupCursos = document.getElementById('sidebar-group-cursos');
  if (groupCursos) {
    groupCursos.classList.toggle('open', SECOES_CURSOS.includes(sec));
  }
  if (sec === 'inicial') renderInicialContent();
  if (SECOES_REGISTROS.includes(sec)) loadRegistrosSecao(sec);
  if (sec === 'cursos-apostila') renderApostilasList();
  if (sec === 'cursos-ficha') renderFichasList();
  if (sec === 'cursos-conclusao') renderConclusaoContent();
  if (sec === 'regulamento') renderRegulamentoContent();
}

function canEnviarAviso() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.enviar_aviso === true;
}

function canVerPainelMilitares() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.ver_painel_militares === true;
}

function canPreencherBoApreensoes() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.preencher_bo_apreensoes === true;
}

function canVerMenuPenal() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.ver_menu_penal === true;
}

function canVerMenuRegistros() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.ver_menu_registros === true;
}

function canDiretorInstrucao() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.diretor_instrucao === true;
}

function canInstrutor() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  if (currentUser.acoes_autorizadas === null) return true;
  return currentUser.acoes_autorizadas?.instrutor === true;
}

function canGerenciamento() {
  if (!currentUser) return false;
  if (currentUser.is_admin) return true;
  const acoes = currentUser.acoes_autorizadas;
  if (acoes === null) return true;
  return typeof acoes === 'object' && Boolean(acoes.gerenciamento);
}

function aplicarVisibilidadePenal() {
  const groupPenal = document.getElementById('sidebar-group-penal');
  if (groupPenal) groupPenal.style.display = canVerMenuPenal() ? '' : 'none';
}

function aplicarVisibilidadeRegistros() {
  const groupRegistros = document.getElementById('sidebar-group-registros');
  if (groupRegistros) groupRegistros.style.display = canVerMenuRegistros() ? '' : 'none';
}

async function renderInicialContent() {
  const formWrap = document.querySelector('.mural-aviso-form');
  if (formWrap) formWrap.style.display = canEnviarAviso() ? '' : 'none';
  const militaresCard = document.querySelector('.militares-home-card');
  if (militaresCard) militaresCard.style.display = canVerPainelMilitares() ? '' : 'none';
  const avatarEl = document.getElementById('mural-aviso-avatar');
  if (avatarEl && currentUser) {
    avatarEl.src = currentUser.avatar || '';
    avatarEl.alt = currentUser.nome || currentUser.username || '';
    avatarEl.style.display = currentUser.avatar ? '' : 'none';
  }
  try {
    const avisos = await fetchAvisos();
    renderMuralAvisos(avisos);
  } catch {
    const container = document.getElementById('mural-avisos-list');
    if (container) {
      container.innerHTML = '<p class="muted">Erro ao carregar avisos.</p>';
      container.classList.remove('mural-avisos-grid');
    }
  }
  try {
    await renderMilitaresTable('home-militares-table-container');
  } catch (err) {
    const container = document.getElementById('home-militares-table-container');
    if (container) {
      container.innerHTML = `<p class="muted error-msg">${escapeHtml(err?.message || 'Erro ao carregar militares.')}</p>`;
    }
  }
}

function renderDashboard(groups) {
  document.getElementById('pagina-inicial').classList.add('hidden');
  document.getElementById('modal-login').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');

  const reportFormCard = document.getElementById('report-form-card');
  const canFillBo = canPreencherBoApreensoes();

  if (canFillBo && reportFormCard) {
    reportFormCard.classList.remove('hidden');
  } else if (reportFormCard) {
    reportFormCard.classList.add('hidden');
  }

  aplicarVisibilidadePenal();
  aplicarVisibilidadeRegistros();
  initBoNatureza();
  loadBoEquipeMilitares();
  mostrarSecaoPainel('inicial');
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const justConnected = params.get('connected') === '1';
  if (justConnected) {
    window.history.replaceState({}, '', window.location.pathname);
  }

  const data = await fetchUser();
  const user = data?.user ?? null;
  currentUser = user || null;

  renderAuthArea(user);

  if (!user) {
    renderLoginPrompt();
    if (params.get('login') === 'failed') {
      showToast('Falha ao conectar com o Discord. Tente novamente.', 'error');
    }
    return;
  }

  const needsCadastro = !user.nome || !user.matricula || !user.unidade;
  const isPendente = user.cadastro_status === 'pendente' || user.cadastro_status === 'pending';
  const isExonerado = user.cadastro_status === 'exonerado';
  const isAdmin = user.is_admin === true;

  if (isExonerado && !isAdmin) {
    renderDashboard([]);
    renderProfileInfo(user);
    renderCadastroComExoneracao(user);
    abrirModal('modal-cadastro');
    return;
  }

  if (needsCadastro && !isAdmin) {
    renderDashboard([]);
    renderProfileInfo(user);
    renderCadastroComExoneracao(null);
    abrirModal('modal-cadastro');
    return;
  }

  if (isPendente && !isAdmin) {
    renderProfileInfo(user);
    renderDashboard([]);
    const banner = document.createElement('div');
    banner.className = 'cadastro-pendente-banner';
    banner.innerHTML = '<i class="fas fa-clock"></i> Seu cadastro está pendente. Aguarde a aprovação do administrador.';
    const content = document.querySelector('.painel-content');
    if (content) content.insertBefore(banner, content.firstChild);
    return;
  }

  if (justConnected) {
    showToast('Conectado! Suas informações do Discord foram coletadas com sucesso.', 'success');
  }

  renderProfileInfo(user);

  try {
    const { groups } = await fetchGroups();
    renderDashboard(groups);
  } catch {
    renderDashboard([]);
  }

  try {
    await fetch(`${API}/auth/activity/start`, { method: 'POST', credentials: 'include' });
  } catch (_) {}

  aplicarVisibilidadeGerenciador(); /* todos os usuários: mostrar botão Gerenciador se a patente permitir */
  if (user.is_admin) {
    renderPendingUsers(); /* carrega dados para quando abrir o gerenciador */
  }
}

function aplicarVisibilidadeGerenciador() {
  const acoes = currentUser?.acoes_autorizadas;
  const canGerenciamento =
    acoes == null ||
    (typeof acoes === 'object' && Boolean(acoes.gerenciamento));
  const wrap = document.getElementById('btn-gerenciador-wrap');
  if (wrap) wrap.style.display = canGerenciamento ? '' : 'none';
  if (!canGerenciamento) fecharGerenciador();
}

function abrirGerenciador() {
  document.getElementById('sidebar-main')?.classList.add('hidden');
  document.getElementById('sidebar-gerenciador')?.classList.remove('hidden');
  document.querySelector('.painel-content')?.classList.add('hidden');
  document.getElementById('painel-gerenciador')?.classList.remove('hidden');
  mostrarSecaoGerenciador('candidatos');
  renderPendingUsers();
}

function fecharGerenciador() {
  document.getElementById('sidebar-main')?.classList.remove('hidden');
  document.getElementById('sidebar-gerenciador')?.classList.add('hidden');
  document.querySelector('.painel-content')?.classList.remove('hidden');
  document.getElementById('painel-gerenciador')?.classList.add('hidden');
}

function mostrarSecaoGerenciador(secao) {
  document.querySelectorAll('.gerenciador-section').forEach((el) => el.classList.add('hidden'));
  document.querySelectorAll('.sidebar-gerenciador .sidebar-item').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById(`section-gerenciador-${secao}`);
  const navItem = document.querySelector(`.sidebar-gerenciador [data-gerenciador="${secao}"]`);
  if (target) target.classList.remove('hidden');
  if (navItem) navItem.classList.add('active');
  if (secao === 'militares') renderMilitaresTable();
  if (secao === 'patentes') renderPatentesList();
  if (secao === 'punicoes') renderPunicoesSection();
  if (secao === 'registro') renderRegistroEletronico();
  if (secao === 'logs') renderLogsList();
}

async function renderMilitaresTable(containerId) {
  const id = containerId || 'militares-table-container';
  const container = document.getElementById(id);
  if (!container) return;
  try {
    const auth = currentUser?.acoes_autorizadas;
    const authAllowAll = !auth || typeof auth !== 'object';
    const isHomePanel = id === 'home-militares-table-container';
    window.__militaresPanelType = isHomePanel ? 'painel' : 'admin';
    let users = isHomePanel ? await fetchApprovedUsersForPainel() : await fetchApprovedUsers();
    if (!Array.isArray(users)) users = [];
    users = [...users].sort((a, b) => ordemPatente(a?.posto_grad) - ordemPatente(b?.posto_grad));
    if (!users.length) {
      container.innerHTML = '<p class="muted">Nenhum militar aprovado no momento.</p>';
      return;
    }
    const b = (cls, title, icon) => `<button type="button" class="btn-acao ${cls}" title="${title}" data-user-id="{{USER_ID}}"><i class="fas ${icon}"></i></button>`;
    const acoesHtml = (userId) => {
      let html = b('btn-acao-view', 'Ver atividade', 'fa-eye');
      html += b('btn-acao-cursos', 'Editar cursos', 'fa-tags');
      if (authAllowAll || auth.advertencia) html += b('btn-acao-warn', 'Advertências', 'fa-exclamation-triangle');
      if (authAllowAll || auth.promocao) html += b('btn-acao-up', 'Promover', 'fa-arrow-up');
      if (authAllowAll || auth.rebaixamento) html += b('btn-acao-down', 'Rebaixar', 'fa-arrow-down');
      if (authAllowAll || auth.exoneracao) html += b('btn-acao-delete', 'Exonerar', 'fa-times');
      return html.replace(/\{\{USER_ID\}\}/g, userId);
    };
    container.innerHTML = `
      <table class="militares-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>NOME</th>
            <th>PATENTE</th>
            <th>STATUS</th>
            <th>CURSOS EXECUTADOS</th>
            <th>AÇÕES</th>
          </tr>
        </thead>
        <tbody>
          ${users
            .map(
              (u, i) => {
                const status = getMilitarStatus(u);
                const tags = Array.isArray(u.cursos_tags) ? u.cursos_tags : [];
                const tagsHtml = tags.length ? tags.map((t) => `<span class="cursos-tag">${escapeHtml(String(t).trim())}</span>`).join(' ') : '<span class="muted">—</span>';
                return `
            <tr data-user-id="${u.id}">
              <td>${u.matricula || u.id}</td>
              <td>${u.nome || u.username}</td>
              <td>${u.posto_grad || '—'}</td>
              <td><span class="status-badge status-${status.class}">${status.text}</span></td>
              <td class="cursos-tags-cell">${tagsHtml}</td>
              <td class="acoes-cell">
                ${acoesHtml(u.id)}
              </td>
            </tr>
          `;
              }
            )
            .join('')}
        </tbody>
      </table>
    `;
    bindMilitaresActions(container, users);
  } catch (e) {
    container.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar militares.'}</p>
      <p class="muted" style="margin-top:0.5rem;font-size:0.85rem;">Dica: use o mesmo endereço (localhost ou 127.0.0.1) para login e navegação.</p>`;
  }
}

function abrirModalCursosTags(userId, user) {
  document.getElementById('cursos-tags-user-id').value = String(userId);
  const tags = Array.isArray(user?.cursos_tags) ? user.cursos_tags : [];
  document.getElementById('cursos-tags-input').value = tags.join('\n');
  abrirModal('modal-cursos-tags');
}

async function abrirModalAdvertencia(userId, nomeMilitar) {
  const modal = document.getElementById('modal-advertencia');
  const selectModelo = document.getElementById('advertencia-modelo');
  const inputUserId = document.getElementById('advertencia-user-id');
  const inputMotivo = document.getElementById('advertencia-motivo');
  const inputFoto = document.getElementById('advertencia-foto');
  if (!modal || !selectModelo || !inputUserId) return;
  inputUserId.value = String(userId);
  if (inputMotivo) inputMotivo.value = '';
  if (inputFoto) inputFoto.value = '';
  try {
    const modelos = await fetchModelosPunicoes();
    selectModelo.innerHTML = '<option value="">Selecione...</option>' + modelos.map((m) => `<option value="${m.id}">${escapeHtml(m.nome)}</option>`).join('');
    abrirModal('modal-advertencia');
  } catch (e) {
    showToast(e?.message || 'Erro ao carregar modelos', 'error');
  }
}

function abrirModalExonerar(userId, nomeMilitar) {
  const modal = document.getElementById('modal-exonerar');
  const inputUserId = document.getElementById('exonerar-user-id');
  const textareaMotivo = document.getElementById('exonerar-motivo');
  const inputFoto = document.getElementById('exonerar-foto');
  if (modal && inputUserId) {
    inputUserId.value = String(userId);
    if (textareaMotivo) textareaMotivo.value = '';
    if (inputFoto) inputFoto.value = '';
    abrirModal('modal-exonerar');
  }
}

async function abrirModalAtividadeMilitar(user) {
  const body = document.getElementById('modal-atividade-body');
  if (!body) return;
  const status = getMilitarStatus(user);
  const vistoPorUltimo = user.last_activity ? formatLastSeen(user.last_activity) : formatLastSeen(user.updated_at);
  body.innerHTML = `
    <div class="atividade-info">
      <p><strong>Nome:</strong> ${escapeHtml(user.nome || user.username || '—')}</p>
      <p><strong>Matrícula:</strong> ${escapeHtml(user.matricula || '—')}</p>
      <p><strong>Unidade:</strong> ${escapeHtml(user.unidade || '—')}</p>
      <p><strong>Patente:</strong> ${escapeHtml(user.posto_grad || '—')}</p>
      <p><strong>Status:</strong> ${escapeHtml(status.text)}</p>
      <p><strong>Visto por último:</strong> ${escapeHtml(vistoPorUltimo)}</p>
    </div>
    <div class="atividade-loading muted">Carregando punições, tempo online e relatórios...</div>
  `;
  abrirModal('modal-atividade');

  const searchMilitar = (user.nome || user.matricula || user.username || '').trim();
  let punicoes = [];
  let registros = [];
  let reports = [];
  try {
    const [punicoesRes, registrosRes, reportsRes] = await Promise.all([
      searchMilitar ? fetchPunicoesAplicadas(searchMilitar) : Promise.resolve([]),
      fetchRegistroEletronico(),
      fetchReportsByUser(user.id),
    ]);
    punicoes = punicoesRes.filter((p) => p.user_id === user.id);
    registros = registrosRes;
    reports = reportsRes;
  } catch (e) {
    body.querySelector('.atividade-loading')?.replaceWith(`<p class="muted error-msg">${escapeHtml(e?.message || 'Erro ao carregar dados.')}</p>`);
    return;
  }

  const registro = registros.find((r) => r.id === user.id);
  const tempoOnline = registro ? (registro.tempo_ativo_formatado || '—') : '—';
  const ultimaAtividadeRegistro = registro?.ultima_atividade ? formatRegistroData(registro.ultima_atividade) : '—';

  const htmlPunicoes =
    punicoes.length === 0
      ? '<p class="muted">Nenhuma punição registrada.</p>'
      : `
    <ul class="atividade-lista">
      ${punicoes
        .map(
          (p) => `
        <li>
          <strong>${escapeHtml(p.modelo_nome || '—')}</strong>
          ${p.data ? ` — ${escapeHtml(formatRegistroData(p.data))}` : ''}
          ${p.motivo ? `<br><span class="muted">${escapeHtml(p.motivo)}</span>` : ''}
          ${p.aplicado_por_nome ? `<br><span class="muted">Aplicado por: ${escapeHtml(p.aplicado_por_nome)}</span>` : ''}
        </li>
      `
        )
        .join('')}
    </ul>`;

  const htmlReports =
    reports.length === 0
      ? '<p class="muted">Nenhum relatório de prisão enviado.</p>'
      : `
    <ul class="atividade-lista">
      ${reports
        .map(
          (r) => {
            const preview = (r.content || '').slice(0, 120);
            const more = (r.content || '').length > 120 ? '…' : '';
            return `
        <li>
          <strong>${escapeHtml(r.group_name || '—')}</strong> — ${escapeHtml(formatRegistroData(r.created_at))}
          <br><span class="atividade-report-content">${escapeHtml(preview)}${more}</span>
        </li>`;
          }
        )
        .join('')}
    </ul>`;

  body.innerHTML = `
    <div class="atividade-info">
      <p><strong>Nome:</strong> ${escapeHtml(user.nome || user.username || '—')}</p>
      <p><strong>Matrícula:</strong> ${escapeHtml(user.matricula || '—')}</p>
      <p><strong>Unidade:</strong> ${escapeHtml(user.unidade || '—')}</p>
      <p><strong>Patente:</strong> ${escapeHtml(user.posto_grad || '—')}</p>
      <p><strong>Status:</strong> ${escapeHtml(status.text)}</p>
      <p><strong>Visto por último:</strong> ${escapeHtml(vistoPorUltimo)}</p>
    </div>
    <div class="atividade-secao">
      <h3>Tempo online</h3>
      <p><strong>Tempo ativo no painel:</strong> ${escapeHtml(tempoOnline)}</p>
      ${ultimaAtividadeRegistro !== '—' ? `<p><strong>Última atividade:</strong> ${escapeHtml(ultimaAtividadeRegistro)}</p>` : ''}
    </div>
    <div class="atividade-secao">
      <h3>Punições</h3>
      ${htmlPunicoes}
    </div>
    <div class="atividade-secao">
      <h3>Relatórios de prisões</h3>
      ${htmlReports}
    </div>
  `;
}

function bindMilitaresActions(container, users) {
  if (!container || !Array.isArray(users)) return;
  if (container._militaresClickHandler) {
    container.removeEventListener('click', container._militaresClickHandler);
  }
  const userMap = new Map(users.map((u) => [String(u.id), u]));

  const handler = async (e) => {
    const btn = e.target.closest('.btn-acao');
    if (!btn || !btn.dataset.userId) return;
    const userId = parseInt(btn.dataset.userId, 10);
    const user = userMap.get(String(userId));
    if (!user) return;

    if (btn.classList.contains('btn-acao-cursos')) {
      abrirModalCursosTags(userId, user);
      return;
    }

    if (btn.classList.contains('btn-acao-warn')) {
      abrirModalAdvertencia(userId, user.nome || user.username);
      return;
    }

    if (btn.classList.contains('btn-acao-view')) {
      await abrirModalAtividadeMilitar(user);
      return;
    }

    if (btn.classList.contains('btn-acao-delete')) {
      abrirModalExonerar(userId, user.nome || user.username);
      return;
    }

    if (btn.classList.contains('btn-acao-up') || btn.classList.contains('btn-acao-down')) {
      try {
        btn.disabled = true;
        const patentes = await fetchPatentes();
        if (!patentes || !patentes.length) {
          showToast('Cadastre patentes em "Patentes" antes de promover/rebaixar.', 'error');
          btn.disabled = false;
          return;
        }
        const currentNome = (user.posto_grad || '').trim().toLowerCase();
        const idx = patentes.findIndex((p) => (p.nome || '').trim().toLowerCase() === currentNome);
        let newPatente = null;
        if (btn.classList.contains('btn-acao-up')) {
          if (idx > 0) newPatente = patentes[idx - 1].nome;
          else if (idx === -1 && patentes.length) newPatente = patentes[patentes.length - 1].nome;
          else if (idx === 0) {
            showToast('Este militar já está no topo da hierarquia.', 'info');
            btn.disabled = false;
            return;
          }
        } else {
          if (idx >= 0 && idx < patentes.length - 1) newPatente = patentes[idx + 1].nome;
          else {
            showToast(idx === -1 ? 'Militar ainda não possui patente.' : 'Este militar já está no último nível da hierarquia.', 'info');
            btn.disabled = false;
            return;
          }
        }
        if (newPatente) {
          const tipoAlteracao = btn.classList.contains('btn-acao-up') ? 'promocao' : 'rebaixamento';
          await updateUserPostoGrad(userId, newPatente, tipoAlteracao);
          showToast(btn.classList.contains('btn-acao-up') ? 'Militar promovido!' : 'Militar rebaixado.');
          renderMilitaresTable();
        }
      } catch (err) {
        showToast(err.message || 'Erro ao atualizar patente', 'error');
      } finally {
        btn.disabled = false;
      }
    }
  };
  container._militaresClickHandler = handler;
  container.addEventListener('click', handler);
}

async function renderPendingUsers() {
  const list = document.getElementById('pending-users-list');
  if (!list) return;
  try {
    const users = await fetchPendingUsers();
    if (!users.length) {
      list.innerHTML = '<p class="muted">Nenhum cadastro pendente.</p>';
      return;
    }
    list.innerHTML = users
      .map(
        (u) => `
      <div class="pending-user-card" data-user-id="${u.id}">
        ${u.avatar ? `<img src="${u.avatar}" alt="">` : '<i class="fas fa-user" style="width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:#2a2a35;border-radius:50%;"></i>'}
        <div class="pending-user-info">
          <strong>${u.nome || u.username}</strong>
          <span>@${u.username} • Matrícula: ${u.matricula} • ${u.unidade}</span>
        </div>
        ${(currentUser?.acoes_autorizadas == null || currentUser?.acoes_autorizadas?.aceitar_candidato) ? `<button type="button" class="btn-approve" data-user-id="${u.id}">Aprovar</button>` : ''}
      </div>
    `
      )
      .join('');
    list.querySelectorAll('.btn-approve').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = parseInt(btn.dataset.userId, 10);
        try {
          btn.disabled = true;
          await approveUserById(id);
          showToast('Cadastro aprovado!');
          renderPendingUsers();
        } catch (e) {
          showToast(e.message || 'Erro ao aprovar', 'error');
        } finally {
          btn.disabled = false;
        }
      });
    });
  } catch {
    list.innerHTML = '<p class="muted">Erro ao carregar cadastros pendentes.</p>';
  }
}

function normalizarPatenteNome(n) {
  return (n || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

async function updatePatenteAcoes(id, acoes) {
  const res = await fetch(`${API}/api/admin/patentes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ acoes_autorizadas: acoes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao salvar permissões');
  return data.patente;
}

async function renderPatentesList() {
  const list = document.getElementById('patentes-list');
  const avisoEl = document.getElementById('patentes-aviso-cargo');
  if (!list) return;
  try {
    const patentes = await fetchPatentes();
    if (!Array.isArray(patentes) || !patentes.length) {
      list.innerHTML = '<p class="muted">Nenhuma patente cadastrada. Crie uma acima.</p>';
      if (avisoEl) avisoEl.textContent = '';
      return;
    }
    const cargoMaisAlto = patentes[0];
    const userCargo = normalizarPatenteNome(currentUser?.posto_grad);
    const nomeCargoMaisAlto = normalizarPatenteNome(cargoMaisAlto?.nome);
    const podeAutorizar = userCargo && userCargo === nomeCargoMaisAlto;
    if (avisoEl) {
      avisoEl.textContent = podeAutorizar
        ? ''
        : 'Apenas o cargo mais alto pode autorizar as ações de cada patente.';
      avisoEl.className = podeAutorizar ? 'patentes-aviso-cargo' : 'patentes-aviso-cargo patentes-aviso-cargo-info';
    }
    list.innerHTML = patentes
      .map(
        (p, i) => {
          const btnAutorizar = podeAutorizar
            ? `<button type="button" class="btn-patente btn-autorizar" title="Autorizar ações" data-id="${p.id}" data-nome="${escapeHtml(p.nome)}"><i class="fas fa-key"></i></button>`
            : '';
          return `
      <div class="patente-item" data-id="${p.id}">
        <span class="patente-ordem">${i + 1}.</span>
        <span class="patente-nome">${escapeHtml(p.nome)}</span>
        <div class="patente-actions">
          ${btnAutorizar}
          <button type="button" class="btn-patente btn-rename" title="Renomear" data-id="${p.id}"><i class="fas fa-edit"></i></button>
          <button type="button" class="btn-patente btn-move-up" title="Subir" data-id="${p.id}" data-index="${i}" ${i === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
          <button type="button" class="btn-patente btn-move-down" title="Descer" data-id="${p.id}" data-index="${i}" ${i === patentes.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
          <button type="button" class="btn-patente btn-delete" title="Excluir" data-id="${p.id}"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `;
        }
      )
      .join('');
    bindPatentesEvents(patentes);
  } catch (e) {
    list.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar patentes.'}</p>`;
    if (avisoEl) avisoEl.textContent = '';
  }
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function bindPatentesEvents(patentes) {
  const patentesMap = new Map((patentes || []).map((p) => [String(p.id), p]));
  document.querySelectorAll('.patente-item .btn-autorizar').forEach((btn) => {
    btn.onclick = () => {
      const id = parseInt(btn.dataset.id, 10);
      const nome = btn.dataset.nome || '';
      const p = patentesMap.get(String(id));
      const acoes = (p && p.acoes_autorizadas) || {};
      document.getElementById('auth-patente-id').value = id;
      document.getElementById('modal-autorizar-title').textContent = `Autorizar ações: ${nome}`;
      const set = (elId, val) => {
        const el = document.getElementById(elId);
        if (el) el.checked = !!val;
      };
      set('auth-gerenciamento', acoes.gerenciamento);
      set('auth-aceitar-candidato', acoes.aceitar_candidato);
      set('auth-promocao', acoes.promocao);
      set('auth-rebaixamento', acoes.rebaixamento);
      set('auth-advertencia', acoes.advertencia);
      set('auth-exoneracao', acoes.exoneracao);
      set('auth-enviar-aviso', acoes.enviar_aviso);
      set('auth-ver-painel-militares', acoes.ver_painel_militares);
      set('auth-preencher-bo-apreensoes', acoes.preencher_bo_apreensoes);
      set('auth-ver-menu-penal', acoes.ver_menu_penal);
      set('auth-ver-menu-registros', acoes.ver_menu_registros);
      set('auth-diretor-instrucao', acoes.diretor_instrucao);
      set('auth-instrutor', acoes.instrutor);
      abrirModal('modal-autorizar-acoes');
    };
  });
  document.querySelectorAll('.patente-item .btn-rename').forEach((btn) => {
    btn.onclick = () => {
      const id = parseInt(btn.dataset.id, 10);
      const item = btn.closest('.patente-item');
      const nomeEl = item?.querySelector('.patente-nome');
      const nomeAtual = nomeEl?.textContent || '';
      const novo = prompt('Novo nome da patente:', nomeAtual);
      if (novo != null && novo.trim()) {
        updatePatente(id, novo.trim())
          .then(() => {
            showToast('Patente renomeada!');
            renderPatentesList();
          })
          .catch((e) => showToast(e?.message || 'Erro', 'error'));
      }
    };
  });

  document.querySelectorAll('.patente-item .btn-move-up').forEach((btn) => {
    btn.onclick = async () => {
      const list = document.getElementById('patentes-list');
      const items = [...list.querySelectorAll('.patente-item')];
      const idx = items.findIndex((el) => parseInt(el.dataset.id, 10) === parseInt(btn.dataset.id, 10));
      if (idx <= 0) return;
      const ids = items.map((el) => parseInt(el.dataset.id, 10));
      [ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]];
      try {
        await reorderPatentes(ids);
        showToast('Ordem atualizada');
        renderPatentesList();
      } catch (e) {
        showToast(e?.message || 'Erro', 'error');
      }
    };
  });

  document.querySelectorAll('.patente-item .btn-move-down').forEach((btn) => {
    btn.onclick = async () => {
      const list = document.getElementById('patentes-list');
      const items = [...list.querySelectorAll('.patente-item')];
      const idx = items.findIndex((el) => parseInt(el.dataset.id, 10) === parseInt(btn.dataset.id, 10));
      if (idx < 0 || idx >= items.length - 1) return;
      const ids = items.map((el) => parseInt(el.dataset.id, 10));
      [ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]];
      try {
        await reorderPatentes(ids);
        showToast('Ordem atualizada');
        renderPatentesList();
      } catch (e) {
        showToast(e?.message || 'Erro', 'error');
      }
    };
  });

  document.querySelectorAll('.patente-item .btn-delete').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('Excluir esta patente?')) return;
      const id = parseInt(btn.dataset.id, 10);
      try {
        await deletePatente(id);
        showToast('Patente excluída');
        renderPatentesList();
      } catch (e) {
        showToast(e?.message || 'Erro', 'error');
      }
    };
  });
}

async function renderPunicoesSection() {
  await renderModelosPunicoesList();
  await renderPunicoesAplicadasList();
}

async function renderModelosPunicoesList() {
  const list = document.getElementById('modelos-punicoes-list');
  if (!list) return;
  try {
    const modelos = await fetchModelosPunicoes();
    list.innerHTML = modelos.length
      ? modelos
          .map(
            (m) => `
          <div class="modelo-punicao-item" data-id="${m.id}">
            <span class="modelo-punicao-nome">${escapeHtml(m.nome)}</span>
            <button type="button" class="btn-delete btn-delete-modelo" data-id="${m.id}" title="Excluir"><i class="fas fa-times"></i></button>
          </div>
        `
          )
          .join('')
      : '<p class="muted">Nenhum modelo cadastrado. Adicione um modelo acima.</p>';
    list.querySelectorAll('.btn-delete-modelo').forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm('Excluir este modelo?')) return;
        const id = parseInt(btn.dataset.id, 10);
        try {
          await deleteModeloPunicao(id);
          showToast('Modelo removido');
          renderPunicoesSection();
        } catch (e) {
          showToast(e?.message || 'Erro', 'error');
        }
      };
    });
  } catch (e) {
    list.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar modelos.'}</p>`;
  }
}

async function renderPunicoesAplicadasList() {
  const list = document.getElementById('punicoes-aplicadas-list');
  const searchInput = document.getElementById('punicoes-search-militar');
  if (!list) return;
  const q = searchInput?.value?.trim() || '';
  try {
    const punicoes = await fetchPunicoesAplicadas(q);
    list.innerHTML = punicoes.length
      ? `
        <table class="punicoes-table">
          <thead>
            <tr>
              <th>MILITAR</th>
              <th>MATRÍCULA</th>
              <th>MODELO</th>
              <th>DATA</th>
              <th>HORA</th>
              <th>APLICADO POR</th>
              <th>PRINT</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${punicoes
              .map(
                (p) => {
                  const dt = p.created_at || p.data;
                  const dataStr = dt ? new Date(dt).toLocaleDateString('pt-BR') : '—';
                  const horaStr = dt ? new Date(dt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '—';
                  const motivoHtml = p.motivo ? `<span class="punicao-tooltip-box">${escapeHtml(String(p.motivo))}</span>` : '';
                  const printBtn = p.foto
                    ? `<button type="button" class="btn-print-punicao" data-punicao-id="${p.id}" title="Ver print"><i class="fas fa-image"></i></button>`
                    : '—';
                  return `
              <tr data-punicao-id="${p.id}">
                <td>${escapeHtml(p.militar_nome)}</td>
                <td>${escapeHtml(p.militar_matricula)}</td>
                <td class="punicao-modelo-cell">${escapeHtml(p.modelo_nome)}${motivoHtml}</td>
                <td>${dataStr}</td>
                <td>${horaStr}</td>
                <td>${escapeHtml(p.aplicado_por_nome || '—')}</td>
                <td>${printBtn}</td>
                <td><button type="button" class="btn-delete-punicao" data-id="${p.id}" title="Excluir"><i class="fas fa-times"></i></button></td>
              </tr>
            `;
                }
              )
              .join('')}
          </tbody>
        </table>
      `
      : q
        ? '<p class="muted">Nenhuma punição encontrada para este militar.</p>'
        : '<p class="muted">Nenhuma punição aplicada. Use o botão "Advertências" na lista de Militares para aplicar punições.</p>';
    if (punicoes.length) {
      const fotoMap = {};
      punicoes.forEach((p) => { if (p.foto) fotoMap[p.id] = p.foto; });
      list._punicoesFotoMap = fotoMap;
      if (list._punicoesClickHandler) list.removeEventListener('click', list._punicoesClickHandler);
      list._punicoesClickHandler = handlePunicoesListClick;
      list.addEventListener('click', handlePunicoesListClick);
    }
  } catch (e) {
    list.innerHTML = `<p class="muted error-msg">${e?.message || 'Erro ao carregar punições.'}</p>`;
  }
}

function handlePunicoesListClick(e) {
  const list = document.getElementById('punicoes-aplicadas-list');
  if (!list) return;
  const printBtn = e.target.closest('.btn-print-punicao');
  if (printBtn) {
    const id = parseInt(printBtn.dataset.punicaoId, 10);
    const foto = list._punicoesFotoMap?.[id];
    if (foto) {
      const body = document.getElementById('modal-print-body');
      if (body) {
        body.innerHTML = `<img src="${foto}" alt="Print" class="punicao-print-img">`;
        abrirModal('modal-print');
      }
    }
    return;
  }
  const delBtn = e.target.closest('.btn-delete-punicao');
  if (delBtn) {
    const id = parseInt(delBtn.dataset.id, 10);
    if (confirm('Excluir esta punição?')) {
      deletePunicaoAplicada(id)
        .then(() => {
          showToast('Punição excluída.');
          renderPunicoesSection();
        })
        .catch((err) => showToast(err.message || 'Erro ao excluir', 'error'));
    }
  }
}

document.getElementById('form-advertencia')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = parseInt(document.getElementById('advertencia-user-id')?.value, 10);
  const modeloId = parseInt(document.getElementById('advertencia-modelo')?.value, 10);
  const motivo = document.getElementById('advertencia-motivo')?.value?.trim() || null;
  const inputFoto = document.getElementById('advertencia-foto');
  const fileFoto = inputFoto?.files?.[0];
  if (!userId || isNaN(userId) || !modeloId || isNaN(modeloId)) {
    showToast('Selecione o modelo de punição.', 'error');
    return;
  }
  const btn = document.getElementById('btn-advertencia-confirm');
  if (btn) btn.disabled = true;
  try {
    let fotoBase64 = null;
    if (fileFoto) fotoBase64 = await fileToBase64(fileFoto);
    await aplicarPunicao(userId, modeloId, motivo, fotoBase64);
    fecharModal('modal-advertencia');
    showToast('Punição registrada.');
    renderPunicoesSection();
  } catch (err) {
    showToast(err.message || 'Erro ao registrar', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('form-cursos-tags')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = parseInt(document.getElementById('cursos-tags-user-id')?.value, 10);
  const raw = document.getElementById('cursos-tags-input')?.value?.trim() || '';
  const tags = raw
    .split(/[\n,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!userId || isNaN(userId)) return;
  try {
    await updateUserCursosTags(userId, tags);
    showToast('Cursos/tags atualizados.');
    fecharModal('modal-cursos-tags');
    const containerId = window.__militaresPanelType === 'admin' ? 'militares-table-container' : 'home-militares-table-container';
    renderMilitaresTable(containerId);
  } catch (err) {
    showToast(err?.message || 'Erro ao atualizar', 'error');
  }
});

document.getElementById('form-exonerar')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = parseInt(document.getElementById('exonerar-user-id')?.value, 10);
  const motivo = document.getElementById('exonerar-motivo')?.value?.trim() || '';
  const inputFoto = document.getElementById('exonerar-foto');
  const file = inputFoto?.files?.[0];

  if (!userId || isNaN(userId)) {
    showToast('Erro: usuário não identificado.', 'error');
    return;
  }
  if (!motivo) {
    showToast('Preencha o motivo da exoneração.', 'error');
    return;
  }
  if (!file) {
    showToast('Selecione uma foto.', 'error');
    return;
  }
  const btn = document.getElementById('btn-exonerar-confirm');
  if (btn) btn.disabled = true;
  try {
    const fotoBase64 = await fileToBase64(file);
    await exonerateUser(userId, motivo, fotoBase64);
    fecharModal('modal-exonerar');
    showToast('Usuário exonerado.');
    renderMilitaresTable();
  } catch (err) {
    showToast(err.message || 'Erro ao exonerar', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('form-cadastro')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = document.getElementById('cadastro-nome')?.value?.trim() || '';
  const matricula = document.getElementById('cadastro-matricula')?.value?.trim() || '';
  const unidade = document.getElementById('cadastro-unidade')?.value?.trim() || '';

  if (!nome || !matricula || !unidade) {
    showToast('Preencha todos os campos: Nome, Matrícula e Unidade', 'error');
    return;
  }

  const btn = document.getElementById('btn-enviar-cadastro');
  if (btn) btn.disabled = true;
  try {
    const user = await saveCadastro({ nome, matricula, unidade });
    fecharModal('modal-cadastro');
    showToast('Cadastro enviado! Aguarde a aprovação do administrador.');
    if (user) {
      renderProfileInfo(user);
      renderAuthArea(user);
    }
    window.location.reload();
  } catch (err) {
    showToast(err.message || 'Erro ao enviar cadastro', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

const ARTIGOS_BO = [
  { codigo: 'Art. 0.1', descricao: 'Azaralhamento' },
  { codigo: 'Art. 0.2', descricao: 'Prisão Militar' },
  { codigo: 'Art. 0.3', descricao: 'Prevaricação' },
  { codigo: 'Art. 0.4', descricao: 'Invasão de departamento policial' },
  { codigo: 'Art. 1.1', descricao: 'Homicídio' },
  { codigo: 'Art. 1.2', descricao: 'Tentativa de Homicídio' },
  { codigo: 'Art. 2.1', descricao: 'Lesão Corporal' },
  { codigo: 'Art. 2.2', descricao: 'Sequestro' },
  { codigo: 'Art. 2.3', descricao: 'Cárcere Privado' },
  { codigo: 'Art. 3.1', descricao: 'Furto' },
  { codigo: 'Art. 3.2', descricao: 'Receptação de Veículos' },
  { codigo: 'Art. 3.3', descricao: 'Tentativa de Furto' },
  { codigo: 'Art. 3.4', descricao: 'Furto de Veículos' },
  { codigo: 'Art. 3.5', descricao: 'Invasão de Propriedade' },
  { codigo: 'Art. 3.6', descricao: 'Apropriação indébita' },
  { codigo: 'Art. 4.1', descricao: 'Roubo' },
  { codigo: 'Art. 4.2', descricao: 'Furto a Caixa Eletrônico' },
  { codigo: 'Art. 4.3', descricao: 'Extorsão' },
  { codigo: 'Art. 5.1', descricao: 'Posse de Peças de Armas' },
  { codigo: 'Art. 5.2', descricao: 'Posse de Cápsulas' },
  { codigo: 'Art. 5.3', descricao: 'Tráfico de Armas' },
  { codigo: 'Art. 5.4', descricao: 'Porte de Arma Pesada' },
  { codigo: 'Art. 5.5', descricao: 'Porte de Arma Leve' },
  { codigo: 'Art. 5.6', descricao: 'Posse de Munição (-100)' },
  { codigo: 'Art. 5.7', descricao: 'Posse de Arma Branca' },
  { codigo: 'Art. 5.8', descricao: 'Tráfico de munição (+100)' },
  { codigo: 'Art. 5.9', descricao: 'Tráfico de equipamento balistico' },
  { codigo: 'Art. 6.1', descricao: 'Aviãozinho (6 a 100)' },
  { codigo: 'Art. 6.2', descricao: 'Posse de Componentes Narcóticos' },
  { codigo: 'Art. 6.3', descricao: 'Posse de Drogas (1 a 5)' },
  { codigo: 'Art. 6.4', descricao: 'Tráfico de Drogas (+100)' },
  { codigo: 'Art. 6.5', descricao: 'Associação ao tráfico' },
  { codigo: 'Art. 7.1', descricao: 'Dinheiro Sujo' },
  { codigo: 'Art. 8.1', descricao: 'Falsidade Ideológica' },
  { codigo: 'Art. 8.2', descricao: 'Perjúrio' },
  { codigo: 'Art. 8.3', descricao: 'Formação de Quadrilha' },
  { codigo: 'Art. 8.4', descricao: 'Associação Criminosa' },
  { codigo: 'Art. 8.5', descricao: 'Difamação' },
  { codigo: 'Art. 8.6', descricao: 'Injúria' },
  { codigo: 'Art. 8.7', descricao: 'Calúnia' },
  { codigo: 'Art. 10.0', descricao: 'Posse de Arma em Público' },
  { codigo: 'Art. 10.1', descricao: 'Ameaça' },
  { codigo: 'Art. 10.2', descricao: 'Uso Indevido do 190/192 reincidente' },
  { codigo: 'Art. 10.3', descricao: 'Desobediência 1' },
  { codigo: 'Art. 10.3', descricao: 'Desobediência 2' },
  { codigo: 'Art. 10.3', descricao: 'Desobediência 3' },
  { codigo: 'Art. 10.3', descricao: 'Desobediência 4' },
  { codigo: 'Art. 10.4', descricao: 'Posse de Itens Ilegais' },
  { codigo: 'Art. 10.5', descricao: 'Assédio' },
  { codigo: 'Art. 10.6', descricao: 'Atentado ao Pudor' },
  { codigo: 'Art. 10.7', descricao: 'Suborno' },
  { codigo: 'Art. 10.8', descricao: 'Vandalismo' },
  { codigo: 'Art. 10.8.1', descricao: 'Danos ao patrimônio público' },
  { codigo: 'Art. 10.9', descricao: 'Abuso de Autoridade' },
  { codigo: 'Art. 10.10', descricao: 'Uso de Máscara' },
  { codigo: 'Art. 10.11', descricao: 'Uso de Equipamentos Restritos' },
  { codigo: 'Art. 10.12', descricao: 'Apologia ao Crime' },
  { codigo: 'Art. 10.13', descricao: 'Incitação ao Crime' },
  { codigo: 'Art. 10.14', descricao: 'Falsa comunição de Crime' },
  { codigo: 'Art. 10.15', descricao: 'Vadiagem' },
  { codigo: 'Art. 10.16', descricao: 'Intoxicação pública' },
  { codigo: 'Art. 10.17', descricao: 'Perturbação da ordem' },
  { codigo: 'Art. 10.18', descricao: 'Perturbação do sossego alheio' },
  { codigo: 'Art. 10.19', descricao: 'Omissão de socorro' },
  { codigo: 'Art. 10.20', descricao: 'Tráfico de influência' },
  { codigo: 'Art. 10.21', descricao: 'Obstrução de justiça' },
  { codigo: 'Art. 10.22', descricao: 'Peculato' },
  { codigo: 'Art. 11.1', descricao: 'Tentativa de Fuga' },
  { codigo: 'Art. 11.2', descricao: 'Condução Imprudente' },
  { codigo: 'Art. 11.3', descricao: 'Dirigir na Contra Mão' },
  { codigo: 'Art. 11.4', descricao: 'Alta Velocidade' },
  { codigo: 'Art. 11.5', descricao: 'Poluição Sonora' },
  { codigo: 'Art. 11.6', descricao: 'Corridas Ilegais' },
  { codigo: 'Art. 11.7', descricao: 'Sem capacete' },
  { codigo: 'Art. 11.8', descricao: 'Suspensão veicular alterada' },
  { codigo: 'Art. 12.1', descricao: 'Uso Excessivo de Insulfilm' },
  { codigo: 'Art. 12.2', descricao: 'Veículo Muito Danificado' },
  { codigo: 'Art. 12.3', descricao: 'Veiculo Ilegalmente Estacionado' },
  { codigo: 'Art. 12.4', descricao: 'Homicídio Culposo no Trânsito' },
  { codigo: 'Art. 12.5', descricao: 'Blindagem no pneu' },
  { codigo: 'Art. 15.1.1', descricao: 'Desacato 1' },
  { codigo: 'Art. 15.1.2', descricao: 'Desacato 2' },
  { codigo: 'Art. 15.1.3', descricao: 'Desacato 3' },
  { codigo: 'Art. 15.1.4', descricao: 'Desacato 4' },
  { codigo: 'Art. 15.1.5', descricao: 'Desacato 5' },
  { codigo: 'Art. 15.2', descricao: 'Resistência a Prisão' },
  { codigo: 'Art. 15.3', descricao: 'Réu Reincidente' },
];

let boNaturezaSelected = [];

function initBoNatureza() {
  const searchEl = document.getElementById('bo-natureza-search');
  const dropdownEl = document.getElementById('bo-natureza-dropdown');
  const selectedEl = document.getElementById('bo-natureza-selected');
  const hiddenEl = document.getElementById('bo-natureza');
  if (!searchEl || !dropdownEl || !selectedEl || !hiddenEl) return;

  function updateHidden() {
    hiddenEl.value = boNaturezaSelected.map((a) => `${a.codigo} - ${a.descricao}`).join('; ');
    hiddenEl.removeAttribute('required');
    if (boNaturezaSelected.length) hiddenEl.setAttribute('value', hiddenEl.value);
  }

  function renderSelected() {
    selectedEl.innerHTML = boNaturezaSelected
      .map(
        (a, i) =>
          `<span class="bo-natureza-tag" data-index="${i}">${escapeHtml(a.codigo)} - ${escapeHtml(a.descricao)} <button type="button" class="bo-natureza-tag-remove" data-index="${i}" aria-label="Remover">&times;</button></span>`
      )
      .join('');
    selectedEl.querySelectorAll('.bo-natureza-tag-remove').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const idx = parseInt(btn.dataset.index, 10);
        boNaturezaSelected.splice(idx, 1);
        renderSelected();
        updateHidden();
      });
    });
    updateHidden();
  }

  function isAlreadySelected(a) {
    return boNaturezaSelected.some((s) => s.codigo === a.codigo && s.descricao === a.descricao);
  }

  function filterArtigos(q) {
    const qn = (q || '').toLowerCase().trim();
    if (!qn) return ARTIGOS_BO.filter((a) => !isAlreadySelected(a));
    return ARTIGOS_BO.filter(
      (a) =>
        !isAlreadySelected(a) &&
        (a.codigo.toLowerCase().includes(qn) || a.descricao.toLowerCase().includes(qn))
    );
  }

  function showDropdown(items) {
    if (!items.length) {
      dropdownEl.classList.add('hidden');
      dropdownEl.innerHTML = '<div class="bo-natureza-dropdown-empty">Nenhum artigo encontrado.</div>';
      return;
    }
    dropdownEl.innerHTML = items
      .map(
        (a) =>
          `<div class="bo-natureza-option" role="option" data-codigo="${escapeHtml(a.codigo)}" data-descricao="${escapeHtml(a.descricao)}">${escapeHtml(a.codigo)} - ${escapeHtml(a.descricao)}</div>`
      )
      .join('');
    dropdownEl.classList.remove('hidden');
    dropdownEl.querySelectorAll('.bo-natureza-option').forEach((el) => {
      el.addEventListener('click', () => {
        boNaturezaSelected.push({ codigo: el.dataset.codigo, descricao: el.dataset.descricao });
        renderSelected();
        searchEl.value = '';
        dropdownEl.classList.add('hidden');
      });
    });
  }

  searchEl.addEventListener('focus', () => showDropdown(filterArtigos(searchEl.value)));
  searchEl.addEventListener('input', () => showDropdown(filterArtigos(searchEl.value)));
  searchEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dropdownEl.classList.add('hidden');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.bo-natureza-wrap')) dropdownEl.classList.add('hidden');
  });
  renderSelected();
}

const BO_EQUIPE_IDS = ['bo-equipe-comandante', 'bo-equipe-motorista', 'bo-equipe-patrulheiro1', 'bo-equipe-patrulheiro2'];
const BO_EQUIPE_LABELS = [
  'Patente QRA – Comandante de Equipe',
  'Patente QRA – Motorista',
  'Patente QRA – Patrulheiro',
  'Patente QRA – Patrulheiro',
];

let boEquipeMilitaresList = [];

function filterMilitares(q) {
  const qn = (q || '').toLowerCase().trim();
  if (!qn) return [...boEquipeMilitaresList];
  return boEquipeMilitaresList.filter(
    (u) =>
      (u.nome || '').toLowerCase().includes(qn) ||
      (u.username || '').toLowerCase().includes(qn) ||
      (u.posto_grad || '').toLowerCase().includes(qn)
  );
}

function militarLabel(u) {
  return `${u.nome || u.username || '—'}${u.posto_grad ? ` (${u.posto_grad})` : ''}`;
}

function initBoEquipeCombobox(hiddenId, searchId, dropdownId, selectedId) {
  const hiddenEl = document.getElementById(hiddenId);
  const searchEl = document.getElementById(searchId);
  const dropdownEl = document.getElementById(dropdownId);
  const selectedEl = document.getElementById(selectedId);
  if (!hiddenEl || !searchEl || !dropdownEl || !selectedEl) return;

  function renderSelected() {
    const id = parseInt(hiddenEl.value, 10);
    const u = boEquipeMilitaresList.find((m) => m.id === id);
    if (!u) {
      selectedEl.innerHTML = '';
      return;
    }
    selectedEl.innerHTML = `<span class="bo-equipe-selected-tag">${escapeHtml(militarLabel(u))} <button type="button" class="bo-equipe-selected-clear" aria-label="Limpar">&times;</button></span>`;
    selectedEl.querySelector('.bo-equipe-selected-clear')?.addEventListener('click', (e) => {
      e.preventDefault();
      hiddenEl.value = '';
      searchEl.value = '';
      renderSelected();
    });
  }

  function showDropdown(items) {
    if (!items.length) {
      dropdownEl.innerHTML = '<div class="bo-equipe-dropdown-empty">Nenhum militar encontrado.</div>';
      dropdownEl.classList.remove('hidden');
      return;
    }
    dropdownEl.innerHTML = items
      .map((u) => `<div class="bo-equipe-option" data-id="${u.id}" data-nome="${escapeHtml(militarLabel(u))}">${escapeHtml(militarLabel(u))}</div>`)
      .join('');
    dropdownEl.classList.remove('hidden');
    dropdownEl.querySelectorAll('.bo-equipe-option').forEach((el) => {
      el.addEventListener('click', () => {
        hiddenEl.value = el.dataset.id;
        searchEl.value = '';
        dropdownEl.classList.add('hidden');
        renderSelected();
      });
    });
  }

  searchEl.addEventListener('focus', () => showDropdown(filterMilitares(searchEl.value)));
  searchEl.addEventListener('input', () => showDropdown(filterMilitares(searchEl.value)));
  searchEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dropdownEl.classList.add('hidden');
  });
  const wrap = dropdownEl.closest('.bo-equipe-combobox-wrap');
  document.addEventListener('click', (e) => {
    if (wrap && !wrap.contains(e.target)) dropdownEl.classList.add('hidden');
  });
  renderSelected();
}

async function loadBoEquipeMilitares() {
  let users = [];
  try {
    users = await fetchApprovedUsersForPainel();
  } catch (_) {}
  boEquipeMilitaresList = [...users].sort((a, b) => ordemPatente(a?.posto_grad) - ordemPatente(b?.posto_grad));
  initBoEquipeCombobox('bo-equipe-comandante', 'bo-equipe-comandante-search', 'bo-equipe-comandante-dropdown', 'bo-equipe-comandante-selected');
  initBoEquipeCombobox('bo-equipe-motorista', 'bo-equipe-motorista-search', 'bo-equipe-motorista-dropdown', 'bo-equipe-motorista-selected');
  initBoEquipeCombobox('bo-equipe-patrulheiro1', 'bo-equipe-patrulheiro1-search', 'bo-equipe-patrulheiro1-dropdown', 'bo-equipe-patrulheiro1-selected');
  initBoEquipeCombobox('bo-equipe-patrulheiro2', 'bo-equipe-patrulheiro2-search', 'bo-equipe-patrulheiro2-dropdown', 'bo-equipe-patrulheiro2-selected');
  initBoEquipeCombobox('apreensao-equipe-comandante', 'apreensao-equipe-comandante-search', 'apreensao-equipe-comandante-dropdown', 'apreensao-equipe-comandante-selected');
  initBoEquipeCombobox('apreensao-equipe-motorista', 'apreensao-equipe-motorista-search', 'apreensao-equipe-motorista-dropdown', 'apreensao-equipe-motorista-selected');
  initBoEquipeCombobox('apreensao-equipe-patrulheiro1', 'apreensao-equipe-patrulheiro1-search', 'apreensao-equipe-patrulheiro1-dropdown', 'apreensao-equipe-patrulheiro1-selected');
  initBoEquipeCombobox('apreensao-equipe-patrulheiro2', 'apreensao-equipe-patrulheiro2-search', 'apreensao-equipe-patrulheiro2-dropdown', 'apreensao-equipe-patrulheiro2-selected');
}

document.getElementById('bo-objetos-foto')?.addEventListener('change', (e) => {
  const nomeEl = document.getElementById('bo-objetos-foto-nome');
  if (nomeEl) nomeEl.textContent = e.target?.files?.[0]?.name ? `— ${e.target.files[0].name}` : '';
});

document.getElementById('apreensao-objetos-foto')?.addEventListener('change', (e) => {
  const nomeEl = document.getElementById('apreensao-objetos-foto-nome');
  if (nomeEl) nomeEl.textContent = e.target?.files?.[0]?.name ? `— ${e.target.files[0].name}` : '';
});

document.getElementById('btn-add-apreensao-parte')?.addEventListener('click', () => {
  const list = document.getElementById('apreensao-partes-list');
  const first = list?.querySelector('.apreensao-parte-item');
  if (!first) return;
  const clone = first.cloneNode(true);
  clone.removeAttribute('data-parte-index');
  clone.dataset.parteIndex = String(list.querySelectorAll('.apreensao-parte-item').length);
  clone.querySelector('input[name="partes_nome"]').value = '';
  clone.querySelector('input[name="partes_passaporte"]').value = '';
  clone.querySelector('select[name="partes_situacao"]').value = '';
  const btnRemover = document.createElement('button');
  btnRemover.type = 'button';
  btnRemover.className = 'btn-remover-parte';
  btnRemover.innerHTML = '<i class="fas fa-times"></i> Remover';
  btnRemover.addEventListener('click', () => clone.remove());
  clone.appendChild(btnRemover);
  list.appendChild(clone);
});

document.getElementById('btn-add-parte')?.addEventListener('click', () => {
  const list = document.getElementById('bo-partes-list');
  const first = list?.querySelector('.bo-parte-item');
  if (!first) return;
  const clone = first.cloneNode(true);
  clone.removeAttribute('data-parte-index');
  clone.dataset.parteIndex = String(list.querySelectorAll('.bo-parte-item').length);
  clone.querySelector('input[name="partes_nome"]').removeAttribute('id');
  clone.querySelector('input[name="partes_passaporte"]').removeAttribute('id');
  clone.querySelector('select[name="partes_situacao"]').removeAttribute('id');
  clone.querySelector('label[for="bo-partes-nome"]')?.removeAttribute('for');
  clone.querySelector('label[for="bo-partes-passaporte"]')?.removeAttribute('for');
  clone.querySelector('label[for="bo-partes-situacao"]')?.removeAttribute('for');
  clone.querySelector('input[name="partes_nome"]').value = '';
  clone.querySelector('input[name="partes_passaporte"]').value = '';
  clone.querySelector('select[name="partes_situacao"]').value = '';
  const btnRemover = document.createElement('button');
  btnRemover.type = 'button';
  btnRemover.className = 'btn-remover-parte';
  btnRemover.innerHTML = '<i class="fas fa-times"></i> Remover';
  btnRemover.addEventListener('click', () => clone.remove());
  clone.appendChild(btnRemover);
  list.appendChild(clone);
});

document.getElementById('report-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  const natureza = document.getElementById('bo-natureza')?.value?.trim();
  const prefixoViatura = document.getElementById('bo-prefixo-viatura')?.value?.trim();
  const historico = document.getElementById('bo-historico')?.value?.trim();
  const objetos = document.getElementById('bo-objetos')?.value?.trim();
  const inputFoto = document.getElementById('bo-objetos-foto');
  const fileFoto = inputFoto?.files?.[0];
  const partesItems = document.querySelectorAll('.bo-parte-item');
  const partesArr = [];
  partesItems.forEach((item) => {
    const nome = item.querySelector('input[name="partes_nome"]')?.value?.trim();
    const passaporte = item.querySelector('input[name="partes_passaporte"]')?.value?.trim();
    const situacao = item.querySelector('select[name="partes_situacao"]')?.value?.trim();
    if (nome || passaporte || situacao) {
      partesArr.push(
        [nome && `Nome: ${nome}`, passaporte && `Passaporte: ${passaporte}`, situacao && `Situação: ${situacao}`].filter(Boolean).join(', ')
      );
    }
  });
  const partes = partesArr.length ? partesArr.join('\n') : '—';

  const equipeParts = [];
  const equipeLabels = ['Comandante de Equipe', 'Motorista', 'Patrulheiro', 'Patrulheiro'];
  BO_EQUIPE_IDS.forEach((id, i) => {
    const hiddenEl = document.getElementById(id);
    const militarId = parseInt(hiddenEl?.value, 10);
    const u = boEquipeMilitaresList.find((m) => m.id === militarId);
    const label = equipeLabels[i];
    if (u) equipeParts.push(`${label}: ${militarLabel(u)}`);
  });
  const equipe = equipeParts.join('\n') || '—';

  if (!natureza || !historico) {
    showToast('Selecione ao menos um artigo e preencha o Histórico da Ocorrência.', 'error');
    return;
  }

  const now = new Date();
  const dataStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const horaStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });

  const artigosLinhas = natureza ? natureza.split(/;\s*/).filter(Boolean).join('\n') : '';
  const content = [
    '7° BAEP / ELITE-SP',
    'BOLETIM DE OCORRÊNCIA',
    `Data: ${dataStr}`,
    `Horário: ${horaStr}`,
    'Local: ELIPA/SP',
    `Viatura: Prefixo ${prefixoViatura || '—'}`,
    '',
    'Equipe:',
    equipe,
    '',
    'HISTÓRICO DA OCORRÊNCIA',
    historico,
    'A equipe realizou:',
    '✓ Patrulhamento nas imediações',
    '✓ Consulta de possíveis suspeitos via sistema',
    '✓ Abordagem em indivíduos com atitudes suspeitas',
    '✓ Encaminhamento à delegacia (se houver detido)',
    '',
    'DETIDO',
    `detidos: ${partes || '—'}`,
    'Foi dada voz de prisão pelos crimes:',
    artigosLinhas,
    '',
    objetos ? `Objetos apreendidos:\n${objetos}` : '',
    'e conduzido ao DP para providências cabíveis.',
    '',
    'O conduzido foi informado de seus direitos constitucionais e encaminhado ao Distrito Policial para as providências cabíveis, onde permaneceu à disposição da autoridade policial.',
    '',
    'Nada mais havendo, foi encerrada a presente ocorrência.',
  ]
    .filter(Boolean)
    .join('\n');

  btn.disabled = true;
  try {
    const fotoBase64 = fileFoto ? await fileToBase64(fileFoto) : null;
    await postRegistroBo(content, fotoBase64, objetos, partes, equipe, prefixoViatura);
    showToast('B.O enviado com sucesso!');
    boNaturezaSelected = [];
    initBoNatureza();
    document.getElementById('bo-natureza-search').value = '';
    BO_EQUIPE_IDS.forEach((id) => {
      const hiddenEl = document.getElementById(id);
      const searchId = id.replace(/^(bo-equipe-)(\w+)$/, '$1$2-search');
      const selectedId = id + '-selected';
      if (hiddenEl) hiddenEl.value = '';
      const searchEl = document.getElementById(searchId);
      if (searchEl) searchEl.value = '';
      const selectedEl = document.getElementById(selectedId);
      if (selectedEl) selectedEl.innerHTML = '';
    });
    document.getElementById('bo-prefixo-viatura').value = '';
    document.getElementById('bo-historico').value = '';
    document.getElementById('bo-objetos').value = '';
    if (inputFoto) {
      inputFoto.value = '';
      const nomeEl = document.getElementById('bo-objetos-foto-nome');
      if (nomeEl) nomeEl.textContent = '';
    }
    document.querySelectorAll('.bo-parte-item').forEach((item, i) => {
      if (i === 0) {
        item.querySelector('input[name="partes_nome"]').value = '';
        item.querySelector('input[name="partes_passaporte"]').value = '';
        item.querySelector('select[name="partes_situacao"]').value = '';
      } else {
        item.remove();
      }
    });
  } catch (err) {
    showToast(err?.message || 'Erro ao enviar B.O', 'error');
  } finally {
    btn.disabled = false;
  }
});

const APREENSAO_EQUIPE_IDS = ['apreensao-equipe-comandante', 'apreensao-equipe-motorista', 'apreensao-equipe-patrulheiro1', 'apreensao-equipe-patrulheiro2'];
const APREENSAO_EQUIPE_LABELS = ['Comandante de Equipe', 'Motorista', 'Patrulheiro', 'Patrulheiro'];

document.getElementById('apreensao-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('apreensao-submit-btn');
  const equipeParts = [];
  APREENSAO_EQUIPE_IDS.forEach((id, i) => {
    const hiddenEl = document.getElementById(id);
    const militarId = parseInt(hiddenEl?.value, 10);
    const u = boEquipeMilitaresList.find((m) => m.id === militarId);
    const label = APREENSAO_EQUIPE_LABELS[i];
    if (u) equipeParts.push(`${label}: ${militarLabel(u)}`);
  });
  const equipe = equipeParts.length ? equipeParts.join('\n') : '';
  const prefixoViatura = document.getElementById('apreensao-prefixo-viatura')?.value?.trim();
  const objetos = document.getElementById('apreensao-objetos')?.value?.trim();
  const inputFoto = document.getElementById('apreensao-objetos-foto');
  const fileFoto = inputFoto?.files?.[0];
  const partesItems = document.querySelectorAll('#apreensao-partes-list .apreensao-parte-item');
  const partesArr = [];
  partesItems.forEach((item) => {
    const nome = item.querySelector('input[name="partes_nome"]')?.value?.trim();
    const passaporte = item.querySelector('input[name="partes_passaporte"]')?.value?.trim();
    const situacao = item.querySelector('select[name="partes_situacao"]')?.value?.trim();
    if (nome || passaporte || situacao) {
      partesArr.push(
        [nome && `Nome: ${nome}`, passaporte && `Passaporte: ${passaporte}`, situacao && `Situação: ${situacao}`].filter(Boolean).join(', ')
      );
    }
  });
  const partes = partesArr.length ? partesArr.join('\n') : '';

  const now = new Date();
  const dataStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const horaStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });

  const content = [
    'Apreensão',
    `Data: ${dataStr}`,
    `Horário: ${horaStr}`,
    equipe ? `Equipe:\n${equipe}` : '',
    prefixoViatura ? `Prefixo da Viatura: ${prefixoViatura}` : '',
    partes ? `Detidos:\n${partes}` : '',
    objetos ? `Objetos apreendidos:\n${objetos}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (!objetos && !partes && !fileFoto && !equipe && !prefixoViatura) {
    showToast('Preencha ao menos um campo: equipe, prefixo da viatura, objetos apreendidos, partes envolvidas ou adicione uma foto.', 'error');
    return;
  }

  btn.disabled = true;
  try {
    const fotoBase64 = fileFoto ? await fileToBase64(fileFoto) : null;
    await postRegistroApreensao(content, fotoBase64);
    showToast('Apreensão registrada com sucesso!');
    APREENSAO_EQUIPE_IDS.forEach((id) => {
      const hiddenEl = document.getElementById(id);
      if (hiddenEl) hiddenEl.value = '';
      const searchId = id + '-search';
      const searchEl = document.getElementById(searchId);
      if (searchEl) searchEl.value = '';
      const selectedId = id + '-selected';
      const selectedEl = document.getElementById(selectedId);
      if (selectedEl) selectedEl.innerHTML = '';
    });
    document.getElementById('apreensao-prefixo-viatura').value = '';
    document.getElementById('apreensao-objetos').value = '';
    if (inputFoto) {
      inputFoto.value = '';
      const nomeEl = document.getElementById('apreensao-objetos-foto-nome');
      if (nomeEl) nomeEl.textContent = '';
    }
    document.querySelectorAll('#apreensao-partes-list .apreensao-parte-item').forEach((item, i) => {
      if (i === 0) {
        item.querySelector('input[name="partes_nome"]').value = '';
        item.querySelector('input[name="partes_passaporte"]').value = '';
        item.querySelector('select[name="partes_situacao"]').value = '';
      } else {
        item.remove();
      }
    });
  } catch (err) {
    showToast(err?.message || 'Erro ao registrar apreensão', 'error');
  } finally {
    btn.disabled = false;
  }
});

function redirectToDiscordAuth() {
  const returnTo = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
  window.location.href = getBaseURL() + '/auth/discord?returnTo=' + returnTo;
}

document.getElementById('btn-login-discord-inicial')?.addEventListener('click', redirectToDiscordAuth);
document.getElementById('btn-login-discord')?.addEventListener('click', redirectToDiscordAuth);

async function abrirModalRankSemanal() {
  mostrarSecaoPainel('inicial');
  const prisoesEl = document.getElementById('rank-prisoes-list');
  const tempoEl = document.getElementById('rank-tempo-list');
  const apreensoesEl = document.getElementById('rank-apreensoes-list');
  prisoesEl.innerHTML = '<p class="muted">Carregando...</p>';
  tempoEl.innerHTML = '<p class="muted">Carregando...</p>';
  apreensoesEl.innerHTML = '<p class="muted">Carregando...</p>';
  abrirModal('modal-rank-semanal');
  try {
    const rank = await fetchRankSemanal();
    prisoesEl.innerHTML = rank.top_prisoes?.length
      ? rank.top_prisoes.map((r, i) => `<div class="rank-list-item rank-${i + 1}"><span class="rank-pos">${i + 1}º</span><span class="rank-nome">${escapeHtml(r.nome)}</span><span class="rank-valor">${r.count}</span></div>`).join('')
      : '<p class="muted">Nenhum registro na última semana.</p>';
    tempoEl.innerHTML = rank.top_tempo?.length
      ? rank.top_tempo.map((r, i) => `<div class="rank-list-item rank-${i + 1}"><span class="rank-pos">${i + 1}º</span><span class="rank-nome">${escapeHtml(r.nome)}</span><span class="rank-valor">${r.tempo_formatado}</span></div>`).join('')
      : '<p class="muted">Nenhum registro na última semana.</p>';
    apreensoesEl.innerHTML = rank.top_apreensoes?.length
      ? rank.top_apreensoes.map((r, i) => `<div class="rank-list-item rank-${i + 1}"><span class="rank-pos">${i + 1}º</span><span class="rank-nome">${escapeHtml(r.nome)}</span><span class="rank-valor">${r.count}</span></div>`).join('')
      : '<p class="muted">Nenhum registro na última semana.</p>';
  } catch (err) {
    prisoesEl.innerHTML = `<p class="muted error-msg">${escapeHtml(err?.message || 'Erro ao carregar')}</p>`;
    tempoEl.innerHTML = '';
    apreensoesEl.innerHTML = '';
  }
}

document.querySelectorAll('#sidebar-main .sidebar-item[data-action="rank-semanal"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    abrirModalRankSemanal();
  });
});

document.getElementById('btn-gerenciador')?.addEventListener('click', async () => {
  try {
    const data = await fetchUser();
    const user = data?.user ?? null;
    currentUser = user || null;
    aplicarVisibilidadeGerenciador();
    const acoes = currentUser?.acoes_autorizadas;
    const canGerenciamento =
      acoes == null || (typeof acoes === 'object' && Boolean(acoes.gerenciamento));
    if (canGerenciamento) abrirGerenciador();
    else showToast('Você não tem permissão para acessar o Gerenciador.', 'error');
  } catch (e) {
    showToast(e?.message || 'Erro ao verificar permissões', 'error');
  }
});
document.getElementById('btn-voltar-gerenciador')?.addEventListener('click', fecharGerenciador);

document.getElementById('btn-add-patente')?.addEventListener('click', async () => {
  const input = document.getElementById('patente-nome-nova');
  const nome = input?.value?.trim();
  if (!nome) {
    showToast('Digite o nome da patente', 'error');
    return;
  }
  try {
    await createPatente(nome);
    input.value = '';
    showToast('Patente criada!');
    renderPatentesList();
  } catch (e) {
    showToast(e?.message || 'Erro ao criar', 'error');
  }
});

document.getElementById('patente-nome-nova')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('btn-add-patente')?.click();
});

document.getElementById('form-autorizar-acoes')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = parseInt(document.getElementById('auth-patente-id')?.value, 10);
  if (Number.isNaN(id) || id < 1) {
    showToast('Patente inválida.', 'error');
    return;
  }
  const acoes = {
    gerenciamento: document.getElementById('auth-gerenciamento')?.checked === true,
    aceitar_candidato: document.getElementById('auth-aceitar-candidato')?.checked === true,
    promocao: document.getElementById('auth-promocao')?.checked === true,
    rebaixamento: document.getElementById('auth-rebaixamento')?.checked === true,
    advertencia: document.getElementById('auth-advertencia')?.checked === true,
    exoneracao: document.getElementById('auth-exoneracao')?.checked === true,
    enviar_aviso: document.getElementById('auth-enviar-aviso')?.checked === true,
    ver_painel_militares: document.getElementById('auth-ver-painel-militares')?.checked === true,
    preencher_bo_apreensoes: document.getElementById('auth-preencher-bo-apreensoes')?.checked === true,
    ver_menu_penal: document.getElementById('auth-ver-menu-penal')?.checked === true,
    ver_menu_registros: document.getElementById('auth-ver-menu-registros')?.checked === true,
    diretor_instrucao: document.getElementById('auth-diretor-instrucao')?.checked === true,
    instrutor: document.getElementById('auth-instrutor')?.checked === true,
  };
  try {
    await updatePatenteAcoes(id, acoes);
    fecharModal('modal-autorizar-acoes');
    showToast('Permissões salvas. Usuários da patente terão acesso conforme configurado.');
    renderPatentesList();
    const data = await fetchUser();
    currentUser = (data?.user ?? null) || null;
    aplicarVisibilidadeGerenciador();
    aplicarVisibilidadePenal();
    aplicarVisibilidadeRegistros();
    const formWrap = document.querySelector('.mural-aviso-form');
    if (formWrap) formWrap.style.display = canEnviarAviso() ? '' : 'none';
    const militaresCard = document.querySelector('.militares-home-card');
    if (militaresCard) militaresCard.style.display = canVerPainelMilitares() ? '' : 'none';
    renderMilitaresTable();
    renderPendingUsers();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

document.getElementById('btn-add-modelo-punicao')?.addEventListener('click', async () => {
  const input = document.getElementById('modelo-punicao-nome');
  const nome = input?.value?.trim();
  if (!nome) {
    showToast('Digite o nome do modelo', 'error');
    return;
  }
  try {
    await createModeloPunicao(nome);
    input.value = '';
    showToast('Modelo adicionado!');
    renderPunicoesSection();
  } catch (e) {
    showToast(e?.message || 'Erro ao criar', 'error');
  }
});

document.getElementById('modelo-punicao-nome')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('btn-add-modelo-punicao')?.click();
});

let punicoesSearchTimeout;
document.getElementById('punicoes-search-militar')?.addEventListener('input', () => {
  clearTimeout(punicoesSearchTimeout);
  punicoesSearchTimeout = setTimeout(() => renderPunicoesAplicadasList(), 300);
});

document.querySelectorAll('#sidebar-main .sidebar-item[data-section]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSecaoPainel(el.dataset.section);
  });
});

function fecharOutrosSidebarGroups(excetoId) {
  const ids = ['sidebar-group-penal', 'sidebar-group-registros', 'sidebar-group-cursos'];
  ids.filter((id) => id !== excetoId).forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  });
}

document.querySelectorAll('#sidebar-main .sidebar-item-parent[data-toggle="penal"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    fecharOutrosSidebarGroups('sidebar-group-penal');
    const group = document.getElementById('sidebar-group-penal');
    if (group) group.classList.toggle('open');
  });
});

document.querySelectorAll('#sidebar-main .sidebar-item-parent[data-toggle="registros"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    fecharOutrosSidebarGroups('sidebar-group-registros');
    const group = document.getElementById('sidebar-group-registros');
    if (group) group.classList.toggle('open');
  });
});

document.querySelectorAll('#sidebar-main .sidebar-item-parent[data-toggle="cursos"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    fecharOutrosSidebarGroups('sidebar-group-cursos');
    const group = document.getElementById('sidebar-group-cursos');
    if (group) group.classList.toggle('open');
  });
});

document.getElementById('btn-nova-apostila')?.addEventListener('click', () => {
  document.getElementById('modal-apostila-title').textContent = 'Nova apostila';
  document.getElementById('apostila-edit-id').value = '';
  document.getElementById('apostila-titulo').value = '';
  const editor = document.getElementById('apostila-conteudo-editor');
  if (editor) editor.innerHTML = '';
  document.getElementById('apostila-conteudo').value = '';
  abrirModal('modal-apostila');
});

document.getElementById('btn-novo-regulamento')?.addEventListener('click', () => {
  document.getElementById('modal-regulamento-title').textContent = 'Novo documento';
  document.getElementById('regulamento-edit-id').value = '';
  document.getElementById('regulamento-titulo').value = '';
  const editor = document.getElementById('regulamento-conteudo-editor');
  if (editor) editor.innerHTML = '';
  document.getElementById('regulamento-conteudo').value = '';
  abrirModal('modal-regulamento');
});

document.getElementById('regulamentos-list')?.addEventListener('click', async (e) => {
  const btnVer = e.target.closest('.btn-regulamento-ver');
  const btnEditar = e.target.closest('.btn-regulamento-editar');
  const btnExcluir = e.target.closest('.btn-regulamento-excluir');
  const id = (btnVer || btnEditar || btnExcluir)?.dataset?.id;
  if (!id) return;
  e.preventDefault();
  if (btnVer) {
    try {
      const a = await fetchRegulamento(id);
      document.getElementById('modal-regulamento-ver-title').textContent = a.titulo || 'Sem título';
      const raw = a.conteudo || '';
      const viewEl = document.getElementById('modal-regulamento-ver-conteudo');
      if (raw.trim() && raw.includes('<')) {
        viewEl.innerHTML = raw;
        viewEl.classList.remove('apostila-conteudo-body-plain');
      } else {
        viewEl.innerHTML = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        viewEl.classList.add('apostila-conteudo-body-plain');
      }
      abrirModal('modal-regulamento-ver');
    } catch (err) {
      showToast(err?.message || 'Erro ao abrir', 'error');
    }
    return;
  }
  if (btnEditar) {
    try {
      const a = await fetchRegulamento(id);
      document.getElementById('modal-regulamento-title').textContent = 'Editar documento';
      document.getElementById('regulamento-edit-id').value = a.id;
      document.getElementById('regulamento-titulo').value = a.titulo || '';
      const editor = document.getElementById('regulamento-conteudo-editor');
      const conteudo = a.conteudo || '';
      if (editor) editor.innerHTML = conteudo.trim() && conteudo.includes('<') ? conteudo : (conteudo.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
      document.getElementById('regulamento-conteudo').value = conteudo;
      abrirModal('modal-regulamento');
    } catch (err) {
      showToast(err?.message || 'Erro ao carregar', 'error');
    }
    return;
  }
  if (btnExcluir) {
    if (!confirm('Excluir este documento?')) return;
    try {
      await deleteRegulamentoApi(id);
      showToast('Documento excluído.');
      renderRegulamentoContent();
    } catch (err) {
      showToast(err?.message || 'Erro ao excluir', 'error');
    }
  }
});

document.getElementById('form-regulamento')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('regulamento-edit-id').value.trim();
  const titulo = document.getElementById('regulamento-titulo').value.trim();
  const editor = document.getElementById('regulamento-conteudo-editor');
  const conteudo = editor ? editor.innerHTML : '';
  document.getElementById('regulamento-conteudo').value = conteudo;
  try {
    if (editId) {
      await updateRegulamentoApi(editId, { titulo, conteudo });
      showToast('Documento atualizado.');
    } else {
      await createRegulamentoApi({ titulo, conteudo });
      showToast('Documento publicado.');
    }
    fecharModal('modal-regulamento');
    renderRegulamentoContent();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

const regulamentoEditor = () => document.getElementById('regulamento-conteudo-editor');
document.querySelector('.regulamento-toolbar')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.toolbar-btn[data-cmd]');
  if (btn) {
    e.preventDefault();
    const editor = regulamentoEditor();
    if (editor) editor.focus();
    document.execCommand(btn.dataset.cmd, false, null);
  }
  if (e.target.closest('.regulamento-font-color')) {
    e.preventDefault();
    document.getElementById('regulamento-font-color-picker')?.click();
  }
  if (e.target.closest('.regulamento-highlight')) {
    e.preventDefault();
    document.getElementById('regulamento-highlight-picker')?.click();
  }
});

document.getElementById('regulamento-font-size')?.addEventListener('change', (e) => {
  regulamentoEditor()?.focus();
  document.execCommand('fontSize', false, e.target.value);
});

document.getElementById('regulamento-font-color-picker')?.addEventListener('input', (e) => {
  regulamentoEditor()?.focus();
  document.execCommand('foreColor', false, e.target.value);
});

document.getElementById('regulamento-highlight-picker')?.addEventListener('input', (e) => {
  regulamentoEditor()?.focus();
  document.execCommand('backColor', false, e.target.value);
});

let regulamentoSavedRange = null;
function regulamentoSaveSelection() {
  const editor = regulamentoEditor();
  const sel = window.getSelection();
  if (!editor || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return;
  regulamentoSavedRange = range.cloneRange();
}
function regulamentoRestoreSelection() {
  if (!regulamentoSavedRange) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(regulamentoSavedRange);
  regulamentoSavedRange = null;
}

let imagemModalTargetEditor = 'apostila';
document.querySelector('.regulamento-btn-inserir-imagem')?.addEventListener('click', () => {
  apostilaImagemEditEl = null;
  apostilaImagemFileDataUrl = null;
  const fileInput = document.getElementById('apostila-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  imagemModalTargetEditor = 'regulamento';
  regulamentoSaveSelection();
  document.getElementById('modal-apostila-imagem-title').textContent = 'Inserir imagem';
  document.getElementById('apostila-imagem-url').value = '';
  document.getElementById('apostila-imagem-largura').value = '';
  const posCenter = document.querySelector('input[name="apostila-imagem-pos"][value="center"]');
  if (posCenter) posCenter.checked = true;
  document.getElementById('apostila-imagem-btn-ok').textContent = 'Inserir';
  abrirModal('modal-apostila-imagem');
});

regulamentoEditor()?.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img || !regulamentoEditor()?.contains(img)) return;
  e.preventDefault();
  apostilaImagemEditEl = img;
  apostilaImagemFileDataUrl = null;
  const fileInput = document.getElementById('apostila-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  document.getElementById('modal-apostila-imagem-title').textContent = 'Editar imagem';
  document.getElementById('apostila-imagem-url').value = img.src || '';
  const w = img.style.width || img.getAttribute('width') || '';
  document.getElementById('apostila-imagem-largura').value = w;
  const posClass = ['img-pos-left', 'img-pos-center', 'img-pos-right'].find((c) => img.classList.contains(c)) || 'img-pos-center';
  const pos = posClass.replace('img-pos-', '');
  const radio = document.querySelector(`input[name="apostila-imagem-pos"][value="${pos}"]`);
  if (radio) radio.checked = true;
  document.getElementById('apostila-imagem-btn-ok').textContent = 'Salvar';
  abrirModal('modal-apostila-imagem');
});

document.getElementById('apostilas-list')?.addEventListener('click', async (e) => {
  const btnVer = e.target.closest('.btn-apostila-ver');
  const btnEditar = e.target.closest('.btn-apostila-editar');
  const btnExcluir = e.target.closest('.btn-apostila-excluir');
  const btnPermissoes = e.target.closest('.btn-apostila-permissoes');
  const id = (btnVer || btnEditar || btnExcluir || btnPermissoes)?.dataset?.id;
  if (!id) return;
  e.preventDefault();
  if (btnVer) {
    try {
      const a = await fetchApostila(id);
      document.getElementById('modal-apostila-ver-title').textContent = a.titulo || 'Sem título';
      const raw = a.conteudo || '';
      const viewEl = document.getElementById('modal-apostila-ver-conteudo');
      if (raw.trim() && raw.includes('<')) {
        viewEl.innerHTML = raw;
        viewEl.classList.remove('apostila-conteudo-body-plain');
      } else {
        viewEl.innerHTML = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        viewEl.classList.add('apostila-conteudo-body-plain');
      }
      abrirModal('modal-apostila-ver');
    } catch (err) {
      showToast(err?.message || 'Erro ao abrir', 'error');
    }
    return;
  }
  if (btnEditar) {
    try {
      const a = await fetchApostila(id);
      document.getElementById('modal-apostila-title').textContent = 'Editar apostila';
      document.getElementById('apostila-edit-id').value = a.id;
      document.getElementById('apostila-titulo').value = a.titulo || '';
      const editor = document.getElementById('apostila-conteudo-editor');
      const conteudo = a.conteudo || '';
      if (editor) editor.innerHTML = conteudo.trim() && conteudo.includes('<') ? conteudo : (conteudo.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
      document.getElementById('apostila-conteudo').value = conteudo;
      abrirModal('modal-apostila');
    } catch (err) {
      showToast(err?.message || 'Erro ao carregar', 'error');
    }
    return;
  }
  if (btnExcluir) {
    if (!confirm('Excluir esta apostila?')) return;
    try {
      await deleteApostilaApi(id);
      showToast('Apostila excluída.');
      renderApostilasList();
    } catch (err) {
      showToast(err?.message || 'Erro ao excluir', 'error');
    }
    return;
  }
  if (btnPermissoes) {
    try {
      const patentes = await fetchPatentes();
      const patenteIds = await fetchApostilaPermissoesApi(id);
      const listEl = document.getElementById('apostila-permissoes-list');
      listEl.innerHTML = patentes
        .map(
          (p) => `
          <label class="checkbox-label">
            <input type="checkbox" class="apostila-perm-patente" data-patente-id="${p.id}" ${patenteIds.includes(p.id) ? 'checked' : ''}>
            ${escapeHtml(p.nome || '')}
          </label>`
        )
        .join('');
      listEl.dataset.apostilaId = id;
      abrirModal('modal-apostila-permissoes');
    } catch (err) {
      showToast(err?.message || 'Erro ao carregar permissões', 'error');
    }
  }
});

document.getElementById('form-apostila')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('apostila-edit-id')?.value?.trim();
  const titulo = document.getElementById('apostila-titulo')?.value?.trim();
  const editor = document.getElementById('apostila-conteudo-editor');
  const conteudo = editor ? editor.innerHTML : (document.getElementById('apostila-conteudo')?.value ?? '');
  if (!titulo) {
    showToast('Digite o título.', 'error');
    return;
  }
  document.getElementById('apostila-conteudo').value = conteudo;
  try {
    if (editId) {
      await updateApostilaApi(editId, { titulo, conteudo });
      showToast('Apostila atualizada.');
    } else {
      await createApostilaApi({ titulo, conteudo });
      showToast('Apostila criada.');
    }
    fecharModal('modal-apostila');
    renderApostilasList();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

document.getElementById('btn-salvar-apostila-permissoes')?.addEventListener('click', async () => {
  const listEl = document.getElementById('apostila-permissoes-list');
  const apostilaId = listEl?.dataset?.apostilaId;
  if (!apostilaId) return;
  const patenteIds = [...listEl.querySelectorAll('.apostila-perm-patente:checked')].map((el) => parseInt(el.dataset.patenteId, 10));
  try {
    await saveApostilaPermissoesApi(apostilaId, patenteIds);
    showToast('Permissões salvas.');
    fecharModal('modal-apostila-permissoes');
    renderApostilasList();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

const apostilaEditor = () => document.getElementById('apostila-conteudo-editor');
document.querySelector('.apostila-toolbar')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.toolbar-btn[data-cmd]');
  if (btn) {
    e.preventDefault();
    const editor = apostilaEditor();
    if (editor) editor.focus();
    document.execCommand(btn.dataset.cmd, false, null);
  }
  if (e.target.closest('#apostila-font-color')) {
    e.preventDefault();
    document.getElementById('apostila-font-color-picker')?.click();
  }
  if (e.target.closest('#apostila-highlight')) {
    e.preventDefault();
    document.getElementById('apostila-highlight-picker')?.click();
  }
});

document.getElementById('apostila-font-size')?.addEventListener('change', (e) => {
  apostilaEditor()?.focus();
  document.execCommand('fontSize', false, e.target.value);
});

document.getElementById('apostila-font-color-picker')?.addEventListener('input', (e) => {
  apostilaEditor()?.focus();
  document.execCommand('foreColor', false, e.target.value);
});

document.getElementById('apostila-highlight-picker')?.addEventListener('input', (e) => {
  apostilaEditor()?.focus();
  document.execCommand('backColor', false, e.target.value);
});

let apostilaSavedRange = null;
let apostilaImagemEditEl = null;
let apostilaImagemFileDataUrl = null;

function apostilaSaveSelection() {
  const editor = apostilaEditor();
  const sel = window.getSelection();
  if (!editor || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return;
  apostilaSavedRange = range.cloneRange();
}

function apostilaRestoreSelection() {
  if (!apostilaSavedRange) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(apostilaSavedRange);
  apostilaSavedRange = null;
}

function apostilaImagemGetEstilos() {
  const url = document.getElementById('apostila-imagem-url')?.value?.trim();
  const largura = document.getElementById('apostila-imagem-largura')?.value?.trim();
  const pos = document.querySelector('input[name="apostila-imagem-pos"]:checked')?.value || 'center';
  return { url, largura, pos };
}

function apostilaImagemAplicar(img, { url, largura, pos }) {
  if (!img) return;
  img.src = url || img.src;
  img.removeAttribute('width');
  img.removeAttribute('height');
  img.style.width = '';
  img.style.height = '';
  img.classList.remove('img-pos-left', 'img-pos-center', 'img-pos-right');
  img.classList.add('img-pos-' + (pos || 'center'));
  if (largura) {
    if (largura.endsWith('%')) img.style.width = largura;
    else if (/^\d+$/.test(largura)) img.style.width = largura + 'px';
    else img.style.width = largura;
  }
}

document.getElementById('apostila-btn-inserir-imagem')?.addEventListener('click', () => {
  apostilaImagemEditEl = null;
  apostilaImagemFileDataUrl = null;
  const fileInput = document.getElementById('apostila-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  imagemModalTargetEditor = 'apostila';
  apostilaSaveSelection();
  document.getElementById('modal-apostila-imagem-title').textContent = 'Inserir imagem';
  document.getElementById('apostila-imagem-url').value = '';
  document.getElementById('apostila-imagem-largura').value = '';
  const posCenter = document.querySelector('input[name="apostila-imagem-pos"][value="center"]');
  if (posCenter) posCenter.checked = true;
  document.getElementById('apostila-imagem-btn-ok').textContent = 'Inserir';
  abrirModal('modal-apostila-imagem');
});

document.getElementById('apostila-imagem-file')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (!file) {
    apostilaImagemFileDataUrl = null;
    if (fileNameEl) fileNameEl.textContent = '';
    return;
  }
  if (!file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem (PNG, JPG, etc.).', 'error');
    e.target.value = '';
    if (fileNameEl) fileNameEl.textContent = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    apostilaImagemFileDataUrl = reader.result;
    if (fileNameEl) fileNameEl.textContent = 'Arquivo selecionado: ' + file.name;
  };
  reader.readAsDataURL(file);
});

apostilaEditor()?.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img || !apostilaEditor()?.contains(img)) return;
  e.preventDefault();
  apostilaImagemEditEl = img;
  apostilaImagemFileDataUrl = null;
  const fileInput = document.getElementById('apostila-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  document.getElementById('modal-apostila-imagem-title').textContent = 'Editar imagem';
  document.getElementById('apostila-imagem-url').value = img.src || '';
  const w = img.style.width || img.getAttribute('width') || '';
  document.getElementById('apostila-imagem-largura').value = w;
  const posClass = ['img-pos-left', 'img-pos-center', 'img-pos-right'].find((c) => img.classList.contains(c)) || 'img-pos-center';
  const pos = posClass.replace('img-pos-', '');
  const radio = document.querySelector(`input[name="apostila-imagem-pos"][value="${pos}"]`);
  if (radio) radio.checked = true;
  document.getElementById('apostila-imagem-btn-ok').textContent = 'Salvar';
  abrirModal('modal-apostila-imagem');
});

document.getElementById('apostila-imagem-btn-ok')?.addEventListener('click', () => {
  const { url, largura, pos } = apostilaImagemGetEstilos();
  const urlOuArquivo = apostilaImagemFileDataUrl || url;
  if (!urlOuArquivo && !apostilaImagemEditEl) {
    showToast('Informe a URL da imagem ou escolha um arquivo do seu computador.', 'error');
    return;
  }
  if (apostilaImagemEditEl) {
    apostilaImagemAplicar(apostilaImagemEditEl, { url: urlOuArquivo || apostilaImagemEditEl.src, largura, pos });
    fecharModal('modal-apostila-imagem');
    apostilaImagemEditEl = null;
    showToast('Imagem atualizada.');
    return;
  }
  const editor = imagemModalTargetEditor === 'regulamento' ? regulamentoEditor() : apostilaEditor();
  if (!editor) return;
  const img = document.createElement('img');
  img.src = urlOuArquivo;
  img.alt = 'Imagem';
  img.classList.add('img-pos-' + (pos || 'center'));
  if (largura) {
    if (largura.endsWith('%')) img.style.width = largura;
    else if (/^\d+$/.test(largura)) img.style.width = largura + 'px';
    else img.style.width = largura;
  }
  editor.focus();
  (imagemModalTargetEditor === 'regulamento' ? regulamentoRestoreSelection : apostilaRestoreSelection)();
  const sel = window.getSelection();
  if (sel.rangeCount) {
    const range = sel.getRangeAt(0);
    range.insertNode(img);
    range.collapse(false);
  } else {
    editor.appendChild(img);
    editor.appendChild(document.createElement('br'));
  }
  apostilaImagemFileDataUrl = null;
  const fileInput = document.getElementById('apostila-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('apostila-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  fecharModal('modal-apostila-imagem');
  showToast('Imagem inserida.');
});

const fichaEditor = () => document.getElementById('ficha-conteudo-editor');
document.getElementById('ficha-toolbar')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.toolbar-btn[data-cmd]');
  if (btn) {
    e.preventDefault();
    const editor = fichaEditor();
    if (editor) editor.focus();
    document.execCommand(btn.dataset.cmd, false, null);
  }
  if (e.target.closest('#ficha-font-color')) {
    e.preventDefault();
    document.getElementById('ficha-font-color-picker')?.click();
  }
  if (e.target.closest('#ficha-highlight')) {
    e.preventDefault();
    document.getElementById('ficha-highlight-picker')?.click();
  }
});

document.getElementById('ficha-font-size')?.addEventListener('change', (e) => {
  fichaEditor()?.focus();
  document.execCommand('fontSize', false, e.target.value);
});

document.getElementById('ficha-font-color-picker')?.addEventListener('input', (e) => {
  fichaEditor()?.focus();
  document.execCommand('foreColor', false, e.target.value);
});

document.getElementById('ficha-highlight-picker')?.addEventListener('input', (e) => {
  fichaEditor()?.focus();
  document.execCommand('backColor', false, e.target.value);
});

let fichaSavedRange = null;
let fichaImagemEditEl = null;
let fichaImagemFileDataUrl = null;

function fichaSaveSelection() {
  const editor = fichaEditor();
  const sel = window.getSelection();
  if (!editor || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return;
  fichaSavedRange = range.cloneRange();
}

function fichaRestoreSelection() {
  if (!fichaSavedRange) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(fichaSavedRange);
  fichaSavedRange = null;
}

function fichaImagemGetEstilos() {
  const url = document.getElementById('ficha-imagem-url')?.value?.trim();
  const largura = document.getElementById('ficha-imagem-largura')?.value?.trim();
  const pos = document.querySelector('input[name="ficha-imagem-pos"]:checked')?.value || 'center';
  return { url, largura, pos };
}

function fichaImagemAplicar(img, { url, largura, pos }) {
  if (!img) return;
  img.src = url || img.src;
  img.removeAttribute('width');
  img.removeAttribute('height');
  img.style.width = '';
  img.style.height = '';
  img.classList.remove('img-pos-left', 'img-pos-center', 'img-pos-right');
  img.classList.add('img-pos-' + (pos || 'center'));
  if (largura) {
    if (largura.endsWith('%')) img.style.width = largura;
    else if (/^\d+$/.test(largura)) img.style.width = largura + 'px';
    else img.style.width = largura;
  }
}

document.getElementById('ficha-btn-inserir-imagem')?.addEventListener('click', () => {
  fichaImagemEditEl = null;
  fichaImagemFileDataUrl = null;
  const fileInput = document.getElementById('ficha-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('ficha-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  fichaSaveSelection();
  document.getElementById('modal-ficha-imagem-title').textContent = 'Inserir imagem';
  document.getElementById('ficha-imagem-url').value = '';
  document.getElementById('ficha-imagem-largura').value = '';
  const posCenter = document.querySelector('input[name="ficha-imagem-pos"][value="center"]');
  if (posCenter) posCenter.checked = true;
  document.getElementById('ficha-imagem-btn-ok').textContent = 'Inserir';
  abrirModal('modal-ficha-imagem');
});

document.getElementById('ficha-imagem-file')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  const fileNameEl = document.getElementById('ficha-imagem-file-name');
  if (!file) {
    fichaImagemFileDataUrl = null;
    if (fileNameEl) fileNameEl.textContent = '';
    return;
  }
  if (!file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem (PNG, JPG, etc.).', 'error');
    e.target.value = '';
    if (fileNameEl) fileNameEl.textContent = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    fichaImagemFileDataUrl = reader.result;
    if (fileNameEl) fileNameEl.textContent = 'Arquivo selecionado: ' + file.name;
  };
  reader.readAsDataURL(file);
});

fichaEditor()?.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img || !fichaEditor()?.contains(img)) return;
  e.preventDefault();
  fichaImagemEditEl = img;
  fichaImagemFileDataUrl = null;
  const fileInput = document.getElementById('ficha-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('ficha-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  document.getElementById('modal-ficha-imagem-title').textContent = 'Editar imagem';
  document.getElementById('ficha-imagem-url').value = img.src || '';
  const w = img.style.width || img.getAttribute('width') || '';
  document.getElementById('ficha-imagem-largura').value = w;
  const posClass = ['img-pos-left', 'img-pos-center', 'img-pos-right'].find((c) => img.classList.contains(c)) || 'img-pos-center';
  const pos = posClass.replace('img-pos-', '');
  const radio = document.querySelector(`input[name="ficha-imagem-pos"][value="${pos}"]`);
  if (radio) radio.checked = true;
  document.getElementById('ficha-imagem-btn-ok').textContent = 'Salvar';
  abrirModal('modal-ficha-imagem');
});

document.getElementById('ficha-imagem-btn-ok')?.addEventListener('click', () => {
  const { url, largura, pos } = fichaImagemGetEstilos();
  const urlOuArquivo = fichaImagemFileDataUrl || url;
  if (!urlOuArquivo && !fichaImagemEditEl) {
    showToast('Informe a URL da imagem ou escolha um arquivo do seu computador.', 'error');
    return;
  }
  if (fichaImagemEditEl) {
    fichaImagemAplicar(fichaImagemEditEl, { url: urlOuArquivo || fichaImagemEditEl.src, largura, pos });
    fecharModal('modal-ficha-imagem');
    fichaImagemEditEl = null;
    showToast('Imagem atualizada.');
    return;
  }
  const editor = fichaEditor();
  if (!editor) return;
  const img = document.createElement('img');
  img.src = urlOuArquivo;
  img.alt = 'Imagem';
  img.classList.add('img-pos-' + (pos || 'center'));
  if (largura) {
    if (largura.endsWith('%')) img.style.width = largura;
    else if (/^\d+$/.test(largura)) img.style.width = largura + 'px';
    else img.style.width = largura;
  }
  editor.focus();
  fichaRestoreSelection();
  const sel = window.getSelection();
  if (sel.rangeCount) {
    const range = sel.getRangeAt(0);
    range.insertNode(img);
    range.collapse(false);
  } else {
    editor.appendChild(img);
    editor.appendChild(document.createElement('br'));
  }
  fichaImagemFileDataUrl = null;
  const fileInput = document.getElementById('ficha-imagem-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('ficha-imagem-file-name');
  if (fileNameEl) fileNameEl.textContent = '';
  fecharModal('modal-ficha-imagem');
  showToast('Imagem inserida.');
});

function getNextFichaPerguntaId() {
  const list = document.getElementById('ficha-perguntas-list');
  if (!list) return 1;
  const ids = [...list.querySelectorAll('.ficha-pergunta-item')].map((el) => parseInt(el.dataset.perguntaId, 10) || 0);
  return ids.length ? Math.max(...ids) + 1 : 1;
}

function renderFichaPerguntaItem(id, tipo, enunciadoHtml, opcoes, opcoesCorretas) {
  const el = document.createElement('div');
  el.className = 'ficha-pergunta-item';
  el.dataset.perguntaId = id;
  const enc = (enunciadoHtml || '').trim();
  const safeEnc = enc && enc.includes('<') ? enc : (enc.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
  const ops = Array.isArray(opcoes) && opcoes.length ? opcoes : ['Opção 1'];
  const corretasSet = new Set((Array.isArray(opcoesCorretas) ? opcoesCorretas : []).map((t) => String(t).trim()));
  const isMultipla = tipo === 'multipla_escolha';
  const opcoesHtml = ops.map((o) => {
    const oTrim = String(o).trim();
    const corretaCheck = `<label class="ficha-correta-label ficha-correta-label-multipla" style="display:${isMultipla ? 'inline-flex' : 'none'}"><input type="checkbox" class="ficha-opcao-correta" ${corretasSet.has(oTrim) ? 'checked' : ''} title="Marcar como resposta correta" /> Correta</label>`;
    return `<li class="ficha-opcao-row"><input type="text" class="ficha-pergunta-opcao" value="${escapeHtml(o)}" placeholder="Texto da opção" />${corretaCheck}<button type="button" class="btn-ficha-remover-opcao" title="Remover"><i class="fas fa-times"></i></button></li>`;
  }).join('');
  const mostraOpcoes = tipo === 'unica_escolha' || tipo === 'multipla_escolha';
  el.innerHTML = `
    <div class="ficha-pergunta-header">
      <select class="ficha-pergunta-tipo" title="Tipo">
        ${tipo === 'texto' ? `<option value="texto" selected>Texto apenas</option>` : ''}
        ${tipo === 'discursiva' ? `<option value="discursiva" selected>Discursiva</option>` : ''}
        ${tipo === 'unica_escolha' ? `<option value="unica_escolha" selected>Escolha única (radio)</option>` : ''}
        <option value="curta" ${tipo === 'curta' ? 'selected' : ''}>Resposta curta</option>
        <option value="longa" ${tipo === 'longa' ? 'selected' : ''}>Resposta longa</option>
        <option value="multipla_escolha" ${tipo === 'multipla_escolha' ? 'selected' : ''}>Múltipla escolha</option>
      </select>
      <button type="button" class="btn-ficha-remover-pergunta" title="Remover pergunta"><i class="fas fa-trash"></i></button>
    </div>
    <div class="ficha-pergunta-enunciado apostila-conteudo-editor" contenteditable="true" data-placeholder="Enunciado da pergunta...">${safeEnc}</div>
    <div class="ficha-pergunta-opcoes-wrap" style="display:${mostraOpcoes ? 'block' : 'none'}">
      <label class="ficha-opcoes-label">Opções de resposta${isMultipla ? ' (marque as corretas para facilitar a correção)' : ''}</label>
      <ul class="ficha-pergunta-opcoes-list">${opcoesHtml}</ul>
      <button type="button" class="btn-ficha-adicionar-opcao"><i class="fas fa-plus"></i> Adicionar opção</button>
      <p class="muted ficha-outros-hint">Use a opção &quot;Outros (especificar)&quot; para exibir um campo de texto livre quando o usuário escolher essa opção.</p>
    </div>`;
  el.querySelector('.ficha-pergunta-tipo')?.addEventListener('change', function () {
    const wrap = el.querySelector('.ficha-pergunta-opcoes-wrap');
    const isMult = this.value === 'multipla_escolha';
    if (wrap) wrap.style.display = (this.value === 'unica_escolha' || isMult) ? 'block' : 'none';
    wrap?.querySelectorAll('.ficha-correta-label-multipla').forEach((l) => { l.style.display = isMult ? 'inline-flex' : 'none'; });
  });
  el.querySelector('.btn-ficha-adicionar-opcao')?.addEventListener('click', () => {
    const list = el.querySelector('.ficha-pergunta-opcoes-list');
    if (!list) return;
    const tipoAtual = el.querySelector('.ficha-pergunta-tipo')?.value;
    const isMult = tipoAtual === 'multipla_escolha';
    const li = document.createElement('li');
    li.className = 'ficha-opcao-row';
    const corretaPart = '<label class="ficha-correta-label ficha-correta-label-multipla" style="display:' + (isMult ? 'inline-flex' : 'none') + '"><input type="checkbox" class="ficha-opcao-correta" title="Marcar como resposta correta" /> Correta</label>';
    li.innerHTML = '<input type="text" class="ficha-pergunta-opcao" placeholder="Texto da opção" />' + corretaPart + '<button type="button" class="btn-ficha-remover-opcao" title="Remover"><i class="fas fa-times"></i></button>';
    list.appendChild(li);
  });
  el.querySelector('.ficha-pergunta-opcoes-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-ficha-remover-opcao');
    if (!btn) return;
    const list = el.querySelector('.ficha-pergunta-opcoes-list');
    if (list && list.querySelectorAll('.ficha-opcao-row').length > 1) btn.closest('.ficha-opcao-row')?.remove();
  });
  return el;
}

function renderFichaPerguntasList(perguntas) {
  const list = document.getElementById('ficha-perguntas-list');
  if (!list) return;
  list.innerHTML = '';
  const items = Array.isArray(perguntas) && perguntas.length ? perguntas : [{ id: 1, enunciado: '', tipo: 'curta' }];
  items.forEach((p) => {
    const node = renderFichaPerguntaItem(p.id, p.tipo || 'texto', p.enunciado, p.opcoes, p.opcoes_corretas);
    list.appendChild(node);
  });
}

function formatRespostaConteudoParaExibir(tipo, conteudo) {
  if (!conteudo) return '<em class="muted">Sem resposta</em>';
  if (tipo === 'discursiva' || tipo === 'curta' || tipo === 'longa') {
    if (conteudo.trim().startsWith('{')) return escapeHtml(conteudo);
    if (conteudo.includes('<')) return conteudo;
    return escapeHtml(conteudo).replace(/\n/g, '<br>');
  }
  if (tipo === 'unica_escolha' || tipo === 'multipla_escolha') {
    try {
      const data = JSON.parse(conteudo);
      const valor = data.valor;
      const valores = data.valores;
      const outros = data.outros;
      let html = '';
      if (valor !== undefined) html += escapeHtml(valor);
      if (Array.isArray(valores) && valores.length) html += (html ? '<br>' : '') + valores.map((v) => escapeHtml(v)).join(', ');
      if (outros) html += (html ? '<br>' : '') + '<strong>Outros:</strong> ' + escapeHtml(outros);
      return html || '<em class="muted">Sem resposta</em>';
    } catch (_) {
      return escapeHtml(conteudo);
    }
  }
  return escapeHtml(conteudo);
}

function collectFichaPerguntasFromDom() {
  const list = document.getElementById('ficha-perguntas-list');
  if (!list) return [];
  return [...list.querySelectorAll('.ficha-pergunta-item')].map((item, i) => {
    const id = parseInt(item.dataset.perguntaId, 10) || i + 1;
    const tipo = item.querySelector('.ficha-pergunta-tipo')?.value || 'curta';
    const enunciadoEl = item.querySelector('.ficha-pergunta-enunciado');
    const enunciado = enunciadoEl ? enunciadoEl.innerHTML : '';
    const opcoes = [];
    let opcoesCorretas = [];
    if (tipo === 'unica_escolha' || tipo === 'multipla_escolha') {
      item.querySelectorAll('.ficha-opcao-row').forEach((row) => {
        const inp = row.querySelector('.ficha-pergunta-opcao');
        const v = inp && (inp.value || '').trim();
        if (v) opcoes.push(v);
        if (tipo === 'multipla_escolha' && row.querySelector('.ficha-opcao-correta')?.checked && v) opcoesCorretas.push(v);
      });
    }
    const out = { id, tipo, enunciado };
    if (opcoes.length) out.opcoes = opcoes;
    if (tipo === 'multipla_escolha' && opcoesCorretas.length) out.opcoes_corretas = opcoesCorretas;
    return out;
  });
}

document.getElementById('btn-nova-ficha')?.addEventListener('click', () => {
  document.getElementById('modal-ficha-title').textContent = 'Nova ficha';
  document.getElementById('ficha-edit-id').value = '';
  document.getElementById('ficha-titulo').value = '';
  const tagsEl = document.getElementById('ficha-tags');
  if (tagsEl) tagsEl.value = '';
  renderFichaPerguntasList([{ id: 1, enunciado: '', tipo: 'texto' }]);
  abrirModal('modal-ficha');
});

document.getElementById('btn-ficha-adicionar-pergunta')?.addEventListener('click', () => {
  const list = document.getElementById('ficha-perguntas-list');
  if (!list) return;
  const nextId = getNextFichaPerguntaId();
  const node = renderFichaPerguntaItem(nextId, 'curta', '');
  list.appendChild(node);
});

document.getElementById('ficha-perguntas-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-ficha-remover-pergunta');
  if (!btn) return;
  const item = btn.closest('.ficha-pergunta-item');
  if (item && document.getElementById('ficha-perguntas-list').querySelectorAll('.ficha-pergunta-item').length > 1) {
    item.remove();
  } else if (item) {
    showToast('A ficha precisa ter pelo menos uma pergunta.', 'error');
  }
});

document.getElementById('ficha-perguntas-toolbar')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.toolbar-btn[data-cmd]');
  if (!btn) return;
  e.preventDefault();
  const active = document.activeElement;
  if (active && active.closest?.('.ficha-pergunta-enunciado')) {
    active.focus();
    document.execCommand(btn.dataset.cmd, false, null);
  }
});

document.getElementById('fichas-list')?.addEventListener('click', async (e) => {
  const btnVer = e.target.closest('.btn-ficha-ver');
  const btnEditar = e.target.closest('.btn-ficha-editar');
  const btnExcluir = e.target.closest('.btn-ficha-excluir');
  const btnPermissoes = e.target.closest('.btn-ficha-permissoes');
  const btnInscrever = e.target.closest('.btn-ficha-inscrever');
  const btnPreencher = e.target.closest('.btn-ficha-preencher');
  const btnVerMinhaResposta = e.target.closest('.btn-ficha-ver-minha-resposta');
  const btnRespostas = e.target.closest('.btn-ficha-respostas');
  const id = (btnVer || btnEditar || btnExcluir || btnPermissoes || btnInscrever || btnPreencher || btnVerMinhaResposta || btnRespostas)?.dataset?.id;
  if (!id) return;
  e.preventDefault();
  if (btnInscrever) {
    try {
      await inscreverFichaApi(id);
      showToast('Inscrição realizada. Agora você pode preencher o questionário.');
      renderFichasList();
    } catch (err) {
      showToast(err?.message || 'Erro ao se inscrever', 'error');
    }
    return;
  }
  if (btnPreencher) {
    try {
      const a = await fetchFicha(id);
      document.getElementById('modal-ficha-preencher-title').textContent = a.titulo || 'Questionário';
      const body = document.getElementById('modal-ficha-preencher-body');
      const toolbarWrap = document.getElementById('modal-ficha-preencher-toolbar-wrap');
      const perguntas = Array.isArray(a.perguntas) && a.perguntas.length ? a.perguntas : null;
      if (perguntas) {
        const temDiscursiva = perguntas.some((p) => p.tipo === 'discursiva');
        toolbarWrap.classList.toggle('hidden', !temDiscursiva);
        body.innerHTML = perguntas
          .map((p, i) => {
            const enc = (p.enunciado || '').trim();
            const encHtml = enc && enc.includes('<') ? enc : (enc.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
            const pid = p.id;
            let campo = '';
            if (p.tipo === 'texto') {
              campo = '';
            } else if (p.tipo === 'discursiva') {
              campo = `<label class="ficha-preencher-resposta-label">Sua resposta</label><div class="ficha-resposta-pergunta apostila-conteudo-editor" contenteditable="true" data-pergunta-id="${pid}" data-tipo="discursiva" data-placeholder="Digite sua resposta..."></div>`;
            } else if (p.tipo === 'curta') {
              campo = `<label class="ficha-preencher-resposta-label">Sua resposta</label><input type="text" class="ficha-resposta-curta" data-pergunta-id="${pid}" data-tipo="curta" placeholder="Sua resposta" />`;
            } else if (p.tipo === 'longa') {
              campo = `<label class="ficha-preencher-resposta-label">Sua resposta</label><textarea class="ficha-resposta-longa" data-pergunta-id="${pid}" data-tipo="longa" placeholder="Sua resposta" rows="4"></textarea>`;
            } else if (p.tipo === 'unica_escolha') {
              const opcoes = Array.isArray(p.opcoes) && p.opcoes.length ? p.opcoes : ['Opção 1'];
              const radios = opcoes.map((o, idx) => {
                const isOutros = /outros?\s*\(especificar\)/i.test(String(o));
                return `<label class="ficha-opcao-label"><input type="radio" name="pergunta-${pid}" value="${escapeHtml(o)}" data-pergunta-id="${pid}" data-tipo="unica_escolha" ${isOutros ? 'data-outros="1"' : ''} /> ${escapeHtml(o)}</label>${isOutros ? `<input type="text" class="ficha-outros-input" data-pergunta-id="${pid}" placeholder="Especificar..." style="margin-left:1.5rem;display:none" />` : ''}`;
              }).join('');
              campo = `<div class="ficha-escolha-opcoes" data-pergunta-id="${pid}" data-tipo="unica_escolha">${radios}</div>`;
            } else if (p.tipo === 'multipla_escolha') {
              const opcoes = Array.isArray(p.opcoes) && p.opcoes.length ? p.opcoes : ['Opção 1'];
              const checks = opcoes.map((o) => {
                const isOutros = /outros?\s*\(especificar\)/i.test(String(o));
                return `<label class="ficha-opcao-label"><input type="checkbox" value="${escapeHtml(o)}" data-pergunta-id="${pid}" data-tipo="multipla_escolha" ${isOutros ? 'data-outros="1"' : ''} /> ${escapeHtml(o)}</label>${isOutros ? `<input type="text" class="ficha-outros-input" data-pergunta-id="${pid}" placeholder="Especificar..." style="margin-left:1.5rem;display:none" />` : ''}`;
              }).join('');
              campo = `<div class="ficha-escolha-opcoes" data-pergunta-id="${pid}" data-tipo="multipla_escolha">${checks}</div>`;
            }
            return `<div class="ficha-preencher-pergunta" data-pergunta-id="${pid}" data-tipo="${p.tipo}"><div class="ficha-preencher-enunciado apostila-conteudo-body ficha-enunciado">${encHtml || '<span class="muted">Sem enunciado</span>'}</div>${campo}</div>`;
          })
          .join('');
        body.querySelectorAll('.ficha-escolha-opcoes').forEach((block) => {
          const radioOrCheck = block.querySelector('input[data-outros="1"]');
          const outrosInput = block.querySelector('.ficha-outros-input');
          if (!radioOrCheck || !outrosInput) return;
          const toggleOutros = () => {
            outrosInput.style.display = radioOrCheck.checked ? 'inline-block' : 'none';
            if (!radioOrCheck.checked) outrosInput.value = '';
          };
          radioOrCheck.addEventListener('change', toggleOutros);
        });
      } else {
        toolbarWrap.classList.remove('hidden');
        const raw = a.conteudo || '';
        const encHtml = raw.trim() && raw.includes('<') ? raw : (raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
        body.innerHTML = `
          <div class="form-group">
            <div class="apostila-conteudo-body ficha-enunciado">${encHtml || '<span class="muted">Sem conteúdo</span>'}</div>
          </div>
          <div class="form-group">
            <label>Sua resposta</label>
            <div id="ficha-resposta-editor" class="apostila-conteudo-editor" contenteditable="true" data-placeholder="Digite sua resposta..."></div>
          </div>`;
      }
      document.getElementById('modal-ficha-preencher').dataset.fichaId = id;
      document.getElementById('modal-ficha-preencher').dataset.comPerguntas = perguntas ? '1' : '0';
      abrirModal('modal-ficha-preencher');
    } catch (err) {
      showToast(err?.message || 'Erro ao abrir', 'error');
    }
    return;
  }
  if (btnVerMinhaResposta) {
    await abrirModalMinhaRespostaFicha(id);
    return;
  }
  if (btnRespostas) {
    await abrirModalFichaRespostas(id);
    return;
  }
  if (btnVer) {
    try {
      const a = await fetchFicha(id);
      document.getElementById('modal-ficha-ver-title').textContent = a.titulo || 'Sem título';
      const raw = a.conteudo || '';
      const viewEl = document.getElementById('modal-ficha-ver-conteudo');
      if (raw.trim() && raw.includes('<')) {
        viewEl.innerHTML = raw;
        viewEl.classList.remove('apostila-conteudo-body-plain');
      } else {
        viewEl.innerHTML = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        viewEl.classList.add('apostila-conteudo-body-plain');
      }
      abrirModal('modal-ficha-ver');
    } catch (err) {
      showToast(err?.message || 'Erro ao abrir', 'error');
    }
    return;
  }
  if (btnEditar) {
    try {
      const a = await fetchFicha(id);
      document.getElementById('modal-ficha-title').textContent = 'Editar ficha';
      document.getElementById('ficha-edit-id').value = a.id;
      document.getElementById('ficha-titulo').value = a.titulo || '';
      const tagsInput = document.getElementById('ficha-tags');
      if (tagsInput) tagsInput.value = Array.isArray(a.tags) ? a.tags.join(', ') : '';
      const perguntas = Array.isArray(a.perguntas) && a.perguntas.length ? a.perguntas : [{ id: 1, enunciado: a.conteudo || '', tipo: 'texto' }];
      renderFichaPerguntasList(perguntas);
      abrirModal('modal-ficha');
    } catch (err) {
      showToast(err?.message || 'Erro ao carregar', 'error');
    }
    return;
  }
  if (btnExcluir) {
    if (!confirm('Excluir esta ficha?')) return;
    try {
      await deleteFichaApi(id);
      showToast('Ficha excluída.');
      renderFichasList();
    } catch (err) {
      showToast(err?.message || 'Erro ao excluir', 'error');
    }
    return;
  }
  if (btnPermissoes) {
    try {
      const patentes = await fetchPatentes();
      const permissoes = await fetchFichaPermissoesApi(id);
      const listEl = document.getElementById('ficha-permissoes-list');
      const permMap = new Map(permissoes.map((p) => [p.patente_id, { pode_responder: p.pode_responder }]));
      listEl.innerHTML = patentes
        .map(
          (p) => {
            const perm = permMap.get(p.id);
            const podeLer = !!perm;
            const podeResponder = perm?.pode_responder === true;
            return `
            <div class="ficha-perm-item" data-patente-id="${p.id}">
              <span class="patente-nome">${escapeHtml(p.nome || '')}</span>
              <div class="ficha-perm-checkboxes">
                <label><input type="checkbox" class="ficha-perm-ler" ${podeLer ? 'checked' : ''}> Pode ler</label>
                <label><input type="checkbox" class="ficha-perm-responder" ${podeResponder ? 'checked' : ''} ${!podeLer ? 'disabled' : ''}> Pode responder</label>
              </div>
            </div>`;
          }
        )
        .join('');
      listEl.querySelectorAll('.ficha-perm-ler').forEach((cb) => {
        cb.addEventListener('change', function () {
          const item = this.closest('.ficha-perm-item');
          const responder = item?.querySelector('.ficha-perm-responder');
          if (responder) responder.disabled = !this.checked;
          if (!this.checked && responder) responder.checked = false;
        });
      });
      listEl.dataset.fichaId = id;
      abrirModal('modal-ficha-permissoes');
    } catch (err) {
      showToast(err?.message || 'Erro ao carregar permissões', 'error');
    }
  }
});

document.getElementById('form-ficha')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('ficha-edit-id')?.value?.trim();
  const titulo = document.getElementById('ficha-titulo')?.value?.trim();
  const tagsRaw = document.getElementById('ficha-tags')?.value?.trim() || '';
  const tags = tagsRaw.split(/[,;]+/).map((t) => t.trim()).filter(Boolean);
  const perguntas = collectFichaPerguntasFromDom();
  if (!titulo) {
    showToast('Digite o título.', 'error');
    return;
  }
  try {
    if (editId) {
      await updateFichaApi(editId, { titulo, perguntas, tags });
      showToast('Ficha atualizada.');
    } else {
      await createFichaApi({ titulo, perguntas, tags });
      showToast('Ficha criada.');
    }
    fecharModal('modal-ficha');
    renderFichasList();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

function fichaRespostaEditor() {
  return document.getElementById('ficha-resposta-editor') || document.querySelector('.ficha-resposta-pergunta:focus') || document.querySelector('.ficha-resposta-pergunta');
}

document.getElementById('ficha-resposta-toolbar')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.toolbar-btn[data-cmd]');
  if (btn) {
    e.preventDefault();
    const active = document.activeElement;
    const target = active && (active.classList?.contains('ficha-resposta-pergunta') || active.classList?.contains('apostila-conteudo-editor')) ? active : document.querySelector('.ficha-resposta-pergunta') || document.getElementById('ficha-resposta-editor');
    if (target) {
      target.focus();
      document.execCommand(btn.dataset.cmd, false, null);
    }
  }
});

function collectRespostasPreencher() {
  const body = document.getElementById('modal-ficha-preencher-body');
  if (!body) return [];
  const respostas = [];
  body.querySelectorAll('.ficha-preencher-pergunta[data-pergunta-id]').forEach((bloco) => {
    const perguntaId = parseInt(bloco.dataset.perguntaId, 10);
    const tipo = bloco.dataset.tipo || 'texto';
    let conteudo = '';
    if (tipo === 'discursiva') {
      const el = bloco.querySelector('.ficha-resposta-pergunta');
      conteudo = el ? el.innerHTML : '';
    } else if (tipo === 'curta') {
      const el = bloco.querySelector('.ficha-resposta-curta');
      conteudo = el ? el.value : '';
    } else if (tipo === 'longa') {
      const el = bloco.querySelector('.ficha-resposta-longa');
      conteudo = el ? el.value : '';
    } else if (tipo === 'unica_escolha') {
      const block = bloco.querySelector('.ficha-escolha-opcoes');
      const radio = block?.querySelector('input[type="radio"]:checked');
      const outrosInput = block?.querySelector('.ficha-outros-input');
      const valor = radio ? radio.value : '';
      const outros = outrosInput && outrosInput.style.display !== 'none' ? (outrosInput.value || '').trim() : '';
      conteudo = JSON.stringify(outros ? { valor, outros } : { valor });
    } else if (tipo === 'multipla_escolha') {
      const block = bloco.querySelector('.ficha-escolha-opcoes');
      const valores = [...(block?.querySelectorAll('input[type="checkbox"]:checked') || [])].map((c) => c.value);
      const outrosInput = block?.querySelector('.ficha-outros-input');
      const outros = outrosInput && outrosInput.style.display !== 'none' ? (outrosInput.value || '').trim() : '';
      conteudo = JSON.stringify(outros ? { valores, outros } : { valores });
    }
    respostas.push({ pergunta_id: perguntaId, conteudo });
  });
  return respostas;
}

document.getElementById('btn-ficha-enviar-resposta')?.addEventListener('click', async () => {
  const modal = document.getElementById('modal-ficha-preencher');
  const fichaId = modal?.dataset?.fichaId;
  if (!fichaId) return;
  const comPerguntas = modal?.dataset?.comPerguntas === '1';
  try {
    if (comPerguntas) {
      const respostas = collectRespostasPreencher();
      await enviarRespostaFichaApi(fichaId, null, respostas);
    } else {
      const editor = document.getElementById('ficha-resposta-editor');
      const conteudo = editor ? editor.innerHTML : '';
      await enviarRespostaFichaApi(fichaId, conteudo);
    }
    showToast('Resposta enviada. Aguarde a análise do instrutor.');
    fecharModal('modal-ficha-preencher');
    renderFichasList();
  } catch (err) {
    showToast(err?.message || 'Erro ao enviar', 'error');
  }
});

document.getElementById('ficha-respostas-list')?.addEventListener('click', async (e) => {
  const btnVer = e.target.closest('.btn-ficha-ver-resposta');
  const btnAprovar = e.target.closest('.btn-ficha-aprovar');
  const btnReprovar = e.target.closest('.btn-ficha-reprovar');
  const fichaId = document.getElementById('ficha-respostas-list')?.dataset?.fichaId;
  if (!fichaId) return;
  const respostas = window.__lastFichaRespostas || [];
  if (btnVer) {
    const respostaId = btnVer.dataset?.respostaId;
    const militar = btnVer.dataset?.militar || '?';
    const r = respostas.find((x) => String(x.id) === String(respostaId));
    if (!r) return;
    const ficha = window.__lastFichaFicha || {};
    document.getElementById('modal-ficha-ver-resposta-title').textContent = 'Resposta do militar';
    document.getElementById('modal-ficha-ver-resposta-militar').textContent = militar;
    const contentEl = document.getElementById('modal-ficha-ver-resposta-conteudo');
    const respostasArr = Array.isArray(r.respostas) && r.respostas.length ? r.respostas : null;
    if (respostasArr && Array.isArray(ficha.perguntas) && ficha.perguntas.length) {
      const mapRespostas = new Map(respostasArr.map((x) => [x.pergunta_id, x.conteudo || '']));
      const avaliacaoMap = new Map((r.avaliacao_perguntas || []).map((a) => [a.pergunta_id, a.resultado]));
      contentEl.innerHTML = ficha.perguntas
        .map((p) => {
          const enc = (p.enunciado || '').trim();
          const encSafe = enc && enc.includes('<') ? enc : (enc.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'));
          const resp = mapRespostas.get(p.id) ?? mapRespostas.get(String(p.id)) ?? '';
          const respHtml = formatRespostaConteudoParaExibir(p.tipo, resp);
          if (p.tipo === 'texto') return `<div class="ficha-ver-resposta-bloco" data-pergunta-id="${p.id}"><div class="ficha-ver-enunciado">${encSafe || ''}</div></div>`;
          const corretasHtml = p.tipo === 'multipla_escolha' && Array.isArray(p.opcoes_corretas) && p.opcoes_corretas.length ? '<div class="ficha-ver-corretas"><strong>Resposta(s) correta(s):</strong> ' + p.opcoes_corretas.map((t) => escapeHtml(t)).join(', ') + '</div>' : '';
          const resultadoAtual = avaliacaoMap.get(p.id) ?? avaliacaoMap.get(String(p.id)) ?? '';
          const bAcertou = resultadoAtual === 'acertou' ? ' active' : '';
          const bErrou = resultadoAtual === 'errou' ? ' active' : '';
          const bMeio = resultadoAtual === 'meio_acerto' ? ' active' : '';
          const avaliarHtml = `<div class="ficha-ver-avaliar-pergunta"><span class="ficha-ver-avaliar-label">Avaliar:</span> <button type="button" class="btn-avaliar-pergunta btn-avaliar-acertou${bAcertou}" data-pergunta-id="${p.id}" data-resultado="acertou">Acertou</button> <button type="button" class="btn-avaliar-pergunta btn-avaliar-errou${bErrou}" data-pergunta-id="${p.id}" data-resultado="errou">Errou</button> <button type="button" class="btn-avaliar-pergunta btn-avaliar-meio${bMeio}" data-pergunta-id="${p.id}" data-resultado="meio_acerto">Meio acerto</button></div>`;
          return `<div class="ficha-ver-resposta-bloco" data-pergunta-id="${p.id}"><div class="ficha-ver-enunciado">${encSafe || ''}</div><div class="ficha-ver-resposta-label">Resposta:</div><div class="apostila-conteudo-body">${respHtml}</div>${corretasHtml}${avaliarHtml}</div>`;
        })
        .join('');
      contentEl.classList.remove('apostila-conteudo-body-plain');
      const modal = document.getElementById('modal-ficha-ver-resposta');
      modal.dataset.avaliacoes = JSON.stringify(r.avaliacao_perguntas || []);
    } else {
      const raw = r.conteudo || '';
      if (raw.trim() && raw.includes('<')) {
        contentEl.innerHTML = raw;
        contentEl.classList.remove('apostila-conteudo-body-plain');
      } else {
        contentEl.innerHTML = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        contentEl.classList.add('apostila-conteudo-body-plain');
      }
    }
    document.getElementById('modal-ficha-ver-resposta').dataset.fichaId = fichaId;
    document.getElementById('modal-ficha-ver-resposta').dataset.respostaId = respostaId;
    document.getElementById('btn-ficha-aprovar-resposta').style.display = r.status === 'pendente' ? '' : 'none';
    document.getElementById('btn-ficha-reprovar-resposta').style.display = r.status === 'pendente' ? '' : 'none';
    abrirModal('modal-ficha-ver-resposta');
    return;
  }
  if (btnAprovar || btnReprovar) {
    const respostaId = (btnAprovar || btnReprovar).dataset?.respostaId;
    if (!respostaId) return;
    const status = btnAprovar ? 'aprovado' : 'reprovado';
    try {
      await avaliarRespostaFichaApi(fichaId, respostaId, status);
      showToast(status === 'aprovado' ? 'Resposta aprovada.' : 'Resposta reprovada.');
      const ficha = await fetchFicha(fichaId);
      const novaLista = await fetchFichaRespostasApi(fichaId);
      window.__lastFichaRespostas = novaLista;
      const listEl = document.getElementById('ficha-respostas-list');
      listEl.innerHTML = novaLista
        .map(
          (r) => {
            const nome = (r.user && (r.user.global_name || r.user.username)) || '?';
            const statusLabel = r.status === 'aprovado' ? 'Aprovado' : r.status === 'reprovado' ? 'Reprovado' : 'Pendente';
            const statusClass = r.status === 'aprovado' ? 'ficha-status-aprovado' : r.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
            return `
              <div class="ficha-resposta-item" data-resposta-id="${r.id}">
                <span class="ficha-resposta-nome">${escapeHtml(nome)}</span>
                <span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
                <div class="ficha-resposta-actions">
                  <button type="button" class="btn-ficha btn-ficha-ver-resposta" data-resposta-id="${r.id}" data-militar="${escapeHtml(nome)}" title="Ver resposta"><i class="fas fa-eye"></i></button>
                  ${r.status === 'pendente' ? `<button type="button" class="btn-ficha btn-ficha-aprovar" data-resposta-id="${r.id}" title="Aprovar"><i class="fas fa-check"></i></button><button type="button" class="btn-ficha btn-ficha-reprovar" data-resposta-id="${r.id}" title="Reprovar"><i class="fas fa-times"></i></button>` : ''}
                </div>
              </div>`;
          }
        )
        .join('');
    } catch (err) {
      showToast(err?.message || 'Erro ao avaliar', 'error');
    }
  }
});

document.getElementById('modal-ficha-ver-resposta-conteudo')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('.btn-avaliar-pergunta');
  if (!btn) return;
  e.preventDefault();
  const modal = document.getElementById('modal-ficha-ver-resposta');
  const fichaId = modal?.dataset?.fichaId;
  const respostaId = modal?.dataset?.respostaId;
  const perguntaId = parseInt(btn.dataset.perguntaId, 10);
  const resultado = btn.dataset.resultado;
  if (!fichaId || !respostaId || !resultado) return;
  let avaliacoes = [];
  try {
    avaliacoes = JSON.parse(modal.dataset.avaliacoes || '[]');
  } catch (_) {}
  const idx = avaliacoes.findIndex((a) => a.pergunta_id === perguntaId || a.pergunta_id === String(perguntaId));
  if (idx >= 0) avaliacoes[idx] = { pergunta_id: perguntaId, resultado };
  else avaliacoes.push({ pergunta_id: perguntaId, resultado });
  try {
    await saveAvaliacaoPerguntasFichaApi(fichaId, respostaId, avaliacoes);
    modal.dataset.avaliacoes = JSON.stringify(avaliacoes);
    const bloco = btn.closest('.ficha-ver-resposta-bloco');
    bloco?.querySelectorAll('.btn-avaliar-pergunta').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

document.getElementById('btn-ficha-aprovar-resposta')?.addEventListener('click', async () => {
  const modal = document.getElementById('modal-ficha-ver-resposta');
  const fichaId = modal?.dataset?.fichaId;
  const respostaId = modal?.dataset?.respostaId;
  if (!fichaId || !respostaId) return;
  try {
    await avaliarRespostaFichaApi(fichaId, respostaId, 'aprovado');
    showToast('Resposta aprovada.');
    fecharModal('modal-ficha-ver-resposta');
    const listEl = document.getElementById('ficha-respostas-list');
    const novaLista = await fetchFichaRespostasApi(fichaId);
    window.__lastFichaRespostas = novaLista;
    listEl.innerHTML = novaLista
      .map(
        (r) => {
          const nome = (r.user && (r.user.global_name || r.user.username)) || '?';
          const statusLabel = r.status === 'aprovado' ? 'Aprovado' : r.status === 'reprovado' ? 'Reprovado' : 'Pendente';
          const statusClass = r.status === 'aprovado' ? 'ficha-status-aprovado' : r.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
          return `
            <div class="ficha-resposta-item" data-resposta-id="${r.id}">
              <span class="ficha-resposta-nome">${escapeHtml(nome)}</span>
              <span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
              <div class="ficha-resposta-actions">
                <button type="button" class="btn-ficha btn-ficha-ver-resposta" data-resposta-id="${r.id}" data-militar="${escapeHtml(nome)}" title="Ver resposta"><i class="fas fa-eye"></i></button>
                ${r.status === 'pendente' ? `<button type="button" class="btn-ficha btn-ficha-aprovar" data-resposta-id="${r.id}" title="Aprovar"><i class="fas fa-check"></i></button><button type="button" class="btn-ficha btn-ficha-reprovar" data-resposta-id="${r.id}" title="Reprovar"><i class="fas fa-times"></i></button>` : ''}
              </div>
            </div>`;
        }
      )
      .join('');
  } catch (err) {
    showToast(err?.message || 'Erro ao avaliar', 'error');
  }
});

document.getElementById('btn-ficha-reprovar-resposta')?.addEventListener('click', async () => {
  const modal = document.getElementById('modal-ficha-ver-resposta');
  const fichaId = modal?.dataset?.fichaId;
  const respostaId = modal?.dataset?.respostaId;
  if (!fichaId || !respostaId) return;
  try {
    await avaliarRespostaFichaApi(fichaId, respostaId, 'reprovado');
    showToast('Resposta reprovada.');
    fecharModal('modal-ficha-ver-resposta');
    const listEl = document.getElementById('ficha-respostas-list');
    const novaLista = await fetchFichaRespostasApi(fichaId);
    window.__lastFichaRespostas = novaLista;
    listEl.innerHTML = novaLista
      .map(
        (r) => {
          const nome = (r.user && (r.user.global_name || r.user.username)) || '?';
          const statusLabel = r.status === 'aprovado' ? 'Aprovado' : r.status === 'reprovado' ? 'Reprovado' : 'Pendente';
          const statusClass = r.status === 'aprovado' ? 'ficha-status-aprovado' : r.status === 'reprovado' ? 'ficha-status-reprovado' : 'ficha-status-pendente';
          return `
            <div class="ficha-resposta-item" data-resposta-id="${r.id}">
              <span class="ficha-resposta-nome">${escapeHtml(nome)}</span>
              <span class="ficha-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
              <div class="ficha-resposta-actions">
                <button type="button" class="btn-ficha btn-ficha-ver-resposta" data-resposta-id="${r.id}" data-militar="${escapeHtml(nome)}" title="Ver resposta"><i class="fas fa-eye"></i></button>
                ${r.status === 'pendente' ? `<button type="button" class="btn-ficha btn-ficha-aprovar" data-resposta-id="${r.id}" title="Aprovar"><i class="fas fa-check"></i></button><button type="button" class="btn-ficha btn-ficha-reprovar" data-resposta-id="${r.id}" title="Reprovar"><i class="fas fa-times"></i></button>` : ''}
              </div>
            </div>`;
        }
      )
      .join('');
  } catch (err) {
    showToast(err?.message || 'Erro ao avaliar', 'error');
  }
});

document.getElementById('btn-salvar-ficha-permissoes')?.addEventListener('click', async () => {
  const listEl = document.getElementById('ficha-permissoes-list');
  const fichaId = listEl?.dataset?.fichaId;
  if (!fichaId) return;
  const permissoes = [];
  listEl.querySelectorAll('.ficha-perm-item').forEach((item) => {
    const patenteId = parseInt(item.dataset.patenteId, 10);
    const podeLer = item.querySelector('.ficha-perm-ler')?.checked === true;
    const podeResponder = item.querySelector('.ficha-perm-responder')?.checked === true;
    if (podeLer) permissoes.push({ patente_id: patenteId, pode_responder: podeResponder });
  });
  try {
    await saveFichaPermissoesApi(fichaId, permissoes);
    showToast('Permissões salvas.');
    fecharModal('modal-ficha-permissoes');
    renderFichasList();
  } catch (err) {
    showToast(err?.message || 'Erro ao salvar', 'error');
  }
});

document.getElementById('conclusao-fichas-container')?.addEventListener('click', async (e) => {
  const btnMinha = e.target.closest('.btn-ficha-ver-minha-resposta');
  const btnRespostas = e.target.closest('.btn-ficha-respostas-conclusao');
  if (btnMinha) {
    const id = btnMinha.dataset.id;
    if (id) { e.preventDefault(); await abrirModalMinhaRespostaFicha(id); }
  } else if (btnRespostas) {
    const id = btnRespostas.dataset.id;
    if (id) { e.preventDefault(); await abrirModalFichaRespostas(id); }
  }
});

document.querySelectorAll('#sidebar-main .sidebar-sub-item').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSecaoPainel(el.dataset.section);
  });
});

document.getElementById('mural-aviso-btn')?.addEventListener('click', async () => {
  const input = document.getElementById('mural-aviso-input');
  const text = input?.value?.trim();
  if (!text) {
    showToast('Digite um aviso.', 'error');
    return;
  }
  const btn = document.getElementById('mural-aviso-btn');
  if (btn) btn.disabled = true;
  try {
    const data = await postAviso(text);
    if (input) input.value = '';
    renderMuralAvisos(data.avisos || []);
    showToast('Aviso publicado!', 'success');
  } catch (e) {
    showToast(e?.message || 'Erro ao publicar.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('mural-aviso-input')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('mural-aviso-btn')?.click();
});

document.getElementById('modal-comentario-btn')?.addEventListener('click', async () => {
  if (!modalComentariosAvisoId) return;
  const input = document.getElementById('modal-comentario-input');
  const text = input?.value?.trim();
  if (!text) {
    showToast('Digite um comentário.', 'error');
    return;
  }
  const btn = document.getElementById('modal-comentario-btn');
  if (btn) btn.disabled = true;
  try {
    const data = await postAvisoComment(modalComentariosAvisoId, text);
    if (input) input.value = '';
    renderModalComentariosList(data.comments || []);
    const commentBtn = document.querySelector(`.mural-aviso-item[data-aviso-id="${modalComentariosAvisoId}"] .reaction-comment`);
    if (commentBtn) commentBtn.innerHTML = `<i class="fas fa-comment"></i> ${(data.comments || []).length}`;
    showToast('Comentário enviado!', 'success');
  } catch (e) {
    showToast(e?.message || 'Erro ao enviar.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.querySelectorAll('.sidebar-gerenciador [data-gerenciador]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSecaoGerenciador(el.dataset.gerenciador);
    if (el.dataset.gerenciador === 'candidatos') renderPendingUsers();
    if (el.dataset.gerenciador === 'patentes') renderPatentesList();
    if (el.dataset.gerenciador === 'punicoes') renderPunicoesSection();
    if (el.dataset.gerenciador === 'registro') renderRegistroEletronico();
    if (el.dataset.gerenciador === 'logs') renderLogsList();
  });
});

document.addEventListener('click', () => {
  document.getElementById('user-dropdown')?.classList.add('hidden');
});

init();
