import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import type { Farm } from '../src/systems/farm'
test(
  'dois clientes disputam uma colheita e um terceiro recupera a sala',
  { timeout: 13000 },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), 'kingdom-'))
    const port = 19000 + Math.floor(Math.random() * 10000)
    const child = spawn(
      process.execPath,
      ['--import', 'tsx', 'server/main.ts'],
      {
        env: {
          ...process.env,
          PORT: String(port),
          DATABASE_URL: process.env.TEST_DATABASE_URL || '',
          SAVE_DIR: dir,
        },
      },
    )
    const clients: WebSocket[] = []
    t.after(async () => {
      for (const ws of clients) ws.terminate()
      child.kill()
      await rm(dir, { recursive: true, force: true })
    })
    await new Promise<void>((resolve, reject) => {
      child.stdout.once('data', () => resolve())
      child.once('exit', () => reject(Error('Servidor indisponível')))
    })
    function client(code: string) {
      const ws = new WebSocket('ws://127.0.0.1:' + port + '/room/' + code, {
        origin: 'http://127.0.0.1:' + port,
      })
      clients.push(ws)
      const events: { farm?: Farm; room: string; error?: string }[] = []
      ws.on('message', (msg) => events.push(JSON.parse(msg.toString())))
      async function next() {
        for (let i = 0; i < 400; i++) {
          const event = events.shift()
          if (event && (event.farm || event.error)) return event
          await new Promise((res) => setTimeout(res, 10))
        }
        throw Error('Tempo excedido')
      }
      return { next, ws, events }
    }
    const a = client('new'),
      room = (await a.next()).room,
      b = client(room)
    assert.equal((await b.next()).farm?.rev, 0)
    for (const c of [a, b])
      c.ws.send(JSON.stringify({ op: 'harvest', index: 0 }))
    const results = await Promise.all([a.next(), b.next()])
    for (const event of results) assert.equal(event.farm?.stock[0], 3)
    await new Promise((res) => setTimeout(res, 120))
    const late = await (a.events.length ? a : b).next()
    assert.ok(late.error)
    const c = client(room)
    const saved = (await c.next()).farm
    assert.equal(saved?.rev, 1)
    assert.equal(saved?.stock[0], 3)
    c.ws.send(JSON.stringify({ op: 'work', id: 3 }))
    for (const client of [a, b, c]) {
      const f = (await client.next()).farm
      assert.equal(f?.stock[31], 0)
      assert.equal(f?.ranch[0]?.id, 3)
    }
  },
)
