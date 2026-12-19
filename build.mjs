import { build } from 'esbuild'
import fs from 'node:fs'
import http from 'node:http'
const read = (p) => fs.readFileSync(p, 'utf8')
async function bundle() {
  const {
    outputFiles: [file],
  } = await build({
    entryPoints: ['main.jsx'],
    loader: { '.webp': 'dataurl', '.svg': 'dataurl' },
    minify: true,
    bundle: true,
    write: false,
    legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const style = read('style.css').replace(
    /url\((@[^)]+)\)/g,
    (_, p) =>
      'url(data:font/woff2;base64,' + fs.readFileSync('node_modules/' + p).toString('base64') + ')',
  )
  const licenses = [
    '@fontsource-variable/geist/LICENSE',
    'suncalc/LICENSE',
    'three/LICENSE',
    'react/LICENSE',
    'react-dom/LICENSE',
  ]
    .map((p) => read('node_modules/' + p))
    .concat(read('REACT-BITS-LICENSE.md'))
    .join('\n')
  const page = read('template.html')
    .replaceAll('{{logo}}', () => read('wordmark.svg'))
    .replace('<link href="style.css" rel="stylesheet">', () => '<style>' + style + '</style>')
    .replace(
      '<script type="module" src="main.jsx"></script>',
      () =>
        '<script>' +
        file.text.replace(/<\/script/gi, '<\\/script') +
        '</script>\n<!--\n' +
        licenses +
        '\n-->',
    )
  fs.mkdirSync('dist', { recursive: true })
  fs.writeFileSync('dist/index.html', page)
  if (!process.argv.includes('--dev')) fs.writeFileSync('index.html', page)
}
await bundle()
if (process.argv.includes('--dev')) {
  http
    .createServer(async (req, res) => {
      if (req.url != '/') {
        res.writeHead(404)
        res.end()
        return
      }
      try {
        await bundle()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(read('dist/index.html'))
      } catch (e) {
        res.writeHead(500)
        res.end(e.message)
      }
    })
    .listen(7811, '127.0.0.1')
}
