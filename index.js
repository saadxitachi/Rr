const fs = require("fs-extra");
const login = require("fca-project-orion");
const express = require('express');
const path = require('path');
const app = express();

// ১. Uptime Server
app.get('/', (req, res) => res.send('Izumi Bot is Active!'));
app.listen(3000, () => console.log('✅ Port 3000 is ready'));

async function startBot() {
    try {
        // ফাইল চেক করা
        const appStatePath = path.join(__dirname, 'appstate.json');
        const configPath = path.join(__dirname, 'config.json');
        const handlerPath = path.join(__dirname, 'bot', 'handler', 'handlerAction.js');

        if (!fs.existsSync(appStatePath)) throw new Error("appstate.json খুঁজে পাওয়া যায়নি!");
        if (!fs.existsSync(configPath)) throw new Error("config.json খুঁজে পাওয়া যায়নি!");
        if (!fs.existsSync(handlerPath)) throw new Error("handlerAction.js খুঁজে পাওয়া যায়নি! Path: " + handlerPath);

        const appState = fs.readJsonSync(appStatePath);
        const config = fs.readJsonSync(configPath);

        login({ appState }, (err, api) => {
            if (err) {
                console.error("❌ Login Error:", JSON.stringify(err));
                return;
            }

            console.log("✅ Bot logged in successfully!");

            api.listenMqtt(async (err, event) => {
                if (err) return;
                try {
                    // ডাইনামিক রিকোয়ার (যাতে পাথ এরর না হয়)
                    const handlerAction = require(handlerPath);
                    await handlerAction({ api, event, config });
                } catch (e) {
                    console.error("❌ Handler Runtime Error:", e.message);
                }
            });
        });
    } catch (error) {
        console.error("🚨 Critical Startup Error:", error.message);
        process.exit(1);
    }
}

startBot();
