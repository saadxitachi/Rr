module.exports = {
  config: {
    name: "uid",
    version: "1.1.0",
    author: "SaAd",
    countDown: 5,
    role: 0,
    shortDescription: "ইউজার আইডি (UID) দেখার কমান্ড",
    category: "system",
    guide: "{pn} অথবা {pn} @mention অথবা রিপ্লাই দিয়ে {pn}"
  },

  onStart: async function ({ api, event }) {
    // ১. যদি কাউকে রিপ্লাই দেওয়া হয়
    if (event.type === "message_reply") {
      const replyID = event.messageReply.senderID;
      return api.sendMessage(`${replyID}`, event.threadID, event.messageID);
    }

    // ২. যদি কাউকে মেনশন করা হয়
    if (Object.keys(event.mentions).length > 0) {
      let msg = "";
      for (const id in event.mentions) {
        msg += `${event.mentions[id].replace("@", "")}: ${id}\n`;
      }
      return api.sendMessage(msg.trim(), event.threadID, event.messageID);
    }

    // ৩. যদি শুধু কমান্ড দেওয়া হয় (নিজের আইডি)
    return api.sendMessage(`${event.senderID}`, event.threadID, event.messageID);
  }
};
