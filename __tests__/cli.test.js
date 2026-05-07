const path = require('path');
const { spawnSync } = require('child_process');

const cliPath = path.join(__dirname, '..', 'cli', 'index.js');

function runCli(args) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd: path.join(__dirname, '..'),
    encoding: 'utf8'
  });
}

describe('CLI translation shortcuts', () => {
  test('uses KJV when called with -kjv', () => {
    const result = runCli(['-kjv', 'verse', 'JHN', '3', '16']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('God so loved the world');
  });

  test('uses Biblia Tysiąclecia when called with -bt', () => {
    const result = runCli(['-bt', 'verse', 'JHN', '3', '16']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Tak bowiem Bóg umiłował świat');
  });

  test('uses NRSV when called with -nrsv', () => {
    const result = runCli(['-nrsv', 'verse', 'JHN', '3', '16']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('only Son');
  });
});
