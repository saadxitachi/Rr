const fs = require("fs-extra");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");

module.exports = async function ({ api, event, config }) {
    const { threadID, messageID, body } = event;
    const prefix = config.prefix || "!";
    const botName = config.botName || "Izumi";
    const geminiApiKey = config.geminiApiKey;

    if (!body) return;

    const bodyTrim = body.trim();
    const args = bodyTrim.split(/ +/);
    const commandName = args[0].toLowerCase();

    // ১. শুধু প্রিফিক্স দিলে বাংলিশ রিপ্লাই
    if (bodyTrim === prefix) {
        return api.sendMessage(`⚠️ Eta sudhu prefix. Sob cmd dekhte type korun ${prefix}help`, threadID, messageID);
    }

    // ২. কমান্ড হ্যান্ডলার (Prefix Logic)
    if (bodyTrim.startsWith(prefix)) {
        const cmdName = commandName.slice(prefix.length);
        
        // আপনার স্ক্রিপ্ট ফোল্ডার পাথ অনুযায়ী (scripts/cmds)
        const commandFilePath = path.join(__dirname, "../../scripts/cmds", `${cmdName}.js`);

        if (fs.existsSync(commandFilePath)) {
            try {
                const command = require(commandFilePath);
                return await command.onStart({ api, event, args: args.slice(1), config });
            } catch (err) {
                console.error("Command execution error:", err);
                return api.sendMessage(`🛑 ektu pore try koro kono problem hoyse 💔.`, threadID, messageID);
            }
        } else {
            // কমান্ড খুঁজে না পেলে
            return api.sendMessage(`⚠️ Ei name e kono command nai, check kore abr daw! type ${prefix}help`, threadID, messageID);
        }
    }

    // ৩. এআই (Gemini) রিপ্লাই লজিক (মেনশন করলে বা ইনবক্সে)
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
            return api.sendMessage(`🚨 AI ektu ghumiye gese, ektu por try koro!`, threadID, messageID);
        }
    }
};
