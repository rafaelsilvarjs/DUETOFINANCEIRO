const { spawn } = require('child_process');
const http = require('http');

const processes = [];
let keepAliveTimer = null;

function log(message) {
  process.stdout.write(`${message}\n`);
}

function waitForHttpOk(url, label, timeoutMs = 30000) {
  const startedAt = Date.now();

  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();

        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 400) {
          log(`OK ${label}: ${url}`);
          resolve();
          return;
        }

        retry(new Error(`${label} respondeu com status ${res.statusCode}`));
      });

      req.on('error', retry);
      req.setTimeout(2000, () => req.destroy(new Error(`Timeout em ${label}`)));
    };

    const retry = (error) => {
      if (Date.now() - startedAt >= timeoutMs) {
        reject(new Error(`Falha ao validar ${label}: ${error.message}`));
        return;
      }

      setTimeout(attempt, 1000);
    };

    attempt();
  });
}

function startProcess(name, command, args, options = {}) {
  const useWindowsNpmShim = process.platform === 'win32' && command === 'npm';
  const resolvedCommand = useWindowsNpmShim ? 'cmd.exe' : command;
  const resolvedArgs = useWindowsNpmShim
    ? ['/d', '/s', '/c', 'npm', ...args]
    : args;

  const child = spawn(resolvedCommand, resolvedArgs, {
    stdio: 'pipe',
    shell: false,
    ...options,
  });

  processes.push(child);

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${name}] ${chunk}`);
  });

  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${name}] ${chunk}`);
  });

  child.on('exit', (code) => {
    if (code !== null) {
      log(`[${name}] encerrado com código ${code}`);
    }
  });

  return child;
}

function shutdown(code = 0) {
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }

  processes.forEach((child) => {
    if (!child.killed) {
      child.kill();
    }
  });

  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('uncaughtException', (error) => {
  console.error(error);
  shutdown(1);
});
process.on('unhandledRejection', (error) => {
  console.error(error);
  shutdown(1);
});

async function main() {
  log('Iniciando backend em http://localhost:4000 ...');
  startProcess('backend', 'node', ['backend/server.js']);
  await waitForHttpOk('http://localhost:4000/api/health', 'backend');

  log('Iniciando frontend em http://localhost:5173 ...');
  startProcess('frontend', 'npm', ['run', 'dev', '--', '--host', 'localhost']);
  await waitForHttpOk('http://localhost:5173', 'frontend');

  log('');
  log('Ambiente pronto para o VS Code:');
  log('- Frontend: http://localhost:5173');
  log('- Backend:  http://localhost:4000/api/health');
  log('- VS Code: abra "Simple Browser: Show" e cole http://localhost:5173');
  log('');
  log('Pressione Ctrl+C neste terminal para encerrar frontend e backend.');

  keepAliveTimer = setInterval(() => {}, 1000);
}

main().catch((error) => {
  console.error(error.message);
  shutdown(1);
});
