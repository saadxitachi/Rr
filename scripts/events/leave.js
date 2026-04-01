const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "leave",
    version: "1.4",
    author: "NTKhang/SaAd",
    category: "events"
  },

  onStart: async function ({ api, event, config }) {
    // চেক করা হচ্ছে এটি মেম্বার লিভ নেওয়ার ইভেন্ট কি না
    if (event.logMessageType !== "log:unsubscribe") return;

    const { threadID, logMessageData, author } = event;
    const leftID = logMessageData.leftParticipantFbId;

    // যদি বট নিজে লিভ নেয় বা কিক খায়, তবে মেসেজ দিবে না
    if (leftID == api.getCurrentUserID()) return;

    try {
      // ইউজারের নাম নেওয়া
      const info = await api.getUserInfo(leftID);
      const userName = info[leftID].name;

      // গ্রুপ বা বক্সের নাম নেওয়া
      const threadInfo = await api.getThreadInfo(threadID);
      const threadName = threadInfo.threadName || "এই গ্রুপ";

      // টাইপ নির্ধারণ (নিজে লিভ নাকি কিক)
      const type = leftID == author 
        ? "নালায়েক লিভ নিছে কি মজা 😁🕺🏻" 
        : "আবলামী করার জন্য কিক খেলো 🙄🐸";

      // ভিডিও ইউআরএল (আপনার দেওয়া লিঙ্ক অনুযায়ী)
      const videoUrl = leftID == author 
        ? "https://files.catbox.moe/enjbh3.mp4" 
        : "https://files.catbox.moe/iscfll.mp4";

      // ক্যাশ ফোল্ডার পাথ
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
      const videoPath = path.join(cacheDir, `leave_${leftID}.mp4`);

      // টাইপিং ইন্ডিকেটর দেখানো
      api.sendTypingIndicator(threadID);

      // ভিডিও ডাউনলোড করা
      const response = await axios.get(videoUrl, { responseType: "arraybuffer" });
      await fs.outputFile(videoPath, Buffer.from(response.data));

      // মেসেজ ফরম্যাট
      const msg = {
        body: `বিদায় ${userName}!\n\nতুমি ${type}\nগ্রুপ: ${threadName}`,
        attachment: fs.createReadStream(videoPath),
        mentions: [{ tag: userName, id: leftID }]
      };

      // মেসেজ পাঠানো
      return api.sendMessage(msg, threadID, () => {
        // পাঠানোর পর ভিডিও ফাইল ডিলিট করা
        if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
      });

    } catch (err) {
      console.error("Leave Event Error:", err);
    }
  }
};
    
