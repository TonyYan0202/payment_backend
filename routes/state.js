const express = require('express');
const pool = require('../database/pool');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

/*router.get('/trade', authenticateToken ,async (req, res) => { //顯示所有交易 效能可能出事 後可能改成post 需改進
    const username = req.user.username;
    const role = req.user.role;
    if(role === 'stall' || role === 'customer') {
        try {
            const [rows] = await pool.query('SELECT * FROM trade_logs WHERE username = ?', [username]);
            res.json({ trades: rows });
        } catch (err) {
            console.error('Error fetching trade status:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    } else if(role === 'admin') {
        try {
            const [rows] = await pool.query('SELECT * FROM trade_logs');
            res.json({ trades: rows });
        } catch (err) {
            console.error('Error fetching trade status:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    } else {
        res.status(403).json({ message: 'Forbidden' });
    }
});*/

/*router.get('/balance', authenticateToken ,async (req, res) => { //暫時棄用
    const username = req.user.username;
    const role = req.user.role;
    try {
        const [rows] = await pool.query('SELECT balance FROM users WHERE username = ?', [username]);
        res.json({ balance: rows });
    } catch (err) {
        console.error('Error fetching trade status:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
});*/

/*router.get('/user', authenticateToken ,async (req, res) => { //暫時棄用
    const username = req.user.username;
    const role = req.user.role;
    if(role === 'stall') {
        try {
            const [rows] = await pool.query('SELECT id, username FROM users WHERE username = ?', [username]); //不排除新增trade_id
            res.json({ user: rows });
        } catch (err) {
            console.error('Error fetching user data:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    } else if(role === 'admin' || role === 'customer') {
        try {
            const [rows] = await pool.query('SELECT username FROM users WHERE username = ?', [username]);
            res.json({ user: rows });
        } catch (err) {
            console.error('Error fetching user data:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    } else {
        res.status(403).json({ message: 'Forbidden' });
    }
});*/

/*router.get('/login', authenticateToken ,async (req, res) => { //目前沒有選擇顯示時段 只有顯示前10筆 或許改成POST
    const username = req.user.username;
    const role = req.user.role;
    if(role === 'admin') {
        try {
            const [rows] = await pool.query('SELECT date, username, IP FROM login_logs ORDER BY date DESC LIMIT 10');
            res.json({ logs: rows });
        } catch (err) {
            console.error('Error fetching user data:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    } else {
        res.status(403).json({ message: 'Forbidden' });
    }
});*/

router.get('/userdata', authenticateToken ,async (req, res) => { 
    const username = req.userdata.username;
    const role = req.userdata.role;
    try {
        const [rows] = await pool.query('SELECT balance FROM users WHERE username = ?', [username]);
        if (rows.length === 0) {
        // 雖然理論上登入成功後一定有，但保險起見，處理查無資料的情況
        return res.status(404).json({ message: 'User data not found.' });
        }
        const balance = rows[0].balance;
        res.json({ username , role, balance });
    } catch (err) {
        console.error('Error fetching trade status:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;