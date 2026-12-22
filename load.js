import {audio} from './audio.js?v=7665528bb2d0'
const settings={"instance_contract":"atlantis-template-instances/1","stats":{"parts":71099,"prototypes":1672,"materials":28,"textureBindings":1229},"camera":{"far":2300,"fov":42,"height":900,"near":0.1,"position":[15,47,104],"target":[0,24,-10],"width":1600},"post":{"bloom":0.493,"bloomThreshold":1.9,"fog":true,"fogAmbientIntensity":1.21,"fogAnisotropy":0.37,"fogBaseHeight":31,"fogColor":[0.31,0.359,0.435],"fogDensity":0.00254,"fogHeightFalloff":0.003,"fogMaxOpacity":0.76,"fogShadows":true,"fogStart":14,"fogSteps":32,"fogSunIntensity":1.77,"glow":0.19,"lightShafts":0.26,"ssaoBias":0.009,"ssaoIntensity":1.03,"ssaoRadius":0.66,"vignette":0.07}}
function generate(boot){
  const p={parts:Object.create(null),prototypes:Object.create(null),textures:Object.create(null),
    reset:true,screenshot:false,camera:settings.camera,instance_contract:settings.instance_contract}
  const tiles=new Map()
  let names,items=0
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./worker.js',import.meta.url))
    const fail=err=>{worker.terminate();reject(err)}
    worker.onerror=e=>fail(Error(e.message||'Scene generator failed'))
    worker.onmessageerror=()=>fail(Error('Incomplete message from generator'))
    worker.onmessage=({data:m})=>{
      try{
        switch(m.type){
          case 'progress': boot.stage({percent:m.percent,name:m.label,code:m.code});break
          case 'tile': tiles.set(m.id,{width:m.width,height:m.height,data:m.data});break
          case 'mesh': p.prototypes[m.id]=m.geometry;break
          case 'traces': boot.charts=m.charts;break
          case 'bind': names=m.names;break
          case 'batch':
            for(const [id,row] of Object.entries(m.rows)){
              const prototype=names[row.template]
              if(!p.prototypes[prototype]||p.parts[id])throw Error('Invalid instance '+id)
              p.parts[id]={...row,instance_id:id,prototype}
              items++
            }
            boot.stage({percent:84+Math.floor(2*items/settings.stats.parts),name:'Placing the final instances'})
            break
          case 'done':{
            worker.terminate()
            p.materials=m.materials
            for(const [key,id] of Object.entries(m.textures)){
              const pixels=tiles.get(id)
              if(!pixels)throw Error('Missing material plane '+key)
              p.textures[key]={pixels,sha256:'procedural/'+id}
            }
            const summary=boot.built={parts:items,prototypes:Object.keys(p.prototypes).length,
              textureBindings:Object.keys(p.textures).length,materials:Object.keys(p.materials).length}
            if(Object.entries(settings.stats).some(([k,v])=>summary[k]!==v)||tiles.size!==m.token||
              summary.prototypes!==m.geometryCount)throw Error('Incomplete valley '+JSON.stringify(summary))
            resolve(p)
            break
          }
          case 'error': throw Error(m.message)
          default: throw Error('Invalid generator message')
        }
      }catch(error){fail(error)}
    }
  })
}

function sourceLink(container){
  const link=document.createElement('a')
  link.href='./source.zip'
  link.download='Rivendell-source.zip'
  link.className='source-link'
  link.textContent='Download scene code ↓'
  container.append(link)
}

let guidance='Open the full page in a desktop browser with WebGPU enabled.'
async function start(){
  const boot=window.rivLoad
  if(!boot)throw Error('Loading screen unavailable')
  sourceLink(boot.cover)
  const caption=boot.el('.foot .caps')
  caption.textContent='Decoding · Atlantis'
  boot.el('.track').setAttribute('aria-label','Scene decoding progress')
  boot.stage({percent:1,name:'Starting WebGPU'})
  if(!isSecureContext||location.protocol==='file:'){
    guidance='Open this page over HTTPS or on a local web server to start WebGPU.'
    throw Error('Secure web context required')
  }
  if(!navigator.gpu||!window.Worker||!window.WebAssembly)throw Error('WebGPU or WebAssembly unavailable')
  guidance='Check your connection and make sure hardware acceleration is enabled in your browser.'
  window.rivAudio=audio
  audio.preload()
  const {createViewer,light,mount}=await import('./assets/player.js?v=f4cba09ea5a6')
  const renderer=await createViewer()
  guidance='The valley could not be generated. Check your connection, close other tabs to free memory and try again.'
  const scene=await generate(boot)
  caption.textContent='Decoding · WebGPU'
  boot.stage({percent:86,name:'Preparing the material atlas',code:[]})
  let lastPercent=86
  boot.texture=(completed,total)=>{
    const percent=86+Math.round(6*completed/total)
    if(percent<=lastPercent)return
    lastPercent=percent
    boot.stage({percent,name:percent<92?'Preparing the material atlas':'Building GPU buffers'})
  }
  try{await renderer.apply(scene)}finally{delete boot.texture}
  scene.textures=scene.prototypes=scene.parts=null
  boot.stage({percent:94,name:'Setting the daylight',code:[]})
  await light(renderer,settings.post)
  boot.stage({percent:96,name:'Loading the score and spatial audio'})
  guidance='The scene could not finish loading. Check your connection and try again.'
  await mount()
  caption.textContent='Ready to play'
}

function failure(error){
  console.error(error)
  const boot=window.rivLoad
  boot?.stop()
  boot?.cover.classList.add('failed')
  const message=boot?.el('#riv-start')||document.getElementById('render')
  if(!boot){message.className='load-error';sourceLink(document.body)}
  else boot.el('.foot .caps').textContent='Loading stopped'
  message.setAttribute('role','alert')
  const retry=document.createElement('a')
  retry.href=location.href
  retry.className='retry'
  retry.textContent='Try again'
  message.replaceChildren(guidance,document.createElement('br'),retry)
}
window.addEventListener('DOMContentLoaded',()=>start().catch(failure),{once:true})
