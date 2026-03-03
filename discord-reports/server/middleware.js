import * as store from './store.js';

export function requireAuth(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado. Faça login com Discord.' });
  }
  next();
}

export async function requireAdmin(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }
  try {
    const admin = await store.isAdmin(req.user.id);
    if (!admin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Erro interno' });
  }
}

/** Permite admin ou usuário cuja patente tem permissão de gerenciamento. */
export async function requireGerenciamento(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }
  try {
    const ok = await store.userHasGerenciamento(req.user.id);
    if (!ok) {
      return res.status(403).json({ error: 'Acesso negado. Sem permissão de gerenciamento.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Erro interno' });
  }
}

/** Permite admin, gerenciamento, ver painel militares ou preencher B.O (para listar militares no formulário). */
export async function requireVerPainelMilitares(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }
  try {
    const ok =
      (await store.userCanVerPainelMilitares(req.user.id)) ||
      (await store.userCanPreencherBoApreensoes(req.user.id));
    if (!ok) {
      return res.status(403).json({ error: 'Acesso negado. Sem permissão para ver o painel militares.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Erro interno' });
  }
}
