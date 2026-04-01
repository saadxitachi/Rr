const fs = require("fs-extra");
const path = require("path");

module.exports = async function ({ api, event, config }) {
    const { threadID, logMessageType, type } = event;

    // ১. ইভেন্ট ফোল্ডারের পাথ সেট করা
    const eventFilesPath = path.join(__dirname, "../../scripts/events");

    // ২. চেক করা: এটি কি কোনো লগ ইভেন্ট? (যেমন: Join/Leave)
    if (logMessageType) {
        const eventFiles = fs.readdirSync(eventFilesPath).filter(file => file.endsWith(".js"));

        for (const file of eventFiles) {
            try {
                const eventScript = require(path.join(eventFilesPath, file));
                
                // ইভেন্ট স্ক্রিপ্ট রান করা
                if (eventScript.onStart) {
                    eventScript.onStart({ api, event, config });
                }
            } catch (err) {
                console.error(`❌ Error in event file ${file}:`, err);
            }
        }
    }

    // ৩. আনসেন্ড মেসেজে রিঅ্যাকশন দেওয়ার লজিক (config অনুযায়ী)
    if (type === "message_unsend" && config.reactUnsend.enable) {
        try {
            api.setMessageReaction(config.reactUnsend.emoji, event.messageID, () => {}, true);
        } catch (err) {
            console.error("Unsend Reaction Error:", err);
        }
    }
};
