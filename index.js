const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const login = require("ws3-fca"); // আপনার দেওয়া প্যাকেজ অনুযায়ী
const app = express();

// Uptime Server
app.get('/', (req, res) => res.send('Izumi Bot Engine is Online!'));
app.listen(process.env.PORT || 3000, () => console.log('✅ Uptime server active'));

async function startBot() {
    try {
        const appStatePath = path.join(__dirname, 'appstate.json');
        const configPath = path.join(__dirname, 'config.json');

        if (!fs.existsSync(appStatePath)) throw new Error("appstate.json missing!");
        if (!fs.existsSync(configPath)) throw new Error("config.json missing!");

        const appState = fs.readJsonSync(appStatePath);
        const config = fs.readJsonSync(configPath);

        console.log("🚀 Logging into Facebook...");

        login({ appState }, (err, api) => {
            if (err) return console.error("❌ Login Error:", err);
            console.log(`✅ Bot is now online!`);

            api.listenMqtt(async (err, event) => {
                if (err) return;
                try {
                    // আপনার ফোল্ডার স্ট্রাকচার bot/handler/handlerAction.js অনুযায়ী
                    const handlerAction = require("./bot/handler/handlerAction");
                    if (typeof handlerAction === 'function') {
                        await handlerAction({ api, event, config });
                    } else if (handlerAction.default) {
                        await handlerAction.default({ api, event, config });
                    }
                } catch (e) {
                    console.error("❌ Handler Error:", e.message);
                }
            });
        });
    } catch (error) {
        console.error("🚨 Startup Error:", error.message);
    }
}

startBot();
