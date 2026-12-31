// Vector replay of Fox Lab's actual projected contours, including masks and decals.
// Record path coordinates after the Canvas transform at command time.
function recordView(g,id,draw){
  let path='',svg='',clips=[],stack=[],serial=0
  const num=n=>Number(n.toFixed(3))
  const xy=(x,y)=>{
    const {a,b,c,d,e,f}=g.getTransform()
    return num(a*x+c*y+e)+' '+num(b*x+d*y+f)
  }
  function ellipse(x,y,rx,ry,angle,start,end,reverse=false){
    const tau=2*Math.PI
    let span=end-start
    if(!reverse&&span>=tau)span=tau
    else if(reverse&&span<=-tau)span=-tau
    else span=(span%tau+(reverse?-tau:tau))%tau
    const n=Math.max(1,Math.ceil(Math.abs(span)/(Math.PI/2)))
    const step=span/n,h=4/3*Math.tan(step/4)
    function pt(a,k){
      const u=rx*(Math.cos(a)-k*Math.sin(a)),v=ry*(Math.sin(a)+k*Math.cos(a))
      return xy(x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle))
    }
    path+=(path?'L':'M')+pt(start,0)
    for(let i=0;i<n;i++){
      const a=start+i*step,b=a+step
      path+='C'+pt(a,h)+' '+pt(b,-h)+' '+pt(b,0)
    }
  }
  function paint(stroke){
    const color=stroke?g.strokeStyle:g.fillStyle
    if(!path||!g.globalAlpha)return
    if(!/^(#[\da-f]+|rgba?\([\d., %]+\))$/i.test(color))throw Error('Unsupported vector paint')
    const m=g.getTransform()
    const style=stroke?'fill="none" stroke="'+color+'" stroke-width="'+num(g.lineWidth*Math.hypot(m.a,m.b))+'" stroke-linejoin="'+g.lineJoin+'" stroke-linecap="'+g.lineCap+'"':'fill="'+color+'"'
    for(const clip of clips)svg+='<g clip-path="url(#'+clip+')">'
    svg+='<path d="'+path+'" '+style+' opacity="'+num(g.globalAlpha)+'"/>'+'</g>'.repeat(clips.length)
  }
  const ops={
    save(){stack.push(clips.slice())},restore(){clips=stack.pop()||[]},
    beginPath(){path=''},closePath(){path+='Z'},
    moveTo(x,y){path+='M'+xy(x,y)},lineTo(x,y){path+=(path?'L':'M')+xy(x,y)},
    quadraticCurveTo(a,b,x,y){path+='Q'+xy(a,b)+' '+xy(x,y)},
    bezierCurveTo(a,b,c,d,x,y){path+='C'+xy(a,b)+' '+xy(c,d)+' '+xy(x,y)},
    arc(x,y,r,a,b,ccw){ellipse(x,y,r,r,0,a,b,ccw)},ellipse,
    clip(){const key='v'+id+'c'+serial++;svg+='<clipPath id="'+key+'"><path d="'+path+'"/></clipPath>';clips.push(key)},
    fill(){paint(false)},stroke(){paint(true)}
  }
  const ctx=new Proxy(g,{
    get(o,k){
      if(typeof o[k]!=='function')return o[k]
      return (...args)=>{if(Object.hasOwn(ops,k))ops[k](...args);return o[k](...args)}
    },
    set(o,k,v){o[k]=v;return true}
  })
  draw(ctx)
  return '<g id="view-'+id+'">'+svg+'</g>'
}

function calibratedHooks(hooks,guide){
  if(!guide)return hooks
  for(const k of ['front','side','back']){
    if(!Array.isArray(guide[k])||guide[k].length!==2||
      !guide[k].every(x=>Number.isFinite(x)&&x>=.75&&x<=1.25))throw Error('Invalid guide '+k)
  }
  return {...hooks,shape(s){
    const [width,height]=guide.front,[depth,sideHeight]=guide.side,[hips,hipHeight]=guide.back
    s.dim.skull=s.dim.skull.map((r,i)=>r*[width,(height+sideHeight)/2,depth][i])
    s.body.pelvis[0]*=hips;s.body.pelvis[1]*=hipHeight
    s.body.mid[0]*=(1+hips)/2;s.body.mid[1]*=(1+hipHeight)/2
    hooks.shape?.(s)
  }}
}

function mountMotion(poses){
  // Supply the original species overrides with native base poses. Let the
  // original clip handle alternate phases requested inside an override.
  let index=0
  const actions=CatClips.own.studio
  for(const name of Object.keys(actions)){
    const original=actions[name]
    actions[name]=(t,h,base)=>original(t,h,(u,yaw)=>{
      if(t!==u||h!==yaw)return base(u,yaw)
      const p=CatPose.rest(),values=poses[index]
      let n=0
      for(const group of Object.values(p))for(const k of Object.keys(group))group[k]=values[n++]
      if(n!==70)throw Error('Incompatible studio pose layout')
      return p
    })
  }
  return i=>{index=i}
}
