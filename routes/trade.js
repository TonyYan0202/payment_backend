const express = require('express');
const pool = require('../database/pool');
const { authenticateToken, authorize } = require('../middleware/auth');
//const tradeService = require("../services/tradeService");

const router = express.Router();

// 使用者下單
router.post("/order", authenticateToken, async (req, res) => {
  const { stall_code, money } = req.body;
  const userId = req.user.id;

  try {
    const trade = await tradeService.createTrade(userId, stall_code, money);
    res.json({ success: true, tradeId: trade.id });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 攤商確認交易
router.post("/confirm", authenticateToken, async (req, res) => {
  const { tradeId } = req.body;
  const stallId = req.user.id; 
  try {
    const trade = await tradeService.confirmTrade(tradeId, stallId);

    // 執行扣款 + 入帳
    await paymentService.processPayment(trade);

    res.json({ success: true, message: "交易完成" });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 後端支付通知路由
/*app.get('/api/payments/listen', authenticateToken, (req, res) => {
    // 1. 設置 SSE 必要的 Header
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // 2. 保持連線，發送一個初始訊息
    res.write('data: {"status": "connected"}\n\n');

    // 💡 實際應用中，你會在這裡訂閱資料庫或 Redis 的訊息
    // 這裡用一個模擬的監聽器作為範例
    const paymentCallback = (data) => {
        // SSE 格式必須以 "data: " 開頭，以 "\n\n" 結尾
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    // 模擬：假設 5 秒後支付成功 (實際會由金流回傳觸發)
    setTimeout(() => {
        paymentCallback({ status: 'success', amount: 100, message: '支付成功！' });
    }, 5000);

    // 3. 當客戶端斷開連線時清理資源
    req.on('close', () => {
        console.log('客戶端中斷 SSE 連線');
        res.end();
    });
});*/

module.exports = router;
