// Editable offline design. Coordinates are relative to the ground, +x right, +y down.
function drawPet(g,{name,t,phase:u,back},spec){
  const c=spec.colors, {sin,cos,PI}=Math
  const bump=sin(PI*t)**2, smooth=x=>x*x*(3-2*x)
  const run=name==='run', moving=run||name==='walk', pair=name==='pawBoth'
  const reach=name==='stretch'?bump:0
  const sleepy=name==='sleep'?1:name==='lieDown'?smooth(t):name==='wake'?1-smooth(t):0
  const sit=name==='sit'?.85+.05*cos(u):sleepy
  const spin=name==='purr360'||name==='spinFall'
  const yaw=(back?-.64:.64)+(spin?u*(name==='spinFall'?2:1):0)
  const side=sin(yaw), front=back?-1:cos(yaw)
  const leap=name==='jump'?Math.max(0,sin((t-.15)*PI/.7)):0
  const tuck=name==='jump'?sin(2*u)**2*.14:0
  const squash=1-.23*sit-.12*reach-tuck
  const bob=moving?Math.abs(sin(u))*(run?9:4):2*cos(u)
  const bodyY=-52*squash-bob-38*leap+sit*8
  const ink=c.rim
  function blob(x,y,w,h,color,angle=0,line=3){
    g.beginPath();g.ellipse(x,y,w,h,angle,0,2*PI)
    g.fillStyle=color;g.fill()
    if(line){g.lineWidth=line;g.strokeStyle=ink;g.stroke()}
  }
  g.save()
  g.translate(0,bodyY)
  if(name==='roll') g.rotate(u)
  if(name==='spinFall') g.rotate(1.1*bump*sin(2*u))
  for(const s of [-1,1]){
    const step=moving?s*sin(u):0,lift=moving?Math.max(0,s*cos(u))*(run?21:12):0
    const fy=-bodyY-9-lift-47*leap-(name==='roll'?15*bump:0)
    blob(s*17+step*(run?16:9),fy,13,8,c.spot,.23*step)
  }
  for(const s of [-1,1]){
    const strike=(pair||name===(s===1?'pawLeft':'pawRight'))?bump:0
    blob(s*(38+strike*12)+reach*16,-24*strike+10*sit-5*s*sin(u)+reach*16,10,16,c.fur,s*(.38+strike)+.28*sin(u))
  }
  g.save()
  g.rotate((name==='loading'?.27:.055)*sin(u)+reach*.23)
  g.scale(1+.08*sit,squash)
  blob(0,0,42,42,c.fur)
  const sway=sin(u-.8)*.23+side*.14
  for(const s of [-1,1])blob(s*10+sway*13,-50,9,17,c.leaf,s*.86+sway)
  if(front>0){
    g.save();g.translate(side*19,1);g.scale(.52+.48*front,1)
    blob(0,5,30,25,c.light,0,0)
    for(const s of [-1,1]){
      const blink=sleepy>.6||t>.87&&t<.95
      blob(s*13,0,blink?5:4,blink?1.5:7,ink,0,0)
      if(!blink)blob(s*13-1,-3,1.4,1.6,'white',0,0)
      blob(s*20,10,5,3,c.spot,0,0)
    }
    blob(0,9,6,3+(name==='meow'?7*bump:0),c.spot,0,2)
    g.restore()
  }else{
    for(const s of [-1,0,1])blob(s*13-side*9,4+Math.abs(s)*7,5,7,c.leaf,.3*s,0)
  }
  if(name==='loading')for(let j=0;j<5;j++)blob(26*cos(u+j*.4),-72+6*sin(u+j*.4),3,3,c.spot,0,1)
  g.restore();g.restore()
}
function drawToken(g,spec){
  g.translate(48,48)
  for(const s of [-1,1]){
    g.beginPath();g.ellipse(11*s,-7,14,26,s*.91,0,Math.PI*2)
    g.strokeStyle='white';g.lineWidth=10;g.stroke()
    g.strokeStyle=spec.colors.rim;g.lineWidth=4;g.stroke()
    g.fillStyle=spec.colors.leaf;g.fill()
  }
  g.beginPath();g.arc(0,12,13,0,Math.PI*2);g.fillStyle=spec.colors.spot;g.fill();g.stroke()
}
