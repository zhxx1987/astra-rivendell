// Keep at most one request and one compressed Blob per recording. The player
// owns decoding, spatialization and its existing decoded-buffer eviction policy.
const base=new URL(document.querySelector('meta[name="rivendell-audio"]').content,document.baseURI)
const files={"ambient_autumnNight.ogg":"bb159bd4dea124744320723f0988c6df06e4eb42865dcb9991fcc4a0d2415318","ambient_downpour.ogg":"a6b908ef29744d921436bfcb3783228fd1f544357909c1c695300f0aef8f859f","ambient_fire.ogg":"ec43252106e95fc20eb90da9d0c9590b9837cbf6ecaa2e65c798f9d4ea991371","ambient_forest.ogg":"b2f2ebe485ae3e640dc4b84e3a677213f980c0ca78182e2956557639130fe584","ambient_forestStream.ogg":"52f0a5926d76e3f8cb98eafa2087b8b02bba42b3af084f2439c648945a02ca3e","ambient_freeze.ogg":"078fe9569ed47d7fe3ea0323459115cf105274005e0e8c48d0e0898fe1dbbae2","ambient_rain.ogg":"4f4aedfead26909a58bbce9bc5cb4c68239cc21fc6ad9d363a1b8c4984929bc0","ambient_springNight.ogg":"7724097248e9836c7d9f02ce06c2de4d91d38e0f17cc18f3d3eb2406f585fd8e","ambient_stream.ogg":"2f37b468b72b51c955a07a756c81e67217bc4579a10d037074373b8fa0bde884","ambient_streamFast.ogg":"116fbdbf5503248dee72645417abf3abed34990bd32eeeb43cc773693ad4d6af","ambient_summerNight.ogg":"4e296456cfcbfefd180ed38d29a941a002aa77d342ba53b76f0e6e0c5f9f9ede","ambient_waterfall.ogg":"d8e70b7a1a26b424fdf21cafad70a855439e9c34c44139e39546dfd94ef5b1c2","score-v2.mp3":"68ecf2344e009dbd706cad274a8252ab30440ccc9f41dc655752b686837f333b"}
const pending=new Map(),loaded=new Map(),failed=new Set()
const score='score-v2.mp3'
// During scene generation even a healthy transfer can take over 30 seconds.
// Time only the silent intervals and retry one interrupted request.
async function download(url,name,retry=false){
  const controller=new AbortController()
  let timer
  function watch(){
    clearTimeout(timer)
    timer=setTimeout(()=>controller.abort(),45000)
  }
  try{
    watch()
    const r=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
      cache:retry||failed.has(name)?'reload':'default',signal:controller.signal,priority:name===score?'high':'auto'})
    if(!r.ok||!r.body)throw Error('Audio HTTP '+r.status)
    const stream=r.body.pipeThrough(new TransformStream({
      transform(chunk,out){watch();out.enqueue(chunk)}
    }))
    return await new Response(stream).arrayBuffer()
  }catch(error){
    if(retry||(!controller.signal.aborted&&!(error instanceof TypeError)))throw error
    return download(url,name,true)
  }finally{clearTimeout(timer)}
}
function read(name){
  if(!Object.hasOwn(files,name))return Promise.reject(Error('Unregistered audio'))
  if(loaded.has(name))return Promise.resolve(loaded.get(name))
  if(pending.has(name))return pending.get(name)
  const url=new URL(name,base)
  url.searchParams.set('v',files[name].slice(0,12))
  const task=(async()=>{
    const data=await download(url,name)
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
    if(!data.byteLength||hash!==files[name])throw Error('Invalid audio '+name)
    const blob=new Blob([data],{type:name===score?'audio/mpeg':'audio/ogg'})
    failed.delete(name)
    loaded.set(name,blob)
    return blob
  })().catch(error=>{failed.add(name);throw error}).finally(()=>pending.delete(name))
  pending.set(name,task)
  return task
}
let started=false
function preload(){
  if(started)return
  started=true
  const queue=[score,...Object.keys(files).filter(n=>n!==score)]
  async function worker(){
    while(queue.length){
      const name=queue.shift()
      try{await read(name)}catch{console.warn('Audio unavailable',name)}
    }
  }
  for(let i=0;i<3;i++)void worker()
}
function status(){
  return {sounds:loaded.size-Number(loaded.has(score)),music:loaded.has(score),pending:pending.size}
}
async function openScore(duration){
  // Download and SHA-256 must complete before a media element exists.
  const blob=await read(score)
  const url=URL.createObjectURL(blob)
  const track=new Audio()
  try{
    await new Promise((resolve,reject)=>{
      const done=error=>{
        track.oncanplaythrough=track.onerror=null
        clearTimeout(timeout)
        if(error)reject(error)
        else resolve()
      }
      const timeout=setTimeout(()=>done(Error('Music decode timed out')),20000)
      track.oncanplaythrough=()=>done()
      track.onerror=()=>done(Error('Music could not be decoded'))
      track.preload='auto'
      track.src=url
      track.load()
    })
    if(!Number.isFinite(track.duration)||Math.abs(track.duration-duration)>.25 ||
       track.readyState<HTMLMediaElement.HAVE_ENOUGH_DATA)throw Error('Music timing mismatch')
    return {track,url}
  }catch(error){
    URL.revokeObjectURL(url)
    loaded.delete(score)
    failed.add(score)
    throw error
  }
}
async function requireScore(boot,duration){
  const slot=boot.el('#riv-start')
  for(;;){
    boot.stage({percent:96,name:'Checking the complete score',code:[]})
    try{return await openScore(duration)}
    catch(error){
      console.warn('Music required',error.message)
      boot.stage({percent:96,name:'Music unavailable. Check your connection.'})
      const button=document.createElement('button')
      button.className='retry-score'
      button.textContent='Retry music'
      slot.replaceChildren(button)
      await new Promise(resolve=>button.addEventListener('click',resolve,{once:true}))
      button.remove()
    }
  }
}
// Match the previous score's loudness (-24.6 LUFS) to preserve the ambience balance.
export const audio={preload,read,status,requireScore,scoreGain:0.372}
