const test = require('node:test')
const assert = require('node:assert/strict')
const { mkdtempSync, readFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

test('renders a 1024 × 1024 PNG under one MiB', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'dog-sofa-'))
  const previous = process.env.OUTPUT_DIR
  t.after(() => {
    if (previous === undefined) delete process.env.OUTPUT_DIR
    else process.env.OUTPUT_DIR = previous
    rmSync(root, { recursive: true, force: true })
  })
  process.env.OUTPUT_DIR = join(root, 'out')
  await import('../main.ts')
  const png = readFileSync(join(root, 'out', 'entry.png'))
  assert.deepEqual(png.subarray(0, 8), Buffer.from('89504e470d0a1a0a', 'hex'))
  assert.equal(png.readUInt32BE(8), 13)
  assert.equal(png.toString('ascii', 12, 16), 'IHDR')
  assert.equal(png.readUInt32BE(16), 1024)
  assert.equal(png.readUInt32BE(20), 1024)
  assert.ok(png.length < 1024 * 1024, `PNG is ${png.length} bytes`)
})
