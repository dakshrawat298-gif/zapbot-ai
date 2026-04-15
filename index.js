require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios'); 
const web3 = require('@solana/web3.js');
const bs58 = require('bs58'); 
const express = require('express'); // 24/7 Uptime ke liye

// --- 1. KEEP ALIVE SERVER (For 24/7 Uptime) ---
const app = express();
app.get('/', (req, res) => res.send('ߔ ZapBot AI is ALIVE 24/7!'));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`ߌ Web server running on port ${port} for UptimeRobot`));
// ----------------------------------------------

const token = process.env.TELEGRAM_BOT_TOKEN;
const bot = new TelegramBot(token, {polling: true});

const API_BASE = "https://api.lpagent.io/open-api/v1";
const lpApiKey = process.env.LP_AGENT_API_KEY ? process.env.LP_AGENT_API_KEY.trim() : null;

const connection = new web3.Connection(web3.clusterApiUrl('devnet'), 'confirmed');
let wallet;

try {
  const rawKey = process.env.SOLANA_PRIVATE_KEY;
  if (rawKey) {
    wallet = web3.Keypair.fromSecretKey(bs58.decode(rawKey.trim()));
    console.log("✅ Solana Wallet Connected!");
  }
} catch (error) {
  console.error("❌ Error loading Solana wallet:", error.message);
}

if (lpApiKey) console.log("✅ Premium LP Agent API Key Loaded!");
console.log("ߚ ZapBot AI is awake and running on Telegram...");

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, "Welcome to ZapBot AI! ߚ\nYour 1-Click DeFi Agent.\n\nCommands:\n/hotpools\n/zapin <amount>\n/portfolio");
});

bot.onText(/\/hotpools/, async (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, "ߔ Scanning live Meteora pools...");
  try {
    const response = await axios.get(`${API_BASE}/pools/discover?chain=SOL&sortOrder=desc&pageSize=3`, {
        headers: { "x-api-key": lpApiKey }
    });
    let pools = response.data.data || response.data;
    let message = "ߔ **Top Meteora Pools (Live):**\n\n";
    pools.slice(0, 3).forEach((pool, index) => {
        message += `${index + 1}. **${pool.token0_symbol}/${pool.token1_symbol}** (TVL: $${pool.tvl || 0})\n`;
    });
    bot.sendMessage(chatId, message + "\nReply with '/zapin 0.1' to invest.", {parse_mode: 'Markdown'});
  } catch (e) { bot.sendMessage(chatId, "❌ API Error."); }
});

bot.onText(/\/portfolio/, async (msg) => {
  if (!wallet) return;
  const balance = await connection.getBalance(wallet.publicKey);
  bot.sendMessage(msg.chat.id, `ߒ **Balance:** ${balance / web3.LAMPORTS_PER_SOL} SOL`, {parse_mode: 'Markdown'});
});

bot.onText(/\/zapin (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const amount = parseFloat(match[1]);
  if (isNaN(amount)) return bot.sendMessage(chatId, "❌ Invalid amount.");

  bot.sendMessage(chatId, `⚡ Initiating Zap In of **${amount} SOL**...`);

  try {
    // 1. Get Pool
    const discoverRes = await axios.get(`${API_BASE}/pools/discover?chain=SOL&sortOrder=desc&pageSize=1`, {
        headers: { "x-api-key": lpApiKey }
    });
    const poolData = (discoverRes.data.data || discoverRes.data)[0];
    const poolId = poolData.pool || poolData.poolAddress || poolData.id;

    bot.sendMessage(chatId, `Target Pool: **${poolData.token0_symbol}/${poolData.token1_symbol}**.\nGenerating smart transaction...`);

    const infoRes = await axios.get(`${API_BASE}/pools/${poolId}/info`, {
        headers: { "x-api-key": lpApiKey }
    });
    const infoData = infoRes.data.data || infoRes.data;

    const zapPayload = {
        strategy: "Spot",
        stratergy: "Spot", // Handle API Typo
        inputSOL: amount,
        percentX: 0.5,
        slippage_bps: 500,
        owner: wallet.publicKey.toString(),
        mode: "zap-in"
    };

    if (infoData.liquidity && infoData.liquidity.activeBin) {
        zapPayload.fromBinId = infoData.liquidity.activeBin.binId - 34;
        zapPayload.toBinId = infoData.liquidity.activeBin.binId + 34;
    }

    // 2. Build TX
    const genRes = await axios.post(`${API_BASE}/pools/${poolId}/add-tx`, zapPayload, {
        headers: { "x-api-key": lpApiKey, "Content-Type": "application/json" },
        validateStatus: () => true
    });

    const responseBody = genRes.data;
    if (genRes.status >= 400 || responseBody.status === "error" || responseBody.errors) {
        throw new Error("Generation Error: " + JSON.stringify(responseBody, null, 2));
    }

    const txData = responseBody.data || responseBody;

    bot.sendMessage(chatId, `Submitting DIRECTLY to Solana Devnet... ߚ`);

    // 3. Extract & Sign TXs
    const allTxs = [
        ...(txData.closeTxs || []),
        ...(txData.swapTxs || []),
        ...(txData.swapTxsWithJito || []),
        ...(txData.addLiquidityTxsWithJito || [])
    ];

    if (allTxs.length === 0) throw new Error("API didn't generate any transactions!");

    let txHash = "";
    for (let txBase64 of allTxs) {
        const txBuffer = Buffer.from(txBase64, 'base64');
        const transaction = web3.VersionedTransaction.deserialize(txBuffer);
        transaction.sign([wallet]);

        // Push directly to Blockchain
        txHash = await connection.sendRawTransaction(transaction.serialize(), { 
            skipPreflight: true,
            maxRetries: 3
        });
        await new Promise(r => setTimeout(r, 1000));
    }

    // ߔ Changed to Official Solana Explorer ߔ
    bot.sendMessage(chatId, `✅ **ZAP IN SUCCESSFUL!** ߎ\n\nView on Solana Explorer:\nhttps://explorer.solana.com/tx/${txHash}?cluster=devnet`, {parse_mode: 'Markdown'});
  } catch (error) {
    bot.sendMessage(chatId, "❌ Transaction failed. Check console.");
    console.log("--- API ERROR ---", error.message);
  }
});