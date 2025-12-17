function generateTradeId(stallId) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const MM = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  const timestamp = `${yyyy}${MM}${dd}${hh}${mm}${ss}`;

  return `${stallId}_${timestamp}`;
}

module.exports = { generateTradeId };
