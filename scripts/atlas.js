// Shared sampler. All coordinates are relative to a fixed ground point.
async ({config,poses,mode,images,staticOnly,pixel})=>{
  const rows=['idle','walk','run','sit','loading','lieDown','sleep','wake','pawLeft','pawRight',
    'pawBoth','spinFall','purr360','stretch','meow','roll','jump','idle','walk','run']
  function canvas(w,h=w){
    const c=document.createElement('canvas'); c.width=w;c.height=h
    const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=!pixel
    g.imageSmoothingQuality='high';return g
  }
  const art={}
  for(const [key,url] of Object.entries(images)){
    const img=new Image();img.src=url;await img.decode();art[key]=img
  }
  const png=g=>g.canvas.toDataURL('image/png').split(',')[1]
  const card=canvas(224),pointer=canvas(96),atlas=staticOnly?null:canvas(2688,4480)
  const preview=canvas(12*80,staticOnly?80:10*80)
  preview.fillStyle='#eeedf6';preview.fillRect(0,0,960,800)
  const rects=[]
  let spec=config,selectPose=()=>{}
  if(mode==='rig'){
    const hooks=typeof studioHooks==='object'?studioHooks:(config.star?starHooks:{})
    spec=PetStudio.use(config,calibratedHooks(hooks,config.guides))
    if(poses)selectPose=mountMotion(poses)
    if(config.guides)spec.guides=config.guides
    spec.star=!!config.star
  }
  const theme=spec.colors||{}
  function token(){
    if(art.token){
      const s=96/Math.max(art.token.width,art.token.height)
      const w=art.token.width*s,h=art.token.height*s
      pointer.drawImage(art.token,(96-w)/2,(96-h)/2,w,h);return
    }
    if(typeof drawToken==='function'){drawToken(pointer,spec);return}
    const g=pointer
    g.translate(48,48)
    const dot=(x,y,w,h,a,color)=>{
      g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);g.fillStyle=color
      g.strokeStyle='#26323a';g.lineWidth=10;g.stroke()
      g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.fill()
    }
    const accent=theme.plate||theme.point||theme.rim||'#353050'
    if(spec.base==='dino'){
      dot(0,0,29,36,.28,theme.light)
      for(const [x,y,r] of [[-9,-13,8],[11,0,6],[-8,14,7]]){
        g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=theme.fur;g.fill()
      }
    }else{
      dot(0,9,23,19,0,theme.fur||'#806acf')
      for(const i of [-1,1]){dot(i*10,-24,7,10,i*.2,accent);dot(i*29,-10,6,9,i*.5,accent)}
    }
  }
  token()
  function drawRig(g,name,t,back,angle=back?-2.38:.79){
    let pose
    if(name==='jump'){
      // Bend to store weight, extend, tuck paws, then compress on landing.
      const u=Math.max(0,Math.min(1,(t-.16)/.66))
      const lift=4*u*(1-u),squat=Math.exp(-(((t-.12)/.085)**2))+Math.exp(-(((t-.85)/.08)**2))
      pose=PetStudio.sample('idle',t,angle)
      pose.root.y+=32*lift;pose.root.squash=1-.14*squat+.04*lift
      pose.head.pitch+=.2*squat-.24*Math.sin(2*Math.PI*u)
      for(const leg of ['legFL','legFR','legBL','legBR']){
        pose[leg].curl=.82*lift;pose[leg].y+=lift*(leg[3]==='F'?8:5)
      }
      pose.tail.lift-=.36*lift
    }else pose=PetStudio.sample(name,t,angle)
    if(typeof alterPose==='function')alterPose(pose,{name,t,back},spec)
    PetStudio.draw(g,pose,{scale:1,shadow:false,fx:false})
    return pose
  }
  function artSheet(g,row,col){
    const img=art['sheet'+(1+Math.floor(row/4))]
    const n=img.width*4/img.height
    if(![4,12].includes(n)||img.height%4)throw Error('sheet'+(1+Math.floor(row/4))+'.png: expected square cells in 4x4 or 12x4 sheets')
    const d=img.height/4
    g.drawImage(img,Math.floor(col*n/12)*d,(row%4)*d,d,d,0,0,224,224)
  }
  function bounds(g){
    const w=g.canvas.width,h=g.canvas.height,data=g.getImageData(0,0,w,h).data
    let l=w,r=-1,top=h,b=-1
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[4*(y*w+x)+3]>5){
      if(x<l)l=x;if(x>r)r=x;if(y<top)top=y;if(y>b)b=y
    }
    if(r<0)throw Error('Empty frame')
    if(!l||!top||r===w-1||b===h-1)throw Error('Artwork touches the cell edge; add transparent padding')
    return [l,top,r,b]
  }
  bounds(pointer)
  function fit(img){
    const ratio=Math.min(224/img.width,224/img.height)
    card.drawImage(img,112-img.width*ratio/2,112-img.height*ratio/2,img.width*ratio,img.height*ratio)
    const [l,y,r,b]=bounds(card)
    const s=Math.min(184/(r-l+1),151/(b-y+1))
    const copy=canvas(224);copy.drawImage(card.canvas,0,0)
    card.clearRect(0,0,224,224)
    card.drawImage(copy.canvas,l,y,r-l+1,b-y+1,112-(r-l+1)*s/2,168-(b-y+1)*s,(r-l+1)*s,(b-y+1)*s)
  }
  if(art.hero)fit(art.hero)
  const scratch=canvas(440),tile=canvas(224)
  const count=staticOnly?1:240
  function sample(i){
    const row=Math.floor(i/12),col=i%12,back=row>=17,name=rows[row]
    const t=col/(['lieDown','wake','jump','spinFall'].includes(name)?11:12)
    scratch.clearRect(0,0,440,440);scratch.save();scratch.translate(220,276)
    selectPose(i)
    if(i>=240)drawRig(scratch,'idle',0,false,(i-240)*Math.PI/4)
    else if(mode==='rig')drawRig(scratch,name,t,back)
    else drawPet(scratch,{row,col,back,name,t,phase:t*Math.PI*2},spec)
    scratch.restore()
  }
  let scale=Infinity
  if(mode!=='sheets'){
    // One scale throughout. Reserve travel room for rolls without shrinking every pose.
    for(let i=0;i<count;i++){
      sample(i)
      const [l,y,r,b]=bounds(scratch)
      rects.push([l,y,r,b])
      scale=Math.min(scale,202/(r-l+1),202/(b-y+1),154/Math.max(276-y,1))
      if(i<36)scale=Math.min(scale,102/Math.max(220-l,r-220,1))
    }
  }
  for(let i=0;i<count;i++){
    const row=Math.floor(i/12),col=i%12
    tile.clearRect(0,0,224,224)
    if(mode==='sheets'){
      if(staticOnly)tile.drawImage(card.canvas,0,0)
      else artSheet(tile,row,col)
    }else{
      sample(i)
      const [l,y,r,b]=rects[i]
      const x=Math.min(214-(r+1)*scale,Math.max(10-l*scale,112-220*scale))
      const dy=Math.min(214-(b+1)*scale,Math.max(10-y*scale,168-276*scale))
      tile.drawImage(scratch.canvas,x,dy,440*scale,440*scale)
    }
    try{bounds(tile)}catch(e){throw Error('Row '+(row+1)+' col '+(col+1)+' '+e.message)}
    if(!i&&!art.hero)card.drawImage(tile.canvas,0,0)
    atlas?.drawImage(tile.canvas,col*224,row*224)
    if(col%2===0){
      const x=(row%2)*480+col/2*80,y=Math.floor(row/2)*80
      if(row%2){preview.fillStyle='#dce6ef';preview.fillRect(x,y,80,80)}
      preview.drawImage(tile.canvas,x,y,80,80)
    }
  }
  bounds(card)
  let views=null,svg=null,angles=null
  if(mode==='rig'){
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 896 448" width="896" height="448" data-base="'+spec.base+'">'
    const strip=canvas(896,448),guides=[]
    let k=scale
    for(let i=0;i<8;i++){
      sample(240+i)
      const [l,y,r,b]=bounds(scratch)
      k=Math.min(k,103/Math.max(220-l,r-220),155/(276-y),46/Math.max(1,b-276))
    }
    for(let i=0;i<8;i++){
      selectPose(240+i)
      strip.save();strip.translate((i%4)*224+112,Math.floor(i/4)*224+168);strip.scale(k,k)
      let pose
      svg+=recordView(strip,i,g=>{pose=drawRig(g,'idle',0,false,i*Math.PI/4)})
      if([0,2,4].includes(i)){
        const rig=CatRig.solve(pose),model=CatRig.ANIMALS.studio
        const center=CatRig.project(i===4?rig.pelvis:rig.head)
        const {x,y}=strip.getTransform().transformPoint(center)
        const name=['front','side','back'][i/2]
        const [a,b]=spec.guides?.[name]||[1,1]
        const [w,h,d]=model.dim.skull
        const rx=k*(i===4?model.body.pelvis[0]:model.head*(i===0?w:d))
        const ry=k*(i===4?model.body.pelvis[1]:model.head*h)
        guides.push('<ellipse id="measure-'+name+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+
          '" data-rx="'+rx/a+'" data-ry="'+ry/b+'"/>')
      }
      strip.restore()
    }
    svg+='<g id="calibration" display="none" stroke="#ed5398" fill="none">'+guides.join('')+'</g></svg>'
    views=png(strip)
    // Static turnaround for artists. Hold pose constant, rotate only the rig.
    const sheet=canvas(6*144,4*144)
    let zoom=Infinity
    for(let i=0;i<24;i++){
      scratch.clearRect(0,0,440,440)
      scratch.save();scratch.translate(220,276)
      selectPose(240)
      drawRig(scratch,'idle',0,false,i*Math.PI/12)
      scratch.restore()
      const [l,y,r,b]=bounds(scratch)
      zoom=Math.min(zoom,66/Math.max(220-l,r-220),101/(276-y),30/Math.max(1,b-276))
    }
    for(let i=0;i<24;i++){
      sheet.save();sheet.translate(72+144*(i%6),108+144*Math.floor(i/6))
      sheet.scale(zoom,zoom)
      drawRig(sheet,'idle',0,false,i*Math.PI/12)
      sheet.restore()
    }
    angles=png(sheet)
  }
  return {angles,views,svg,card:png(card),pointer:png(pointer),preview:png(preview),atlas:atlas?png(atlas):null,spec}
}
