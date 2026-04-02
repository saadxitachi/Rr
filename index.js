const fs = require("fs-extra");
const path = require('path');
const express = require('express');

// ১. Uptime Server (যাতে Render খুশি থাকে)
const app = express();
app.get('/', (req, res) => res.send('Izumi Bot is debugging...'));
app.listen(3000, () => console.log('✅ Port 3000 active'));

// ২. মেইন এরর হ্যান্ডলার (যাতে এরর লগে দেখা যায়)
process.on('uncaughtException', (err) => {
    console.error('🚨 ধরা পড়েছে এরর:', err.message);
    console.error(err.stack);
});

async function start() {
    console.log("🚀 স্টার্টআপ চেকিং শুরু হচ্ছে...");

    try {
        const login = require("fca-project-orion");
        
        // ফাইলগুলোর সঠিক পাথ চেক
        const appStatePath = path.resolve(__dirname, 'appstate.json');
        const configPath = path.resolve(__dirname, 'config.json');

        if (!fs.existsSync(appStatePath)) throw new Error("appstate.json খুঁজে পাওয়া যায়নি!");
        if (!fs.existsSync(configPath)) throw new Error("config.json খুঁজে পাওয়া যায়নি!");

        const appState = fs.readJsonSync(appStatePath);
        const config = fs.readJsonSync(configPath);

        console.log("🔑 লগইন করার চেষ্টা চলছে...");

        login({ appState }, (err, api) => {
            if (err) {
                console.error("❌ লগইন এরর:", err);
                return;
            }
            console.log("✅ বট সফলভাবে অনলাইনে এসেছে!");
            
            api.listenMqtt(async (err, event) => {
                if (err) return;
                try {
                    const handler = require("./bot/handler/handlerAction");
                    await handler({ api, event, config });
                } catch (e) {
                    console.error("❌ হ্যান্ডলার এরর:", e.message);
                }
            });
        });

    } catch (error) {
        console.error("🚨 ক্রিটিক্যাল এরর:", error.message);
        // প্রসেসটি বন্ধ হতে একটু সময় দিন যাতে লগ দেখা যায়
        setTimeout(() => process.exit(1), 2000);
    }
}

start();
                
