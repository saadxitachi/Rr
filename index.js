const fs = require("fs-extra");
const login = require("fca-project-orion");
const path = require("path");
const chalk = require("chalk");

// আপনার কনফিগ ফাইল লোড করা
const configPath = path.join(__dirname, "config.json");
if (!fs.existsSync(configPath)) {
    console.error(chalk.red("❌ config.json ফাইলটি খুঁজে পাওয়া যায়নি!"));
    process.exit(1);
}
const config = fs.readJsonSync(configPath);

// AppState (কুকিজ) চেক করা
const appStatePath = path.join(__dirname, "appstate.json");
if (!fs.existsSync(appStatePath)) {
    console.error(chalk.red("❌ appstate.json ফাইলটি নেই! দয়া করে আপনার ফেসবুক কুকিজ দিন।"));
    process.exit(1);
}
const appState = fs.readJsonSync(appStatePath);

// লগইন ফাংশন
login({ appState }, (err, api) => {
    if (err) return console.error(chalk.red("❌ লগইন করতে সমস্যা হয়েছে:"), err);

    console.log(chalk.green(`✅ ${config.botName} সফলভাবে লগইন হয়েছে!`));

    api.setOptions(config.apiOptions || { listenEvents: true, selfListen: false });

    // মেসেজ শোনার জন্য লিসেনার
    api.listenMqtt(async (err, event) => {
        if (err) return console.error(chalk.red("❌ লিসেনারে এরর:"), err);

        try {
            const handlerAction = require("./bot/handler/handlerAction");
            await handlerAction({ api, event, config });
        } catch (error) {
            console.error(chalk.red("❌ হ্যান্ডলার এরর:"), error);
        }
    });
});
