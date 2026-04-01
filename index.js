const { login, listen } = require("fca-project-orion");
const fs = require("fs-extra");
const path = require("path");
const chalk = require("chalk");

// ১. কনফিগ ফাইল চেক এবং লোড করা
if (!fs.existsSync("./config.json")) {
    console.error(chalk.red("❌ config.json file not found!"));
    process.exit(1);
}
const config = fs.readJsonSync("./config.json");

// ২. অ্যাপস্টেট ফাইল চেক করা
if (!fs.existsSync("./appstate.json")) {
    console.error(chalk.red("❌ appstate.json file not found! Please add your Facebook cookies."));
    process.exit(1);
}
const appState = fs.readJsonSync("./appstate.json");

// ৩. লগইন প্রসেস
login({ appState }, (err, api) => {
    if (err) {
        console.error(chalk.red(`❌ Login failed: ${err.error || err.message}`));
        return;
    }

    // বটের সেটিংস সেট করা
    api.setOptions(config.optionsFca);

    console.log(chalk.bold.green(`\n========================================`));
    console.log(chalk.bold.cyan(`   ✨ ${config.botName.toUpperCase()} IS NOW ONLINE! ✨`));
    console.log(chalk.bold.green(`========================================\n`));

    // ৪. মেসেজ এবং ইভেন্ট লিসেনার
    listen(api, async (err, event) => {
        if (err) return console.error(chalk.red("Listener Error:"), err);

        // handlerAction লোড করা (সব কমান্ড এবং এআই রিপ্লাইয়ের জন্য)
        try {
            const handlerAction = require("./bot/handler/handlerAction");
            await handlerAction({ api, event, config });
        } catch (error) {
            console.error(chalk.red("HandlerAction Error:"), error);
        }

        // handlerEvents লোড করা (Welcome, Leave এবং অন্যান্য ইভেন্টের জন্য)
        try {
            const handlerEvents = require("./bot/handler/handlerEvents");
            await handlerEvents({ api, event, config });
        } catch (error) {
            console.error(chalk.red("HandlerEvents Error:"), error);
        }
    });
});

// ৫. এরর হ্যান্ডলিং (যাতে বট ক্রাশ না করে)
process.on("unhandledRejection", (err) => console.error(chalk.red("Unhandled Promise Rejection:"), err));
process.on("uncaughtException", (err) => console.error(chalk.red("Uncaught Exception:"), err));
