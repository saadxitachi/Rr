/**
 * Izumi Bot - Integrated Version
 */
const express = require('express');
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const login = require("fca-project-orion"); // অথবা আপনার package.json এ থাকা FCA
const app = express();

// ১. Uptime Server (যাতে Render বটকে বন্ধ না করে)
app.get('/', (req, res) => res.send('Izumi Bot is Online!'));
app.listen(process.env.PORT || 3000, () => console.log('✅ Server running on port 3000'));

// ২. মেইন বটের কাজ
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

            console.log(`✅ ${config.botName || 'Bot'} is now online!`);

            api.listenMqtt(async (err, event) => {
                if (err) return;
                try {
                    // আপনার ফোল্ডার অনুযায়ী পাথ (bot/handler/handlerAction.js)
                    const handlerAction = require("./bot/handler/handlerAction");
                    await handlerAction({ api, event, config });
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
          
