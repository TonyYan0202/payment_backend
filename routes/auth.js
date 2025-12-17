const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../database/pool');
const logger = require('../utils/logger');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 註冊 暫時棄用
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    // 檢查是否有使用者
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length) {
      return res.status(409).json({ message: 'Username already exists' });
    }
    // 密碼雜湊
    const hash = await bcrypt.hash(password, 10);
    // 新增使用者
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    next(err);
  }
});

// 登入 
router.post('/login', async (req, res, next) => {
  try {
    const { account, password } = req.body;
    logger.info(`${account}嘗試登入`);
    const [rows] = await pool.query('SELECT id, username, account, password_hash , balance , role FROM users WHERE account = ?', [account]);
    if (!rows.length) {
      return res.status(401).json({ message: 'User not found!' });
    }
    const userdata = rows[0];
    const username = userdata.username;
    const role = userdata.role;
    const balance = userdata.balance;
    const match = await bcrypt.compare(password, userdata.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Password Error!' });
    }
    const token = jwt.sign({ id:userdata.id, username: username ,role: role }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.cookie('token', token, {
      httpOnly: true,   // 前端 JS 無法存取 (防 XSS)
      //secure: true,     // 僅在 HTTPS 下傳送
      sameSite: 'Strict', // 防止 CSRF (可改成 'Lax' 或 'None')
      maxAge: 1000 * 60 * 60 * 2// 有效期 2 小時
    });
    // 記錄登入 IP
    const clientIp = req.ip;
    await pool.query('INSERT INTO login_logs (date, username, ip) VALUES (?, ?, ?)', [new Date(), userdata.username, clientIp]);
    //res.json({ token });
    logger.info(`${account}成功登入`);
    res.json({ username , role, balance });
  } catch (err) {
    next(err);
  }
});
//登出
router.post('/logout', authenticateToken, (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out successfully' });
});

//驗證
router.get('/verify', (req, res) => { //棄用
  const token = req.cookies.token
  if (!token) {
    return res.status(401).json({ message: 'No token' })
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' })
    // user = { username, role } 來自簽發 token 的 payload
    res.json({ user })
  })
});

module.exports = router;
