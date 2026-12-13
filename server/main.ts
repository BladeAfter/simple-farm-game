import { createServer } from 'node:http'
import sirv from 'sirv'
import { WebSocketServer, WebSocket } from 'ws'
import { init, fetchFarm, run } from './store'
import { limiter, roomKey } from './security'
await init()
const server = createServer(sirv('dist', { etag: true }))
const wss = new WebSocketServer({ noServer: true, maxPayload: 512 })
const rooms = new Map<string, Set<WebSocket>>(),
  queues = new Map<string, Promise<void>>()
function enqueue(id: string, task: () => Promise<void>, ws: WebSocket) {
  const next = (queues.get(id) ?? Promise.resolve())
    .then(task)
    .catch(() => ws.close(1011))
  queues.set(id, next)
  void next.finally(() => {
    if (queues.get(id) === next) queues.delete(id)
  })
}
server.on('upgrade', (req, socket, head) => {
  const url = req.url || '',
    id = roomKey(url)
  if (
    !id ||
    ![
      'https://' + req.headers.host,
      'http://' + req.headers.host,
      process.env.APP_ORIGIN,
    ]
      .filter(Boolean)
      .includes(req.headers.origin) ||
    wss.clients.size >= 128
  ) {
    socket.destroy()
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    const allow = limiter()
    const broadcast = (data: object) =>
      rooms.get(id)?.forEach((client) => {
        if (client.readyState === 1)
          client.send(JSON.stringify({ ...data, room: id, time: Date.now() }))
      })
    enqueue(
      id,
      async () => {
        if (ws.readyState !== 1) return
        const farm = await fetchFarm(id, url.endsWith('/new'))
        if (!farm || ws.readyState !== 1) return ws.close(1008)
        const group = rooms.get(id) ?? new Set<WebSocket>()
        if (group.size >= 8) return ws.close(1008)
        rooms.set(id, group)
        group.add(ws)
        ws.send(JSON.stringify({ farm, room: id, time: Date.now() }))
        broadcast({ peers: group.size })
        ws.on('close', () => {
          group.delete(ws)
          if (!group.size) rooms.delete(id)
          else broadcast({ peers: group.size })
        })
        ws.on('message', (data) => {
          if (!allow()) return ws.close(1008)
          let a
          try {
            a = JSON.parse(data.toString())
          } catch {
            return ws.close(1007)
          }
          enqueue(
            id,
            async () => {
              const result = await run(id, a)
              if ('error' in result) ws.send(JSON.stringify(result))
              else broadcast(result)
            },
            ws,
          )
        })
      },
      ws,
    )
  })
})
server.listen(Number(process.env.PORT || 4173), () =>
  console.log(
    'Harvest Kingdom • http://localhost:' + (process.env.PORT || 4173),
  ),
)
