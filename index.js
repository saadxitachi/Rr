const { spawn } = require("child_process");
const express = require('express');
const app = express();

// Uptime Server
app.get('/', (req, res) => res.send('Izumi Bot Engine is Running!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('✅ Uptime server active');
});

function startBot() {
    // এখানে Goat.js ফাইলটি রান করা হচ্ছে
    const child = spawn("node", ["Goat.js"], {
        cwd: __dirname,
        stdio: "inherit",
        shell: true
    });

    child.on("close", (code) => {
        if (code === 2) {
            console.log("🔄 Restarting Bot...");
            startBot();
        }
    });
}

startBot();
