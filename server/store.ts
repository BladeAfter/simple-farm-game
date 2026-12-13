import pg from 'pg'
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { start, apply, type Farm, type Action } from '../src/systems/farm'
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  : null
const dir = process.env.SAVE_DIR || 'data'
export async function init() {
  if (pool)
    await pool.query(
      'CREATE SCHEMA IF NOT EXISTS harvest_private; CREATE TABLE IF NOT EXISTS harvest_private.rooms (id text primary key, farm jsonb not null); REVOKE ALL ON SCHEMA harvest_private FROM PUBLIC',
    )
  else await mkdir(dir, { recursive: true })
}
async function fileSave(id: string, f: Farm) {
  await writeFile(dir + '/' + id + '.tmp', JSON.stringify(f))
  await rename(dir + '/' + id + '.tmp', dir + '/' + id + '.json')
}
export async function fetchFarm(id: string, fresh: boolean): Promise<Farm> {
  if (fresh) {
    const f = start(Date.now())
    if (pool)
      await pool.query(
        'INSERT INTO harvest_private.rooms(id,farm) VALUES ($1,$2)',
        [id, f],
      )
    else await fileSave(id, f)
    return f
  }
  if (pool)
    return (
      await pool.query('SELECT farm FROM harvest_private.rooms WHERE id=$1', [
        id,
      ])
    ).rows[0]?.farm
  return JSON.parse(await readFile(dir + '/' + id + '.json', 'utf8'))
}
export async function run(id: string, a: Action) {
  const client = await pool?.connect()
  try {
    if (client) await client.query('BEGIN')
    const farm: Farm = client
      ? (
          await client.query(
            'SELECT farm FROM harvest_private.rooms WHERE id=$1 FOR UPDATE',
            [id],
          )
        ).rows[0].farm
      : await fetchFarm(id, false)
    const error = apply(farm, a, Date.now())
    if (error) {
      await client?.query('ROLLBACK')
      return { error }
    }
    if (client) {
      await client.query(
        'UPDATE harvest_private.rooms SET farm=$2 WHERE id=$1',
        [id, farm],
      )
      await client.query('COMMIT')
    } else await fileSave(id, farm)
    return { farm, action: a }
  } catch (error) {
    await client?.query('ROLLBACK')
    throw error
  } finally {
    client?.release()
  }
}
