import { Router } from 'express';
import * as store from '../store.js';
import { requireAuth, requireGerenciamento } from '../middleware.js';

const router = Router();

router.use(requireAuth);

router.delete('/bo/:id', requireGerenciamento, async (req, res) => {
  const id = req.params.id;
  try {
    const removed = await store.deleteRegistroBo(id);
    if (!removed) {
      return res.status(404).json({ error: 'B.O não encontrado.' });
    }
    const list = await store.getRegistrosBo();
    res.json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir B.O' });
  }
});

router.post('/bo', async (req, res) => {
  const can = await store.userCanPreencherBoApreensoes(req.user.id);
  if (!can) {
    return res.status(403).json({ error: 'Seu cargo não está autorizado a registrar B.O.' });
  }
  const content = req.body?.content;
  if (!content || typeof content !== 'string') {
    return res.status(400).json({ error: 'Conteúdo é obrigatório.' });
  }
  const foto = typeof req.body?.foto === 'string' && req.body.foto.startsWith('data:image') ? req.body.foto : null;
  const objetos = typeof req.body?.objetos === 'string' ? req.body.objetos.trim() : '';
  const partes = typeof req.body?.partes === 'string' ? req.body.partes.trim() : '';
  const equipe = typeof req.body?.equipe === 'string' ? req.body.equipe.trim() : '';
  const prefixoViatura = typeof req.body?.prefixo_viatura === 'string' ? req.body.prefixo_viatura.trim() : '';
  try {
    const boCriado = await store.addRegistroBo(req.user.id, content.trim(), foto);
    if (objetos || foto || partes) {
      const now = new Date();
      const dataStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const horaStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
      const numeroBo = boCriado?.content ? boCriado.content.split('\n')[0] || '' : '';
      const apreensaoContent = [
        numeroBo ? `Apreensão do B.O Nº ${numeroBo}` : 'Apreensão',
        `Data: ${dataStr}`,
        `Horário: ${horaStr}`,
        equipe ? `Equipe:\n${equipe}` : '',
        prefixoViatura ? `Prefixo da Viatura: ${prefixoViatura}` : '',
        partes ? `Detidos:\n${partes}` : '',
        objetos ? `Objetos apreendidos:\n${objetos}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      await store.addRegistroApreensao(req.user.id, apreensaoContent, foto);
    }
    const list = await store.getRegistrosBo();
    res.status(201).json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar B.O' });
  }
});

router.get('/bo', async (req, res) => {
  try {
    const list = await store.getRegistrosBo();
    res.json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar Registros B.O' });
  }
});

router.delete('/apreensao/:id', requireGerenciamento, async (req, res) => {
  const id = req.params.id;
  try {
    const removed = await store.deleteRegistroApreensao(id);
    if (!removed) {
      return res.status(404).json({ error: 'Registro de apreensão não encontrado.' });
    }
    const list = await store.getRegistrosApreensao();
    res.json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir registro de apreensão' });
  }
});

router.post('/apreensao', async (req, res) => {
  const can = await store.userCanPreencherBoApreensoes(req.user.id);
  if (!can) {
    return res.status(403).json({ error: 'Seu cargo não está autorizado a registrar Apreensão.' });
  }
  const content = req.body?.content;
  if (!content || typeof content !== 'string') {
    return res.status(400).json({ error: 'Conteúdo é obrigatório.' });
  }
  const foto = typeof req.body?.foto === 'string' && req.body.foto.startsWith('data:image') ? req.body.foto : null;
  try {
    await store.addRegistroApreensao(req.user.id, content.trim(), foto);
    const list = await store.getRegistrosApreensao();
    res.status(201).json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar Apreensão' });
  }
});

router.get('/apreensao', async (req, res) => {
  try {
    const list = await store.getRegistrosApreensao();
    res.json({ registros: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar Registros Apreensão' });
  }
});

export default router;
