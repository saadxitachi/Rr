const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "adminonly",
    aliases: ["adonly", "onlyadmin"],
    version: "1.3",
    author: "NTKhang/Izumi",
    countDown: 5,
    role: 1, // Only group admins can use this command
    shortDescription: "Turn on/off mode: only group admins can use the bot",
    category: "box chat",
    guide: "{pn} [on | off]\n{pn} noti [on | off]"
  },

  onStart: async function ({ api, event, args, config }) {
    const { threadID, messageID } = event;
    const databasePath = path.join(__dirname, "../../cache/threadData.json");

    // ১. ডাটাবেস ফাইল বা ফোল্ডার না থাকলে তৈরি করা
    if (!fs.existsSync(path.dirname(databasePath))) {
        fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    }
    if (!fs.existsSync(databasePath)) {
        fs.writeJsonSync(databasePath, {});
    }

    let threadData = fs.readJsonSync(databasePath);
    if (!threadData[threadID]) {
        threadData[threadID] = { onlyAdmin: false, showNoti: true };
    }

    const action = args[0]?.toLowerCase();

    // ২. নোটিফিকেশন সেটিংস (noti on/off)
    if (action === "noti") {
      const status = args[1]?.toLowerCase();
      if (status === "on") {
        threadData[threadID].showNoti = true;
        fs.writeJsonSync(databasePath, threadData);
        return api.sendMessage("✅ Notifications for non-admin users have been turned ON.", threadID, messageID);
      } else if (status === "off") {
        threadData[threadID].showNoti = false;
        fs.writeJsonSync(databasePath, threadData);
        return api.sendMessage("✅ Notifications for non-admin users have been turned OFF.", threadID, messageID);
      } else {
        return api.sendMessage(`❌ Syntax error! Use: ${config.prefix}adminonly noti [on | off]`, threadID, messageID);
      }
    }

    // ৩. অ্যাডমিন অনলি মোড (on/off)
    if (action === "on") {
      threadData[threadID].onlyAdmin = true;
      fs.writeJsonSync(databasePath, threadData);
      return api.sendMessage("✅ Only group admins can now use Izumi in this chat.", threadID, messageID);
    } else if (action === "off") {
      threadData[threadID].onlyAdmin = false;
      fs.writeJsonSync(databasePath, threadData);
      return api.sendMessage("✅ Admin-only mode is now DISABLED. Everyone can use the bot.", threadID, messageID);
    } else {
      return api.sendMessage(`❌ Invalid syntax! Use:\n- ${config.prefix}adminonly on/off\n- ${config.prefix}adminonly noti on/off`, threadID, messageID);
    }
  }
};
