import { Router } from 'express';
import * as store from '../store.js';
import { requireAuth } from '../middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const avisos = await store.getAvisos(req.user?.id ?? null);
    res.json({ avisos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar avisos' });
  }
});

router.post('/', async (req, res) => {
  const content = req.body?.content;
  if (!content || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'Conteúdo do aviso é obrigatório' });
  }
  const canEnviar = await store.userCanEnviarAviso(req.user.id);
  if (!canEnviar) {
    return res.status(403).json({ error: 'Seu cargo não está autorizado a enviar avisos no mural.' });
  }
  try {
    await store.addAviso(req.user.id, content.trim());
    const avisos = await store.getAvisos(req.user?.id ?? null);
    res.status(201).json({ avisos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao publicar aviso' });
  }
});

router.get('/:id/comments', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const comments = await store.getAvisoComments(id);
    res.json({ comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar comentários' });
  }
});

router.post('/:id/comments', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  const content = req.body?.content;
  if (!content || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'Conteúdo do comentário é obrigatório' });
  }
  try {
    await store.addAvisoComment(id, req.user.id, content.trim());
    const comments = await store.getAvisoComments(id);
    res.status(201).json({ comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao publicar comentário' });
  }
});

router.post('/:id/reactions', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const { reacted } = await store.toggleAvisoReaction(id, req.user.id);
    const avisos = await store.getAvisos(req.user?.id ?? null);
    const aviso = avisos.find((a) => a.id === id);
    res.json({ reacted, reaction_count: aviso?.reaction_count ?? 0, user_reacted: aviso?.user_reacted ?? false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar reação' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const result = await store.deleteAviso(id, req.user.id);
    if (result === false) {
      return res.status(403).json({ error: 'Sem permissão para excluir este aviso.' });
    }
    if (!result) {
      return res.status(404).json({ error: 'Aviso não encontrado.' });
    }
    const avisos = await store.getAvisos(req.user?.id ?? null);
    res.json({ avisos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir aviso' });
  }
});

export default router;
