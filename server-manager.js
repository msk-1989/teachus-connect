const { spawn } = require('child_process');
const fs = require('fs');

const logFile = '/home/z/my-project/dev.log';

function startServer() {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logFile, `\n[${timestamp}] Starting production server...\n`);
  
  const server = spawn('npx', ['next', 'start', '-p', '3000'], {
    cwd: '/home/z/my-project',
    env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=2048' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  
  server.stdout.on('data', (data) => {
    fs.appendFileSync(logFile, data.toString());
  });
  
  server.stderr.on('data', (data) => {
    fs.appendFileSync(logFile, data.toString());
  });
  
  server.on('close', (code) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `\n[${timestamp}] Server exited with code ${code}\n`);
    setTimeout(startServer, 3000);
  });
  
  server.on('error', (err) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `\n[${timestamp}] Server error: ${err.message}\n`);
    setTimeout(startServer, 3000);
  });
}

startServer();
