require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  AttachmentBuilder,
} = require('discord.js');

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const LEADERBOARD_CHANNEL_ID = process.env.LEADERBOARD_CHANNEL_ID;
const API_SECRET = process.env.API_SECRET;
const BOT_NAME = process.env.BOT_NAME || 'TTKRZ Leaderboard';
const PORT = process.env.PORT || 3000;

if (!DISCORD_TOKEN) throw new Error('DISCORD_TOKEN missing.');
if (!LEADERBOARD_CHANNEL_ID) throw new Error('LEADERBOARD_CHANNEL_ID missing.');
if (!API_SECRET) throw new Error('API_SECRET missing.');

const MESSAGE_FILE = path.join(__dirname, 'leaderboard-message.json');
let lastTop = [];

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

function kd(kills, deaths) {
  if (!deaths || deaths <= 0) return kills > 0 ? kills.toFixed(2) : '0.00';
  return (kills / deaths).toFixed(2);
}

function medal(i) {
  return ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;
}

function makeDescription(top) {
  if (!top || top.length === 0) {
    return [
      '```ansi',
      '\u001b[35mNo kills tracked yet.\u001b[0m',
      'The leaderboard will update automatically when players get kills.',
      '```',
    ].join('\n');
  }

  const lines = top.slice(0, 10).map((p, i) => {
    const name = String(p.name || 'Unknown').slice(0, 22);
    const kills = Number(p.kills || 0);
    const deaths = Number(p.deaths || 0);
    const ratio = kd(kills, deaths);
    return `${medal(i)} **${name}**\n` +
      `> 🔫 Kills: **${kills}**   💀 Deaths: **${deaths}**   📈 KD: **${ratio}**`;
  });

  return lines.join('\n\n');
}

function buildEmbed(top) {
  return new EmbedBuilder()
    .setColor(0x9b00ff)
    .setTitle('💜 TTKRZ • TOP 10 KILLS / KD LEADERBOARD')
    .setDescription(makeDescription(top))
    .setThumbnail('attachment://TTKRZ_LOGO.png')
    .setFooter({ text: `${BOT_NAME} • Updates automatically after every kill/death` })
    .setTimestamp(new Date());
}

async function getChannel() {
  const channel = await client.channels.fetch(LEADERBOARD_CHANNEL_ID);
  if (!channel || !channel.isTextBased()) {
    throw new Error('LEADERBOARD_CHANNEL_ID is not a text channel.');
  }
  return channel;
}

function loadMessageId() {
  try {
    if (fs.existsSync(MESSAGE_FILE)) {
      return JSON.parse(fs.readFileSync(MESSAGE_FILE, 'utf8')).messageId;
    }
  } catch {}
  return null;
}

function saveMessageId(messageId) {
  fs.writeFileSync(MESSAGE_FILE, JSON.stringify({ messageId }, null, 2));
}

async function findOldLeaderboardMessage(channel) {
  const messages = await channel.messages.fetch({ limit: 25 });
  const msg = messages.find(m =>
    m.author.id === client.user.id &&
    m.embeds?.[0]?.title?.includes('TTKRZ') &&
    m.embeds?.[0]?.title?.includes('LEADERBOARD')
  );
  return msg || null;
}

async function updateLeaderboard(top = lastTop) {
  lastTop = Array.isArray(top) ? top.slice(0, 10) : [];
  const channel = await getChannel();
  const logo = new AttachmentBuilder(path.join(__dirname, 'TTKRZ_LOGO.png'));
  const embed = buildEmbed(lastTop);

  let message = null;
  const savedId = loadMessageId();

  if (savedId) {
    try {
      message = await channel.messages.fetch(savedId);
    } catch {
      message = null;
    }
  }

  if (!message) {
    message = await findOldLeaderboardMessage(channel);
  }

  if (message) {
    await message.edit({ embeds: [embed], files: [logo] });
    saveMessageId(message.id);
    return message;
  }

  message = await channel.send({ embeds: [embed], files: [logo] });
  saveMessageId(message.id);
  return message;
}

client.once('ready', async () => {
  console.log(`${client.user.tag} is online as ${BOT_NAME}.`);
  await updateLeaderboard([]);
});

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.send('TTKRZ Discord Leaderboard Bot is online.');
});

app.post('/leaderboard', async (req, res) => {
  try {
    if (req.body.secret !== API_SECRET) {
      return res.status(401).json({ ok: false, error: 'Bad secret' });
    }

    const top = Array.isArray(req.body.top) ? req.body.top : [];
    await updateLeaderboard(top);

    return res.json({ ok: true, updated: top.length });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`HTTP server running on port ${PORT}`);
});

client.login(DISCORD_TOKEN);
