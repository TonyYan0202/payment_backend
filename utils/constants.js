// utils/constants.js

const TRADE_STATUS = {
    PENDING: 'pending',
    SUCCESS: 'success',
    REJECTED: 'stall_reject',
    CANCELLED: 'user_cancel',
    TIMEOUT: 'expired'
};

//const ROLES = {
//    ADMIN: 'admin',
//    USER: 'user',
//    STALL: 'stall'
//};

// 匯出這兩個物件
module.exports = {
    TRADE_STATUS,
    //ROLES
};