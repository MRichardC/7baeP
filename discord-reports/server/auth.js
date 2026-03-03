import passport from 'passport';
import { Strategy as DiscordStrategy } from 'passport-discord';
import * as store from './store.js';
import { config } from './config.js';

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await store.getUserById(id);
    if (user) {
      done(null, {
        id: user.id,
        discord_id: user.discord_id,
        username: user.username,
        global_name: user.global_name || user.username,
        discriminator: user.discriminator || '0',
        avatar: user.avatar,
        nome: user.nome,
        posto_grad: user.posto_grad,
        matricula: user.matricula,
        unidade: user.unidade,
        cadastro_status: user.cadastro_status,
        exoneracao_motivo: user.exoneracao_motivo,
        exoneracao_foto: user.exoneracao_foto,
        exoneracao_data: user.exoneracao_data,
        created_at: user.created_at,
        updated_at: user.updated_at,
      });
    } else {
      done(null, null);
    }
  } catch (err) {
    done(err, null);
  }
});

passport.use(
  new DiscordStrategy(
    {
      clientID: config.discord.clientId,
      clientSecret: config.discord.clientSecret,
      callbackURL: config.discord.callbackURL,
      scope: ['identify', 'guilds'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const user = await store.createOrUpdateUser(profile.id, {
          username: profile.username,
          global_name: profile.global_name || profile.username,
          discriminator: profile.discriminator || '0',
          avatar: profile.avatar
            ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
            : null,
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);
