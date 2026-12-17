// Build offline browser pages from the image files. Requires Node 20 or newer.
const fs = require('node:fs')
const path = require('node:path')
process.chdir(__dirname)
const read = file => fs.readFileSync(file, 'utf8')
const out = process.argv[2] || 'dist'
const write = (name, data) => fs.writeFileSync(path.join(out, name), data)
const dest = path.join(out, 'universe')
const catalog = JSON.parse(read('src/catalog.json'))
const three = read('src/three.min.js')
const sky = '8k_stars_milky_waysmall'
const explorer = {}
fs.mkdirSync(path.join(dest,'maps'), {recursive:true})
for (const file of fs.readdirSync('media/maps')) {
  if (!/^[a-zA-Z0-9_-]+\.(jpg|png)$/.test(file)) continue
  const key = file === 'bh.png' ? 'bh' : file.replace(/\.jpg$/,'')
  const mime = file.endsWith('.png') ? 'png' : 'jpeg'
  const uri = 'data:image/' + mime + ';base64,' + fs.readFileSync('media/maps/' + file).toString('base64')
  if (/^(2k_|8k_|orionsmall|andromedasmall)/.test(key)) explorer[key] = uri
  if (key !== sky) write('universe/maps/' + key + '.js','supply(' + JSON.stringify(key) + ',' + JSON.stringify(uri) + ')')
}
for (const [i, scene] of catalog.entries()) {
  for (const dir of ['Lock','checks']) {
    fs.mkdirSync(path.join(dest,dir),{recursive:true})
    fs.copyFileSync('media/'+dir+'/'+i+'.jpg',path.join(dest,dir,i+'.jpg'))
  }
  if (scene.style === 'photo') {
    if (!/^n\d+\.jpg$/.test(scene.file)) throw Error('Unexpected photo path')
    // file:// images cannot be uploaded directly to WebGL. Supply local JPEG data like the planet maps.
    const key = 'plate_' + scene.file
    const uri = 'data:image/jpeg;base64,' + fs.readFileSync('media/' + scene.file).toString('base64')
    write('universe/maps/' + key + '.js', 'supply(' + JSON.stringify(key) + ',' + JSON.stringify(uri) + ')')
  }
}
const inline = value => JSON.stringify(value).replace(/</g,'\\u003c')
const lib = '<script>'+three+'</script><script>'
const explorerJS = read('src/explorer.js').replace(/name=>'assets\/'.*?,loader=/,'name=>assets[name],loader=')
write('Explorer.html',read('src/explorer.tpl').split('<script src')[0]+lib+'const assets='+inline(explorer)+';\n'+explorerJS+'</script></html>')
fs.mkdirSync(path.join(out, 'flight'), {recursive:true})
write('flight/loader.js', read('src/loader.js'))
write('flight/credits.txt', read('credits/Spacecraft.txt'))
for (const file of fs.readdirSync('media/spacecraft')) {
  if (!/^\d+\.glb$/.test(file)) continue
  const id = Number(path.basename(file, '.glb'))
  const model = fs.readFileSync('media/spacecraft/' + file).toString('base64')
  write('flight/' + id + '.js', 'missionAsset(' + id + ',"' + model + '")')
}
write('Universe.html',read('src/desktop.tpl')+'<script>'+three+'</script><script src="flight/loader.js"></script><script>'+'const assets='+inline({[sky]:explorer[sky]})+';\nconst catalog='+inline(catalog)+';\n'+read('src/engine.js')+'</script>')
write('universe/Guide.html',read('src/Guide.html'))
write('universe/Sources.txt',read('credits/Sources.txt'))
fs.copyFileSync('src/Orbit.ico',path.join(out,'Orbit.ico'))
fs.cpSync('credits',path.join(out,'credits'),{recursive:true})
for (const file of ['README.md','LICENSE.md','docs/gallery.jpg']) {
  if (!fs.existsSync(file)) continue
  fs.mkdirSync(path.dirname(path.join(out,file)),{recursive:true})
  fs.copyFileSync(file,path.join(out,file))
}
console.log('Built '+catalog.length+' destinations in '+out)

