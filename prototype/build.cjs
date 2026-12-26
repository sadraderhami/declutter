const fs = require('node:fs')
const {createHash} = require('node:crypto')
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8').replace(/\r\n/g, '\n')
const desktop=process.argv[2]==='--desktop'
const script = (desktop?read('desktop.js'):'const desktop=false')+'\n' + ['model.js','cleanup.js','review.js','storage.js'].map(read).join('\n') + '\n' + (desktop?'':read('design.js')+'\n') + read('ui.js') + '\n'
const hash = createHash('sha256').update(script).digest('base64')
const html = `<!doctype html>
<!-- Generated with node prototype/build.cjs -->
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'">
<title>Declutter · Prototype</title>
<style>${read('style.css')}${desktop?'':'\n'+read('design.css')}</style>
<body><div id="app"><main><h1>Declutter</h1>
<p>The interactive prototype needs JavaScript. Open this file directly in Safari or Chrome instead of a file preview.</p>
</main></div><script>${script}</script></body></html>
`
fs.writeFileSync(desktop ? process.argv[3] : __dirname + '/index.html', desktop?html.replace('Declutter · Prototype','Declutter'):html)
