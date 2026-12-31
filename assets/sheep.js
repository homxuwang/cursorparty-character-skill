// Cloud, a lamb. All geometry follows the solved spine and skull in local space.
;(()=>{
  const tau=2*Math.PI,{sin,cos}=Math
  const coat={label:'Cloud',fur:'#FFE8BF',rim:'#B58969',point:'#67464B',nose:'#30212F',
    pink:'#FFAC98',eye:'#FFF9DF',light:'#FFF3D8',pupil:'#281B28',lid:'#FFEEDC',
    spin:[[255,249,223],[102,67,71]],mouth:'#A34B54'}
  function fleece(sk,p,a){
    const balls=[]
    const up=a.back(sk),side=a.dir(sk,a.V(1,0,0))
    for(const t of [-.12,.46,1.07]){
      for(let i=0;i<6;i++){
        const angle=(i+(t>.5?.18:0))*tau/6
        const radius=14.4+(t>0&&t<1?1:0)
        const center=a.add(a.add(a.spine(sk,t),up,cos(angle)*radius),side,sin(angle)*radius)
        balls.push([{p:center,r:9+.65*cos(i*3+t*7)}])
      }
    }
    return balls
  }
  const curls=[[-15,13,2,9],[15,13,2,9],[-11,17,10,8],[11,17,10,8],
    [0,18,1,11],[0,17,15,8],[-9,12,-10,10],[9,12,-10,10],[0,1,-15,11]]
  function ears(s,e){
    return [1,.68,.35,0].map((t,i)=>({
      x:s*(15+18*t),y:10-10*t*t-6*t*e.pitch,z:1+4*t+3*e.splay,
      hw:[3.8,7,6,5][i],hh:[3.3,5.6,4.5,4][i],th:3.6,a:0,b:-s*.48
    }))
  }
  function disc(g,q,r,color){
    g.fillStyle=color;g.beginPath();g.arc(q.x,q.y,r,0,tau);g.fill()
  }
  function paint(g,sk,p,a,{coat:c}){
    const visible=(q,r)=>a.depthAt(q.x,q.y,0)<q.depth+r+1.8
    for(const leg of [sk.legFL,sk.legFR,sk.legBL,sk.legBR]){
      for(let i=0;i<5;i++){
        const foot=a.project(a.lerpV(leg.foot,leg.knee,i*.113))
        if(visible(foot,5))disc(g,foot,5.6,c.point)
      }
    }
    for(const cluster of fleece(sk,p,a)){
      const {p:center,r}=cluster[0],u=a.project(center)
      if(visible(u,r-.8))disc(g,u,r+.45,c.light)
    }
    // Project a cap of the skull instead of painting a face on its back.
    const points=[]
    for(let i=0;i<=12;i++)for(let j=0;j<36;j++){
      const a0=i*.113,angle=j*tau/36
      const q=a.project(a.hp(sk,21*sin(a0)*cos(angle),20*sin(a0)*sin(angle),20*cos(a0)))
      if(a.depthAt(q.x,q.y,0)<q.depth+.6)points.push(q)
    }
    points.sort((u,v)=>u.x-v.x||u.y-v.y)
    const border=list=>{
      const out=[]
      for(const q of list){
        while(out.length>1){
          const u=out.at(-2),v=out.at(-1)
          if((v.x-u.x)*(q.y-u.y)>(q.x-u.x)*(v.y-u.y))break
          out.pop()
        }
        out.push(q)
      }
      return out
    }
    if(points.length>=3){
      g.fillStyle=c.point;g.beginPath()
      for(const q of [...border(points),...border(points.reverse())])g.lineTo(q.x,q.y)
      g.closePath();g.fill()
    }
    const parts=[]
    for(const s of [-1,1]){
      const e=s>0?p.earL:p.earR
      for(let i=0;i<=10;i++){
        const t=i/10,pos=a.project(a.hp(sk,s*(15+18*t),10-10*t*t-6*t*e.pitch,1+4*t+3*e.splay))
        if(visible(pos,4))parts.push({pos,r:3.45+2.23*sin(Math.PI*t),color:c.point})
      }
      const tip=a.project(a.hp(sk,s*28,5-4*e.pitch,8))
      if(visible(tip,2))parts.push({pos:tip,r:2.6,color:c.pink})
    }
    for(const [x,y,z,r] of curls){
      const pos=a.project(a.hp(sk,x,y,z))
      if(visible(pos,r*.91))parts.push({pos,r:r*.94,color:z>1?c.light:c.fur})
    }
    for(const b of parts.sort((u,v)=>u.pos.depth-v.pos.depth))disc(g,b.pos,b.r,b.color)
  }
  function face(g,sk,p,a,{coat:c}){
    for(const s of [-1,1]){
      if(p.eyes.open>.68 && p.eyes.happy<.3 && !p.eyes.dizzy){
        const glint=a.decal(sk,s*.48+p.eyes.lookX*.09,.09+p.eyes.lookY*.09)(-1.35,1.4)
        if(glint.ok)disc(g,{x:glint.u,y:glint.v},1.18,'#FFFFFF')
      }
      const cheek=a.decal(sk,s*.84,-.18)(0,0)
      if(cheek.ok)disc(g,{x:cheek.u,y:cheek.v},1.95,c.pink)
    }
    const d=a.decal(sk,0,-.25)
    const dot=d(0,0)
    if(!dot.ok)return
    g.fillStyle=c.pink;g.beginPath()
    for(const [x,y] of [[-3,1],[3,1],[0,-2.4]]){
      const q=d(x,y);g.lineTo(q.u,q.v)
    }
    g.closePath();g.fill()
    g.strokeStyle=c.light;g.lineCap='round'
    for(const s of [-1,1]){
      const points=[]
      for(let i=0;i<=10;i++)points.push(d(s*i*.47,-2.3-1.8*sin(i*.31)-p.mouth.open*2))
      a.strokeDecal(g,points,false,1.15,.5)
    }
  }
  CatRig.addAnimal('sheep',{
    label:'Cloud',word:'BAA',mouth:false,head:.91,headPull:.96,earLoose:true,
    dim:{skull:[21,20,20],eyeAz:.48,eyeEl:.09,eyeR:5.4,tailN:4,tailLen:18,tailR0:5,tailR1:7},
    body:{pelvis:[17,18],mid:[17,18],chest:[16,17],neck:[12,13],front:[6,5],back:[[8,10],[6,7]],paw:4.4,foot:[4.4,5.6,4.7]},
    pose(p){
      return {...p,head:{...p.head,z:p.head.z+4,y:p.head.y-1.5}}
    },
    ears,lumps:fleece,paint,face,
    skull:()=>curls.map(([x,y,z,r])=>[{x,y,z,r:[r,r,r]}]),coats:{sheep:coat}
  })
  PetStudio.bases.sheep='云朵'
  const actions=CatClips.own.sheep={}
  for(const name of CatClips.names)actions[name]=(t,h,base)=>{
    const p=base(t,h),u=t*tau,moving=name==='walk'||name==='run'
    const hop=moving?(name==='run'?2.7:1.2)*(1-cos(2*u)):0
    p.tail.lift*=.6;p.tail.curlUp*=.25;p.tail.side+=.24*sin(2*u)
    p.head.y+=hop;p.chest.y+=hop*.55
    p.earL.pitch+=.26*sin(2*u-.8)*(moving?1:.2)
    p.earR.pitch+=.26*sin(2*u-1.5)*(moving?1:.2)
    if(name==='idle')p.head.roll+=.095*sin(u)
    if(['lieDown','sleep','wake'].includes(name)){
      const rest=name==='sleep'?1:name==='lieDown'?t:1-t
      p.head.yaw-=1.48*rest
      p.head.pitch-=.18*rest
      p.head.z+=4*rest
      p.chest.y+=.65*sin(u)*rest
    }
    return p
  }
})()

function drawToken(g){
  g.translate(48,48)
  for(const outline of [true,false]){
    g.lineCap='round';g.lineWidth=outline?16:7;g.strokeStyle=outline?'white':'#287F57'
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(0,20,17,33);g.stroke()
    for(const i of [-1,0,1]){
      g.save();g.rotate(i*1.85)
      g.beginPath();g.moveTo(0,3);g.bezierCurveTo(-37,-18,-12,-42,0,-29)
      g.bezierCurveTo(12,-42,37,-18,0,3)
      g.closePath();g.lineWidth=outline?13:4;g.stroke()
      g.fillStyle=outline?'white':'#7BDB88';g.fill();g.restore()
    }
  }
  g.fillStyle='#FFD36A';g.beginPath();g.arc(0,0,6,0,Math.PI*2);g.fill()
}
