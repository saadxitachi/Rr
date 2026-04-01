const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "install",
    version: "1.0.0",
    author: "SaAd",
    countDown: 5,
    role: 2, // শুধুমাত্র আপনি (Admin) এটি ব্যবহার করতে পারবেন
    shortDescription: "Install a new command or event file via chat",
    category: "admin",
    guide: "{pn} cmds/filename.js [code] অথবা {pn} events/filename.js [code]"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    
    if (args.length < 2) return api.sendMessage("❌ Usage: install <cmds/events>/filename.js <code>", threadID, messageID);

    const filePathInput = args[0];
    const code = args.slice(1).join(" ");
    const fullPath = path.join(__dirname, "../../scripts", filePathInput);

    try {
      // ফোল্ডার না থাকলে তৈরি করবে
      await fs.ensureDir(path.dirname(fullPath));
      // ফাইলটি সেভ করবে
      await fs.outputFile(fullPath, code);

      return api.sendMessage(`✅ Successfully installed: scripts/${filePathInput}`, threadID, messageID);
    } catch (err) {
      return api.sendMessage(`❌ Failed to install: ${err.message}`, threadID, messageID);
    }
  }
};
