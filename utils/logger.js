const logger = {
    info: (msg) => {
        const time = new Date().toLocaleString('zh-TW', { hour12: false });
        console.log(`[${time}] [INFO] ${msg}`);
    },
    warn: (msg) => {
        const time = new Date().toLocaleString('zh-TW', { hour12: false });
        console.log(`[${time}] [WARN] ${msg}`);
    },
    error: (msg) => {
        const time = new Date().toLocaleString('zh-TW', { hour12: false });
        console.error(`[${time}] [ERROR] ${msg}`);
    }
};


module.exports = logger;