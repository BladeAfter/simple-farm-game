import fs from 'node:fs'
const read = (f) => fs.readFileSync('dist/' + f, 'utf8')
let js = ''
const html = read('index.html')
  .replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/, (_, src) => {
    js = read(src)
    return ''
  })
  .replace(
    /<link[^>]+href="([^"]+\.css)"[^>]*>/,
    (_, href) => '<style>' + read(href) + '</style>',
  )
  .replace(
    '</body>',
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  )
if (!js) throw Error('Bundle ausente')
fs.writeFileSync('Harvest-Kingdom-0.3.html', html)
fs.writeFileSync(
  'dist/sw.js',
  read('sw.js')
    .replace(
      '__FILES__',
      JSON.stringify([
        './',
        './index.html',
        ...fs.readdirSync('dist/assets').map((f) => './assets/' + f),
      ]),
    )
    .replace('__BUILD__', String(Date.now())),
)
