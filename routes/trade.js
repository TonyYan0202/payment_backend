const express = require('express');
const pool = require('../database/pool');
const { authenticateToken, authorize } = require('../middleware/auth');
const { sseConnections, pendingTrades } = require('../utils/connectionManager');
const logger = require('../utils/logger');
const generateTradeId = require('../utils/generateTradeId')
const TRADE_STATUS = require('../utils/constants')
const router = express.Router();

router.get('/subscribe', authenticateToken, authorize(['stall', 'user']), (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const userId = req.userdata.id;
    
    // 將連線存入 Map
    sseConnections.set(userId, res);
    logger.info(`User ${userId} 連線已建立`);

    // 斷線清理
    req.on('close', () => {
        sseConnections.delete(userId);
        logger.info(`User ${userId} 已斷線`);
    });
});

router.post('/order', authenticateToken, authorize(['user']), async (req, res) => {
    const { stall_id, amount } = req.body;
    const buyerId = req.userdata.id;
    const tradeId = generateTradeId(stall_id); // 產生交易 ID

    // 1. 建立交易物件 (狀態維持)
    const tradeData = {
        tradeId,
        buyerId,
        stallId: stall_id,
        amount,
        status: TRADE_STATUS.PENDING,
        // 設定 60 秒自動過期
        timer: setTimeout(() => {
            if (pendingTrades.has(tradeId)) {
                // 通知買家交易超時
                sendSSE(buyerId, { tradeId, status: TRADE_STATUS.TIMEOUT });
                pendingTrades.delete(tradeId);
            }
        }, 60000)
    };

    // 2. 存入 pendingTrades Map
    pendingTrades.set(tradeId, tradeData);

    // 3. SSE 通知【商家】：有人要付錢給你了
    sendSSE(stall_id, {
        type: 'NEW_PAYMENT_REQUEST',
        tradeId,
        amount,
        from: req.user.username
    });

    res.json({ tradeId, status: 'pending' });
});

// POST /api/trade/confirm
router.post('/confirm', authenticateToken, authorize(['stall']), async (req, res) => {
    const { tradeId, action } = req.body; // action: 'accept' 或 'reject'
    const stallId = req.userdata.id;

    const trade = pendingTrades.get(tradeId);

    if (!trade) return res.status(404).json({ message: '交易不存在或已過期' });
    if (trade.stallId !== stallId) return res.status(403).json({ message: '無權操作' });

    // 停止計時器
    clearTimeout(trade.timer);

    if (action === 'accept') {
        // --- 這裡執行資料庫扣款 SQL ---
        // UPDATE users SET balance = balance - ...
        
        // SSE 通知【買家】：扣款成功
        sendSSE(trade.buyerId, { tradeId, status: TRADE_STATUS.SUCCESS });
    } else {
        // SSE 通知【買家】：商家拒絕
        sendSSE(trade.buyerId, { tradeId, status: TRADE_STATUS.REJECTED });
    }

    // 任務完成，從 Map 移除
    pendingTrades.delete(tradeId);
    res.json({ message: '處理完成' });
});

// 使用者下單
/*router.post("/order", authenticateToken, async (req, res) => {
  const { stall_code, money } = req.body;
  const userId = req.user.id;

  try {
    const trade = await tradeService.createTrade(userId, stall_code, money);
    res.json({ success: true, tradeId: trade.id });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});*/

// 攤商確認交易
/*router.post("/confirm", authenticateToken, async (req, res) => {
  const { tradeId } = req.body;
  const stallId = req.userid.id; 
  try {
    const trade = await tradeService.confirmTrade(tradeId, stallId);

    // 執行扣款 + 入帳
    await paymentService.processPayment(trade);

    res.json({ success: true, message: "交易完成" });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});*/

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

function sendSSE(userId, data) {
    const res = sseConnections.get(userId);
    if (res) {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
        return true;
    }
    return false; // 對方不在線上
}

module.exports = router;
