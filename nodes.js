// Atlantis N02. Fixed integer lattice, with the same hash and octave seeds as the host.
'use strict'
function buffers(args,callback){
  const views=[]
  try{
    for(const a of args)views.push(a.getBuffer())
    return callback(...views.map(v=>v.data))
  }finally{for(const v of views)v.release()}
}
const F=Math.fround
function mixCell(v,c,m){
  const h=(Math.imul(v ^ Math.imul(c,m),1664525)+1013904223)&2147483647
  return h ^ (h>>>13)
}
function component(x,y,z,d,seed){
  const q=mixCell(mixCell(seed,x,73856093),y,19349663)
  return F(F(d===2?q:mixCell(q,z,83492791))/1073741824-1)
}
function fade(t){return F(F(F(t*t)*t)*F(F(t*F(F(t*6)-15))+10))}
function wrapCell(x,p){return p?((x%p)+p)%p:x}
function perlin(points,output,d,seed,period,octaves,gain){
  buffers([points,output],(p,out)=>{
    let amplitude=1,weight=0
    out.fill(0)
    for(let octave=0;octave<octaves;octave++){
      const f=2**octave, tile=period*f, salt=seed+71*octave
      for(let i=0,j=0;j<out.length;i+=d,j++){
        const a=p[i]*f,b=p[i+1]*f,c=d===3?p[i+2]*f:0
        const x=Math.floor(a),y=Math.floor(b),z=Math.floor(c)
        const u=F(a-x),v=F(b-y),w=F(c-z),sx=fade(u),sy=fade(v),sz=fade(w)
        let total=0
        for(let dx=0;dx<2;dx++)for(let dy=0;dy<2;dy++)for(let dz=0;dz<d-1;dz++){
          const ix=wrapCell(x+dx,tile),iy=wrapCell(y+dy,tile),iz=wrapCell(z+dz,tile)
          const gx=component(ix,iy,iz,d,salt),gy=component(ix,iy,iz,d,salt+109)
          const gz=d===3?component(ix,iy,iz,d,salt+218):0
          const len=Math.max(F(Math.sqrt(F(F(F(gx*gx)+F(gy*gy))+F(gz*gz)))),1e-8)
          const dot=F(F(F(F(gx/len)*F(u-dx))+F(F(gy/len)*F(v-dy)))+F(F(gz/len)*F(w-dz)))
          const blend=F(F(F(dx?sx:1-sx)*F(dy?sy:1-sy))*F(dz?sz:1-sz))
          total=F(total+F(dot*blend))
        }
        out[j]+=F(F(amplitude)*F(total*F(1.7)))
      }
      weight+=amplitude
      amplitude*=gain
    }
    for(let i=0;i<out.length;i++)out[i]/=F(weight)
  })
}
// Atlantis S06. Flow follows the projected gravity vector on the welded surface graph.
function downhill(length,spread,...args){
  buffers(args,(ptr,idx,dist,p,n,order,value,g)=>{
    const path=new Float32Array(value.length)
    for(let k=0;k<order.length;k++){
      const i=order[k],u=i*3
      if(value[i]<=1e-8)continue
      const proj=g[0]*n[u]+g[1]*n[u+1]+g[2]*n[u+2]
      const a=g[0]-n[u]*proj,b=g[1]-n[u+1]*proj,c=g[2]-n[u+2]*proj
      const norm=Math.sqrt(a*a+b*b+c*c)
      if(norm<1e-7)continue
      let best=0
      for(let pass=0;pass<2;pass++){
        if(pass&&!best)break
        for(let e=ptr[i];e<ptr[i+1];e++){
          const j=idx[e],t=j*3,dx=p[t]-p[u],dy=p[t+1]-p[u+1],dz=p[t+2]-p[u+2]
          if(dx*g[0]+dy*g[1]+dz*g[2]<=1e-9)continue
          const dot=(dx*a+dy*b+dz*c)/dist[e]
          if(!pass){best=Math.max(best,dot);continue}
          const traveled=F(path[i]+dist[e])
          if(traveled>length||dot<=0)continue
          const next=value[i]*Math.exp(-dist[e]/length)*(dot/best)**spread
          if(next>value[j]){value[j]=next;path[j]=traveled}
        }
      }
    }
  })
}
Object.assign(globalThis,{perlin,downhill,buffers})
