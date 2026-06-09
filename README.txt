TTKRZ DISCORD LEADERBOARD BOT
No slash commands. It updates one Discord channel automatically.

UPLOAD TO GITHUB:
Upload these files only:
- index.js
- package.json
- Procfile
- .env.example
- README.txt
- TTKRZ_LOGO.png

RAILWAY VARIABLES:
DISCORD_TOKEN=your Discord bot token
LEADERBOARD_CHANNEL_ID=your leaderboard channel ID
API_SECRET=make a random password, same as Config.ApiSecret in the FiveM resource
BOT_NAME=TTKRZ Leaderboard

DISCORD BOT INVITE PERMISSIONS:
- View Channels
- Send Messages
- Embed Links
- Attach Files
- Read Message History

AFTER DEPLOY:
Copy your Railway public URL.
Example:
https://your-project.up.railway.app

Put this in the FiveM resource config.lua:
Config.DiscordBotEndpoint = 'https://your-project.up.railway.app/leaderboard'
Config.ApiSecret = 'same random password as Railway API_SECRET'


RAILWAY VARIABLES YOU MUST ADD:
DISCORD_TOKEN=your_discord_bot_token
LEADERBOARD_CHANNEL_ID=your_discord_channel_id
API_SECRET=make_a_random_password_same_as_fivem_config
BOT_NAME=TTKRZ Leaderboard

IMPORTANT:
Upload these files to GitHub, not the zip:
index.js
package.json
Procfile
.env.example
README.txt
TTKRZ_LOGO.png
