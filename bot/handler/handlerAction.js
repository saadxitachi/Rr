const fs = require("fs-extra");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");

module.exports = async function ({ api, event, config }) {
    const { threadID, messageID, body, senderID } = event;
    const { prefix, botName, geminiApiKey } = config;

    if (!body) return;

    const args = body.trim().split(/ +/);
    const commandName = args[0].toLowerCase();

    // ১. কমান্ড হ্যান্ডলার (Prefix Logic)
    if (body.startsWith(prefix)) {
        const cmdName = commandName.slice(prefix.length);
        const commandFilePath = path.join(__dirname, "../../scripts/cmds", `${cmdName}.js`);

        if (fs.existsSync(commandFilePath)) {
            try {
                const command = require(commandFilePath);
                return command.onStart({ api, event, args: args.slice(1), config });
            } catch (err) {
                return api.sendMessage(`❌ এরর: ${cmdName} কমান্ডটি চালানো সম্ভব হচ্ছে না।`, threadID, messageID);
            }
        }
    }

    // ২. এআই (Gemini) রিপ্লাই লজিক
    const isMentioned = body.toLowerCase().includes(botName.toLowerCase());
    const isInbox = !event.isGroup;

    if (isInbox || isMentioned) {
        if (!geminiApiKey) return;

        try {
            api.sendTypingIndicator(threadID);
            const genAI = new GoogleGenerativeAI(geminiApiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `Your name is ${botName}. Speak in Bengali naturally. User: ${body}`;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            
            return api.sendMessage(response.text(), threadID, messageID);
        } catch (error) {
            console.error("AI Error:", error);
        }
    }
};
