const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');

const logFile = '/home/z/my-project/dev.log';

function log(msg) {
  const ts = new Date().toISOString();
  const line = `[${ts}] ${msg}\n`;
  fs.appendFileSync(logFile, line);
  console.log(line.trim());
}

log('Starting production server...');

process.on('uncaughtException', (err) => {
  log(`UNCAUGHT EXCEPTION: ${err.message}\n${err.stack}`);
});

process.on('unhandledRejection', (reason, promise) => {
  log(`UNHANDLED REJECTION: ${reason}`);
});

process.on('SIGTERM', () => {
  log('Received SIGTERM');
  process.exit(0);
});

process.on('SIGINT', () => {
  log('Received SIGINT');
  process.exit(0);
});

process.on('exit', (code) => {
  log(`Process exiting with code ${code}`);
});

const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });
  
  server.listen(3000, (err) => {
    if (err) {
      log(`Server error: ${err.message}`);
      throw err;
    }
    log('> Production server ready on http://localhost:3000');
  });
  
  server.on('error', (err) => {
    log(`Server error event: ${err.message}`);
  });
  
  // Memory monitoring
  setInterval(() => {
    const mem = process.memoryUsage();
    log(`Memory: RSS=${Math.round(mem.rss/1024/1024)}MB Heap=${Math.round(mem.heapUsed/1024/1024)}MB/${Math.round(mem.heapTotal/1024/1024)}MB`);
  }, 10000);
}).catch((err) => {
  log(`Prepare error: ${err.message}\n${err.stack}`);
  process.exit(1);
});
