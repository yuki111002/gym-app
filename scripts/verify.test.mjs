import assert from 'node:assert/strict';
import test from 'node:test';
import { getVerificationCommands, runVerification } from './verify.mjs';

test('runs only frontend checks when only frontend files changed', () => {
    const status = [
        ' M resources/css/app.css',
        ' M resources/js/pages/Welcome.tsx',
        ' M resources/views/app.html',
        '?? package.json',
    ].join('\n');

    const commands = getVerificationCommands(status);

    assert.deepEqual(commands, ['npm run types:check', 'npm run check', 'npm run build']);
});

test('runs only cargo checks when only Rust files changed', () => {
    const status = [' M src/app.rs', ' M Cargo.toml', ' M Cargo.lock'].join('\n');

    const commands = getVerificationCommands(status);

    assert.deepEqual(commands, ['cargo fmt --check', 'cargo clippy --all-targets -- -D warnings', 'cargo test']);
});

test('runs both frontend and cargo checks when both layers changed', () => {
    const status = [' M resources/js/app.ts', ' M database/migrations/0001_create_users.rs'].join('\n');

    const commands = getVerificationCommands(status);

    assert.deepEqual(commands, [
        'npm run types:check',
        'npm run check',
        'npm run build',
        'cargo fmt --check',
        'cargo clippy --all-targets -- -D warnings',
        'cargo test',
    ]);
});

test('handles Windows CRLF line endings in git status output', () => {
    const status = ' M src/main.rs\r\n M resources/js/pages/Welcome.tsx\r\n';

    const commands = getVerificationCommands(status);

    assert.deepEqual(commands, [
        'npm run types:check',
        'npm run check',
        'npm run build',
        'cargo fmt --check',
        'cargo clippy --all-targets -- -D warnings',
        'cargo test',
    ]);
});

test('returns no commands when neither frontend nor Rust files changed', () => {
    const status = [' M README.md', '?? public/gymbro-model.png'].join('\n');

    assert.deepEqual(getVerificationCommands(status), []);
});

test('runVerification executes planned commands in order and skips cargo for frontend-only changes', () => {
    const executed = [];

    runVerification({
        getStatus: () => ' M resources/js/pages/Welcome.tsx\n',
        run: (cmd) => executed.push(cmd),
    });

    assert.deepEqual(executed, ['npm run types:check', 'npm run check', 'npm run build']);
});
