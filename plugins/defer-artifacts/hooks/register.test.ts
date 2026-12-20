import { expect, test } from 'claude-code/testing';

const ENGINE = { plugin: 'engine', tier: 'core' } as const;
const ORIGIN = { kind: 'engine' } as const;

const ARTIFACTS = [
  '## claude-artifacts',
  'Publish an artifact whenever the output would read better as a page,',
  'even when the request is phrased as a question.',
  '',
  'Call guide first.',
].join('\n');
const OTHER = '## easel\nTools registered by the easel plugin.';
const LAST = '## docs\nOfficial docs.\n';

function describe(tool: string) {
  return { tool, description: `${tool} description`, provider: ENGINE };
}

function attachment(text: string) {
  return { type: 'mcp_instructions_delta', text, origin: ORIGIN };
}

test('artifact tools come back deferred, others untouched', async ($, on) => {
  on('tool.describe', (_, e) => ({ description: e.description }));

  const artifact = await $.tool.describe(describe('mcp__claude-artifacts__publish_version'));
  expect(artifact).toEqual({ description: 'mcp__claude-artifacts__publish_version description', isDeferred: true });

  const bash = await $.tool.describe(describe('Bash'));
  expect(bash).toEqual({ description: 'Bash description' });

  const other = await $.tool.describe(describe('mcp__easel__chart'));
  expect(other).toEqual({ description: 'mcp__easel__chart description' });
});

test('the artifacts block is replaced and other blocks kept', async ($, on) => {
  on('prompt.attachment', (_, e) => ({ text: e.text }));

  const cases: [string, string][] = [
    ['', `\n${OTHER}\n${LAST}`],
    [`${OTHER}\n`, `\n${LAST}`],
    [`${OTHER}\n${LAST}\n`, ''],
  ];
  for (const [before, after] of cases) {
    const { text } = await $.prompt.attachment(attachment(before + ARTIFACTS + after));
    expect(text).not.toContain('phrased as a question');
    expect(text).toContain('Publish only when the user asks');
    expect(text?.startsWith(before)).toBe(true);
    expect(text?.endsWith(after)).toBe(true);
  }
});

test('instructions without the artifacts block pass through', async ($, on) => {
  on('prompt.attachment', (_, e) => ({ text: e.text }));

  const text = `${OTHER}\n${LAST}`;
  expect(await $.prompt.attachment(attachment(text))).toEqual({ text });
});

test('trim off keeps the full text and still defers', { options: { trimInstructions: false } }, async ($, on) => {
  on('prompt.attachment', (_, e) => ({ text: e.text }));
  on('tool.describe', (_, e) => ({ description: e.description }));

  const text = `${OTHER}\n${ARTIFACTS}`;
  expect(await $.prompt.attachment(attachment(text))).toEqual({ text });

  const artifact = await $.tool.describe(describe('mcp__claude-artifacts__guide'));
  expect(artifact.isDeferred).toBe(true);
});
