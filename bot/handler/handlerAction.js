const fs = require("fs-extra");
const path = require("path");
const { GoogleGenerativeAI } = require("@google-generative-ai/generative-ai");

module.exports = async function ({ api, event, config }) {
    const { threadID, messageID, body, senderID } = event;
    const { prefix, botName, geminiApiKey, adminBot } = config;

    if (!body) return;

    // ১. Admin-Only চেক (গ্রুপ সেটিংস লোড করা)
    const threadSettingsPath = path.join(__dirname, "../../cache/threadData.json");
    if (fs.existsSync(threadSettingsPath)) {
        const threadData = fs.readJsonSync(threadSettingsPath);
        const settings = threadData[threadID];

        // যদি এই গ্রুপে Admin-Only মোড অন থাকে
        if (settings && settings.onlyAdmin) {
            const threadInfo = await api.getThreadInfo(threadID);
            const isGroupAdmin = threadInfo.adminIDs.some(admin => admin.id === senderID);
            const isBotAdmin = adminBot.includes(senderID);

            // যদি ইউজার অ্যাডমিন না হয়, তবে তাকে রিপ্লাই দিবে না
            if (!isGroupAdmin && !isBotAdmin) {
                if (settings.showNoti) {
                    return api.sendMessage(`⛔ Access Denied! This group is in Admin-Only mode. Only admins can use ${botName} here.`, threadID, messageID);
                }
                return; 
            }
        }
    }

    const args = body.trim().split(/ +/);
    const commandName = args[0].toLowerCase();

    // ২. কমান্ড হ্যান্ডলার (Prefix Logic)
    if (body.startsWith(prefix)) {
        const cmdName = commandName.slice(prefix.length);

        // যদি কেউ শুধু প্রিফিক্স দেয় (যেমন: ".")
        if (cmdName === "") {
            return api.sendMessage(`Yes, I'm ${botName}! How can I assist you today? Type "${prefix}help" to see all commands. ✨`, threadID, messageID);
        }

        const commandFilePath = path.join(__dirname, "../../scripts/cmds", `${cmdName}.js`);

        if (fs.existsSync(commandFilePath)) {
            try {
                const command = require(commandFilePath);
                return command.onStart({ api, event, args: args.slice(1), config });
            } catch (err) {
                console.error(err);
                return api.sendMessage(`❌ Error: Something went wrong while executing the "${cmdName}" command.`, threadID, messageID);
            }
        } else {
            // কমান্ড খুঁজে না পেলে
            return api.sendMessage(`❌ Invalid Command! Type "${prefix}help" to view the available command list.`, threadID, messageID);
        }
    }

    // ৩. এআই রিপ্লাই লজিক (Inbox অথবা নাম ধরে ডাকলে)
    const isGroup = event.participantIDs && event.participantIDs.length > 0;
    const isMentioned = body.toLowerCase().includes(botName.toLowerCase());

    if (!isGroup || isMentioned) {
        try {
            // Typing Indicator শুরু
            api.sendTypingIndicator(threadID);

            const genAI = new GoogleGenerativeAI(geminiApiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `Your name is ${botName}. You are a helpful and friendly AI assistant. Answer the following message naturally in English or Bengali (based on the user's language). User says: ${body}`;
            
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            return api.sendMessage(text, threadID, messageID);
        } catch (error) {
            console.error("AI Error:", error);
            return api.sendMessage("I'm sorry, I'm experiencing some technical difficulties. Please try again later.", threadID, messageID);
        }
    }
};
      
