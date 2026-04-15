# ⚡️ ZapBot AI - The 1-Click Telegram DeFi Agent

![Solana](https://img.shields.io/badge/Solana-Devnet-green?style=for-the-badge&logo=solana)
![Meteora](https://img.shields.io/badge/Meteora-DLMM-blue?style=for-the-badge)
![Telegram](https://img.shields.io/badge/Telegram-Bot-blue?style=for-the-badge&logo=telegram)
![Status](https://img.shields.io/badge/Status-Live_24/7-brightgreen?style=for-the-badge)

**Built by a 19-year-old entirely on an iPhone 13.**

ZapBot AI is an autonomous Telegram agent that brings the power of Solana DeFi to your fingertips. It eliminates the need for clunky mobile web-wallets, allowing users to discover the hottest Meteora pools and instantly provide liquidity ("Zap In") using just natural commands.

## 🚀 The Problem vs The Solution

**The Problem:** Providing liquidity on DEXs via a mobile phone is a nightmare. It requires connecting wallets, approving multiple transactions, dealing with slippage, and navigating complex UI/UX.
**The Solution:** ZapBot AI. You send a message on Telegram -> ZapBot calculates bins, generates optimal spot strategies, securely signs, and lands the transaction directly on the Solana blockchain.

## 🧠 Architecture (How it Works)

```text
📱 User (Telegram)
     | 1. Sends: /zapin 0.1
     ▼
🤖 ZapBot AI Agent ───► 🔍 Queries LP Agent API for Top Meteora Pool
     |                  
     ◄─── 📊 Fetches Active Bins & Generates "Spot" Strategy
     |
🔐 Wallet (Keypair) ───► ✍️ Signs Transaction Locally (Secure)
     |
     ▼ (Raw Signed Tx)
⛓️ Solana Blockchain ───► 🚀 Broadcasts directly via RPC (Zero API latency)
     |
     ▼
🎉 Success! Returns Official Solana Explorer Link to User
```

## ✨ Key Features

* Live Pool Discovery: Fetches real-time Meteora DLMM/DAMM pools using /hotpools.
* One-Click Zap In: Command /zapin <amount> does all the heavy lifting.
* Resilient RPC Push: Bypasses middle-man landing servers and broadcasts raw signed transactions directly to Solana Devnet for 100% reliability.
* Always Online: Powered by a background Express server ensuring the bot is testable 24/7.

## 🛠 Tech Stack

* Node.js & Express
* @solana/web3.js
* node-telegram-bot-api
* LP Agent Open API

## 👨‍💻 Developer's Note

"I wanted to prove that the future of Web3 mass adoption isn't through browser extensions, but through seamless chat interfaces. I coded this entire project, debugged complex payload structures, and navigated API bottlenecks using nothing but my iPhone 13. Mobile-first development for a mobile-first future."

## 🏆 How to Test (Judges)

1. Message the bot on Telegram: [Insert Your Bot Link Here e.g., @MyZapBot]
2. Type /start to see the menu.
3. Type /zapin 0.1 and watch the magic happen!

