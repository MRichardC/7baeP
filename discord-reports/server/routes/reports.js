import { Router } from 'express';
import { Client, EmbedBuilder } from 'discord.js';
import * as store from '../store.js';
import { requireAuth } from '../middleware.js';
import { config } from '../config.js';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  const { group_id, content } = req.body;
  const groupId = typeof group_id === 'string' ? parseInt(group_id, 10) : group_id;

  if (!groupId || !content || typeof content !== 'string') {
    return res.status(400).json({ error: 'group_id e content são obrigatórios' });
  }

  try {
    const canPreencher = await store.userCanPreencherBoApreensoes(req.user.id);
    if (!canPreencher) {
      return res.status(403).json({ error: 'Seu cargo não está autorizado a preencher B.O, Apreensões e Apreensões Veiculares.' });
    }
    const hasPerm = await store.hasPermission(req.user.id, groupId);
    if (!hasPerm) {
      return res.status(403).json({ error: 'Sem permissão para postar neste grupo' });
    }

    const group = await store.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }

    if (!config.discord.botToken) {
      return res.status(500).json({ error: 'Bot do Discord não configurado. Configure DISCORD_BOT_TOKEN.' });
    }

    const client = new Client({ intents: [] });
    await client.login(config.discord.botToken);

    const channel = await client.channels.fetch(group.discord_channel_id);
    if (!channel) {
      await client.destroy();
      return res.status(500).json({ error: 'Canal do Discord não encontrado' });
    }

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle('📋 Relatório de Prisão')
      .setAuthor({
        name: req.user.username,
        iconURL: req.user.avatar || undefined,
      })
      .setDescription(content)
      .setTimestamp()
      .setFooter({ text: `Postado via Discord Reports • ${group.guild_name}` });

    await channel.send({ embeds: [embed] });
    await client.destroy();

    await store.addReport(req.user.id, groupId, content.trim());

    res.json({ success: true, message: 'Relatório enviado com sucesso!' });
  } catch (err) {
    console.error('Erro ao enviar relatório:', err);
    res.status(500).json({
      error: err.message || 'Erro ao enviar relatório. Verifique se o bot está no servidor e tem permissão.',
    });
  }
});

export default router;
