import { Router } from 'express';
import * as store from '../store.js';
import { requireAuth } from '../middleware.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const isAdmin = await store.isAdmin(req.user.id);
    const groups = isAdmin
      ? await store.getAllGroups()
      : await store.getGroupsForUser(req.user.id);
    res.json({ groups: groups || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar grupos' });
  }
});

router.get('/paid', requireAuth, async (req, res) => {
  try {
    const groups = await store.getPaidGroups();
    res.json({ groups });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar grupos' });
  }
});

export default router;
