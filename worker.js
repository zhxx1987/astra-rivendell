// Fixed Rivendell program only. One short-lived heap, no authoring service.
'use strict'
const send=(type,values={},transfer=[])=>postMessage({type,...values},transfer)
let token=0,geometryCount=0
const milestones=[
 ['high=',7,'Raising the West Hall'],
 ['wear=',8,'Tracing wear on stone and cedar'],
 ['doors.',11,'Carving the arcades'],
 ['upland.',12,'Shaping the high ground'],
 ['district.',13,'Building bridges and homes'],
 ['heights.',14,'Sculpting the valley'],
 ['talus.',15,'Placing the rock faces'],
 ['reaches.',16,'Charting the river'],
 ['table.bind',17,'Mixing stone, glass and timber',276,21],
 ['quarry_atlas.bind',21,'Weathering the masonry',333,25],
 ['riparian.add',25,'Planting the riverbanks',414,26],
 ['woodland.add',26,'Growing the forest',612,34],
 ['sprigguard.',35,'Shaping spruce crowns'],
 ['alps.',36,'Raising the far peaks'],
 ['bracken.',37,'Growing the fern beds',732,43],
 ['ivy.',43,'Weaving ivy',768,44],
 ['understorey.add',44,'Planting the forest floor',954,50],
 ['meadow.add',50,'Building the meadow',1008,52],
 ['arbour.add',52,'Training the vines',1086,55],
 ['cushion.add',55,'Filling the woodland beds',1125,57],
 ['parterre.add',57,'Laying out the gardens',1155,62],
 ['sod.add',62,'Covering the banks'],
 ['rush.add',63,'Placing the reeds'],
 ['rhizome.add',65,'Rooting the water garden',1218,72],
 ['foothold.',72,'Anchoring the roots'],
 ['rootsoil.',74,'Settling the soil'],
 ['rootshade.',75,'Painting the ground shadows'],
 ['ring_asset.',76,'Polishing gold'],
 ['geometry',77,'Assembling mesh buffers'],
 ['placements',84,'Placing the final instances']
]
let pass,first,last=0
function progress(p,label,code){
  const percent=Math.max(last,Math.floor(p))
  if(percent!==last||code)send('progress',{percent,label,code})
  last=percent
}
function step(line){
  const next=milestones.find(([prefix])=>line.startsWith(prefix))
  if(!next)return
  pass=next
  first=token
  const code=line==='geometry'||line==='placements'?[]:[line]
  progress(pass[1],pass[2],code)
}
function tile(a){
  const v=a.getBuffer('u8')
  try{
    const [height,width,channels]=v.shape
    const src=v.data
    if(![3,4].includes(channels)||src.length!==width*height*channels)throw Error('Invalid texture plane')
    const data=new Uint8Array(width*height*4)
    if(channels===4)data.set(src)
    else for(let i=0,p=0;i<src.length;i+=3,p+=4){
      data[p]=src[i];data[p+1]=src[i+1];data[p+2]=src[i+2];data[p+3]=255
    }
    send('tile',{id:++token,width,height,data},[data.buffer])
    if(pass?.[3]>first)progress(pass[1]+(pass[4]-pass[1])*Math.min(1,(token-first)/(pass[3]-first)),pass[2])
    return token
  }finally{v.release()}
}
function mesh(id,...arrays){
  buffers(arrays,(...items)=>{
    const [position,normal,uv,index]=items.map(a=>a.slice())
    send('mesh',{id,geometry:{position,normal,uv,index}},[position.buffer,normal.buffer,uv.buffer,index.buffer])
    geometryCount++
  })
}
function count(i,n){progress(77+7*i/n,pass[2])}
function stats(body){send('traces',{charts:JSON.parse(body)})}
function bind(body){send('bind',{names:JSON.parse(body)})}
function batch(body){send('batch',{rows:JSON.parse(body)})}
function complete(body){send('done',{...JSON.parse(body),geometryCount,token})}

// Pin the browser runtime to the exact bytes verified during packaging.
async function runtime(){
  const indexURL='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
  const hashes={"python_stdlib.zip":"sha256-FmEVNHJuXYrCvY+SZBCy3LjW9JqiSRNGNTO0V6IRXBY=","pyodide.js":"sha256-tMsjpTq6GcIhZZuftAovGCgdaFaR3AZkf7Cv0Ggbr5g=","pyodide.asm.js":"sha256-a0yQ3ltxcoc/BPIYhNDp0idOMF/jIRZVj+Pk++NhjVE=","pyodide.asm.wasm":"sha256-pQ3RhD+AWgt8RbYQN+4Neybf6F7+DhjvlaNK0k5AH18=","pyodide-lock.json":"sha256-nEW5FgAadQ9BAvwodJTz6rIVkJx1NcYmog24D9YzPiw=","numpy-2.0.2-cp312-cp312-pyodide_2024_0_wasm32.whl":"sha256-67YSQdliuYshWX185DtnZoptW6s6zsT76VhlcyDXzQg="}
  const request=self.fetch.bind(self)
  self.fetch=(resource,options)=>{
    const url=new URL(resource instanceof Request?resource.url:resource,location.href).href
    if(!url.startsWith(indexURL))return request(resource,options)
    const integrity=hashes[url.slice(indexURL.length)]
    if(!integrity)throw Error('Unexpected Python runtime resource')
    return request(resource,{...options,credentials:'omit',integrity})
  }
  // importScripts has no integrity option. Import the verified response bodies.
  const scripts=await Promise.all(['pyodide.js','pyodide.asm.js'].map(async name=>{
    const res=await fetch(indexURL+name)
    if(!res.ok)throw Error('Failed to load '+name)
    return new Blob([await res.arrayBuffer()],{type:'text/javascript'})
  }))
  for(const script of scripts){
    const src=URL.createObjectURL(script)
    try{importScripts(src)}finally{URL.revokeObjectURL(src)}
  }
  const py=await loadPyodide({indexURL})
  progress(4,'Starting the material nodes')
  await py.loadPackage('numpy')
  return py
}
async function unpack(){
  progress(2,'Opening the scene program')
  importScripts('./nodes.js')
  const archive=fetch('./recipe.zip',{credentials:'omit'}).then(async response=>{
    if(!response.ok)throw Error('Scene download failed')
    const bytes=new Uint8Array(await response.arrayBuffer())
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    const hex=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')
    if(hex!=='4f489c4b42145d549a7bfa6c30b54fb7d82b6cd61d29e43c54185790051eb1e1')throw Error('Scene program integrity check failed')
    return bytes
  })
  const [py,data]=await Promise.all([runtime(),archive])
  progress(6,'Reading the building plans')
  py.unpackArchive(data,'zip')
  py.runPython('exec(compile(open("run.py").read(),"run.py","exec"))')
}
unpack().catch(err=>send('error',{message:String(err).slice(-2000)}))
