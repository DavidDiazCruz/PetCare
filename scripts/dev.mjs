import { spawn } from 'node:child_process';

const children = [
  spawn(process.execPath, ['--env-file-if-exists=.env', 'server/index.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, PORT: '3001' },
  }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...process.argv.slice(2)], {
    stdio: 'inherit',
  }),
];

function stop() {
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}

for (const child of children) {
  child.once('exit', (code) => {
    process.exitCode ??= code ?? 1;
    stop();
  });
  child.once('error', (error) => {
    console.error(error);
    process.exitCode = 1;
    stop();
  });
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
