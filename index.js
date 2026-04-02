const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const login = require("ws3-fca"); // আপনার package.json এ ws3-fca আছে, তাই এটিই দিলাম
const app = express();

// Uptime Server
app.get('/', (req, res) => res.send('Bot is Running!'));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`✅ Server is active on port ${port}`));

async function startBot() {
    try {
        const appStatePath = path.resolve(__dirname, 'appstate.json');
        const configPath = path.resolve(__dirname, 'config.json');

        if (!fs.existsSync(appStatePath)) {
            console.log("❌ Error: appstate.json missing!");
            return;
        }

        const appState = fs.readJsonSync(appStatePath);
        const config = fs.readJsonSync(configPath);

        console.log("🚀 Starting Login Process...");

        login({ appState }, (err, api) => {
            if (err) {
                console.error("❌ Login failed:", err);
                return;
            }

            console.log("✅ Logged in successfully!");

            api.listenMqtt(async (err, event) => {
                if (err) return;
                try {
                    // আপনার ফোল্ডার স্ট্রাকচার অনুযায়ী handlerAction কল করা
                    const handlerAction = require("./bot/handler/handlerAction");
                    await handlerAction({ api, event, config });
                } catch (e) {
                    console.error("❌ Handler Error:", e.message);
                }
            });
        });
    } catch (error) {
        console.error("🚨 Startup Critical Error:", error.message);
    }
}

startBot();
