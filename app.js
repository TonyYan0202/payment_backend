const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pool = require('./database/pool');
const logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

app.use(cors(
  {
  origin: 'http://localhost:5173', // 前端的網址 (Vite 預設 5173)
  credentials: true                // 允許帶 cookie
  },
  {
  origin: 'http://192.168.0.73:5173', // 前端的網址 (Vite 預設 5173)
  credentials: true                // 允許帶 cookie
  }
  ));
app.use(express.json());
app.use(errorHandler);
app.use(cookieParser());

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
const stateRoutes = require('./routes/state');
app.use('/api/state', stateRoutes);
const tradeRoutes = require('./routes/trade');
app.use('/api/trade', tradeRoutes);


pool.getConnection()
  .then(connection => {
    logger.info('✅ DataBase connected successfully!');
    //console.log('✅ DataBase connected successfully!');
    connection.release();
  })
  .catch(err => {
    logger.error('❌ DataBase connection failed:', err.message);
    //console.error('❌ DataBase connection failed:', err.message);
    process.exit(1);
  });

const PORT = process.env.EXPRESS_PORT || 3000;
app.listen(PORT, () => {
  logger.info(`✅ Server running on http://localhost:${PORT}`);
});
