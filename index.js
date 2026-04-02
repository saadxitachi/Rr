const fs = require("fs-extra");
const login = require("fca-project-orion");
const express = require('express');
const chalk = require('chalk');
const app = express();

// ১. Uptime Server (বটকে জাগিয়ে রাখার জন্য)
app.get('/', (req, res) => {
  res.send('Izumi Bot is alive and running!');
});

app.listen(3000, () => {
  console.log(chalk.cyan('✅ Uptime server is active on port 3000'));
});

// ২. মেইন বটের কাজ এখান থেকে শুরু
async function startBot() {
    try {
        // appstate.json চেক করা
        if (!fs.existsSync("./appstate.json")) {
            console.error(chalk.red("❌ এরর: appstate.json ফাইলটি পাওয়া যায়নি!"));
            return;
        }
        const appState = fs.readJsonSync("./appstate.json");

        // config.json থেকে ডাটা নেওয়া (আপনার আগের বটের মতো)
        if (!fs.existsSync("./config.json")) {
            console.error(chalk.red("❌ এরর: config.json ফাইলটি পাওয়া যায়নি!"));
            return;
        }
        const config = fs.readJsonSync("./config.json");

        console.log(chalk.yellow("🚀 Izumi Bot লগইন করার চেষ্টা করছে..."));

        login({ appState }, (err, api) => {
            if (err) {
                console.error(chalk.red("❌ লগইন এরর:"), err);
                return;
            }

            console.log(chalk.green(`✅ ${config.botName || "Izumi"} অনলাইনে এসেছে!`));

            api.setOptions({ listenEvents: true, selfListen: false });

            api.listenMqtt(async (err, event) => {
                if (err) return;

                // হ্যান্ডলার ফাইল কল করা
                try {
                    const handlerAction = require("./bot/handler/handlerAction");
                    await handlerAction({ api, event, config });
                } catch (e) {
                    console.error(chalk.red("❌ হ্যান্ডলার এরর:"), e);
                }
            });
        });
    } catch (error) {
        console.error(chalk.red("❌ স্টার্টআপ এরর:"), error);
    }
}

// ৩. বট চালু করা
startBot();
