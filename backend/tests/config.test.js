
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

test('configuration parses multiple frontend origins', () => {
  const configPath = path.resolve(__dirname, '../src/config.js');

  const result = spawnSync(
    process.execPath,
    ['-e', `
      process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';
      process.env.JWT_SECRET = 'test-secret';
      process.env.FRONTEND_ORIGINS = 'https://rp-csrs.vercel.app, https://example.com';

      const config = require(${JSON.stringify(configPath)});
      console.log(JSON.stringify(config.frontendOrigins));
    `],
    { encoding: 'utf8' }
  );

  assert.equal(result.status, 0, result.stderr);

  const origins = JSON.parse(result.stdout.trim());

  assert.deepEqual(origins, [
    'https://rp-csrs.vercel.app',
    'https://example.com'
  ]);
});
