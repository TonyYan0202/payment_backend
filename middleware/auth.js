const jwt = require('jsonwebtoken');

/*function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user; // { id, username }
    next();
  });
}*/
function authenticateToken(req, res, next) {
  const token = req.cookies.token;  
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }
  jwt.verify(token, process.env.JWT_SECRET, (err, userdata) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.userdata = userdata; // { id, username, role }
    next();
  });
}

// 檢查特定角色的中介軟體工廠
function authorize(allowedRoles = []) {
    return (req, res, next) => {
        // 安全檢查：確保前一個 middleware (authenticateToken) 已經執行並拿到 user
        if (!req.userdata || !req.userdata.role) {
            return res.status(403).json({ message: '拒絕存取：找不到身分資訊' });
        }

        // 檢查當前使用者的 role 是否在 allowedRoles 名單中
        if (allowedRoles.includes(req.userdata.role)) {
            next(); // 角色符合，放行
        } else {
            return res.status(403).json({ 
                message: `權限不足：您的角色為 ${req.userdata.role}，無法執行此操作` 
            });
        }
    };
}

module.exports = { authenticateToken, authorize };
