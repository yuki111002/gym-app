import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND_COMMANDS = ['npm run types:check', 'npm run check', 'npm run build'];
const RUST_COMMANDS = ['cargo fmt --check', 'cargo clippy --all-targets -- -D warnings', 'cargo test'];

export function getVerificationCommands(statusOutput) {
    const normalized = statusOutput.replace(/\r\n/g, '\n');
    const hasFrontend = /\.(tsx?|css|html|json)$/m.test(normalized);
    const hasRust = /(\.rs|Cargo\.toml|Cargo\.lock)$/m.test(normalized);

    const commands = [];

    if (hasFrontend) {
        commands.push(...FRONTEND_COMMANDS);
    }

    if (hasRust) {
        commands.push(...RUST_COMMANDS);
    }

    return commands;
}

export function runVerification({
    getStatus = () => execSync('git status --porcelain -uall', { encoding: 'utf8' }),
    run = (cmd) => execSync(cmd, { stdio: 'inherit' }),
} = {}) {
    const commands = getVerificationCommands(getStatus());

    for (const cmd of commands) {
        run(cmd);
    }

    return commands;
}

const isDirectRun =
    process.argv[1] !== undefined &&
    (process.platform === 'win32'
        ? path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()
        : path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));

if (isDirectRun) {
    runVerification();
}
