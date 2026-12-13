import { readFile, writeFile } from 'node:fs/promises'
const rules = ['farm', 'livestock', 'ranch', 'industry', 'crops', 'silo', 'production', 'economy']
for (const rule of rules) {
  const text = await readFile(`src/systems/${rule}.ts`, 'utf8')
  await writeFile(`supabase/functions/_shared/${rule}.ts`, text.replace(/from '(\.\/[^']+)'/g, "from '$1.ts'"))
}