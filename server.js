const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

const PORT = 3000;
const LOG_FILE = path.join(__dirname, 'visitors.log');
const BACKUP_FILE = path.join(__dirname, 'backup.log');

const sendJSON = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const getPath = (url) => new URL(url, `http://localhost:${PORT}`).pathname;

const server = http.createServer(async (req, res) => {
  const path = getPath(req.url);

  try {
    if (path === '/updateUser' && req.method === 'GET') {
      const time = new Date().toISOString();
      await fs.appendFile(LOG_FILE, `[${time}] User visited\n`);
      sendJSON(res, 200, { success: true, timestamp: time });
    }
    else if (path === '/saveLog' && req.method === 'GET') {
      try {
        const content = await fs.readFile(LOG_FILE, 'utf8');
        res.writeHead(200);
        res.end(content);
      } catch {
        res.end('');
      }
    }
    else if (path === '/backup' && req.method === 'POST') {
      try {
        const content = await fs.readFile(LOG_FILE, 'utf8');
        await fs.writeFile(BACKUP_FILE, content);
        sendJSON(res, 200, { success: true, message: 'Backup created' });
      } catch {
        sendJSON(res, 404, { error: 'Log file not found' });
      }
    }
    else if (path === '/clearLog' && req.method === 'GET') {
      await fs.writeFile(LOG_FILE, '');
      sendJSON(res, 200, { success: true, message: 'Log cleared' });
    }
    else if (path === '/serverInfo' && req.method === 'GET') {
      const cpus = os.cpus();
      const mem = os.totalmem();
      sendJSON(res, 200, {
        hostname: os.hostname(),
        platform: os.platform(),
        cpus: cpus.length,
        memory: `${(mem / (1024 ** 3)).toFixed(2)} GB`,
        uptime: Math.floor(os.uptime()),
        nodeVersion: process.version
      });
    }
    else {
      sendJSON(res, 404, { error: 'Not found' });
    }
  } catch (e) {
    sendJSON(res, 500, { error: e.message });
  }
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
module.exports = server;