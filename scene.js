function makeLandscape(canvas) {
  const T=THREE, scene=new T.Scene();
  const camera=new T.OrthographicCamera(-12,12,9,-9,.1,100);
  const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  render.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const key=new T.DirectionalLight(0xffdfad,1.45);
  key.position.set(-7,12,7);
  scene.add(key,new T.HemisphereLight(0xfffbef,0x8c765c,1.45));
  const world=new T.Group();
  scene.add(world);
  let seed=17;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const material=(color)=>new T.MeshStandardMaterial({color,roughness:.93});
  const timber=material(0x71472b),roof=material(0x594238),road=material(0xbe9b69);
  const stone=material(0xab8a61), field=material(0x8d7543);
  function mesh(geo,mat,x,y,z){
    const item=new T.Mesh(geo,mat);
    item.position.set(x,y,z);
    world.add(item);
    return item;
  }
  const cube=new T.BoxGeometry();
  function block(x,y,z,w,h,d,mat){
    const item=mesh(cube,mat,x,y,z);
    item.scale.set(w,h,d);
    return item;
  }
  const river=x=>2+.8*Math.sin(x*.35);
  const height=(x,z)=>.06+Math.min(1,Math.abs(z-river(x))*.37)*(.23+.19*Math.sin(x*.43+z*.55)**2);
  block(0,-.52,0,20,1,13,stone);
  block(0,-.92,0,20.25,.18,13.25,timber);
  block(0,-.28,0,20.06,.055,13.06,road);
  const land=new T.PlaneGeometry(20,13,110,80).rotateX(-Math.PI/2);
  const pos=land.attributes.position, cols=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i), distance=Math.abs(z-river(x));
    const water=distance<.88;
    pos.setY(i,water?.043:height(x,z));
    const color=new T.Color(water?0x517f83:distance<1.15?0xaa9467:0x7d8a52);
    color.multiplyScalar(.89+rand()*.15);
    cols.push(color.r,color.g,color.b);
  }
  land.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  land.computeVertexNormals();
  mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),0,0,0);
  const straw=material(0xd2a44d), darkSoil=material(0x835632);
  const crops=[], furrows=[];
  for(const [cx,cz,width,depth] of [[-5,-3.3,6.5,4],[2.05,-3.9,4,3.6],[6.6,-3.25,3.9,2.8],[-3,4.6,6,2.35]]){
    block(cx,height(cx,cz)+.115,cz,width,.13,depth,field);
    for(let row=.19;row<depth;row+=.29){
      const z=cz-depth/2+row, y=height(cx,cz)+.19;
      furrows.push(block(cx,y,z,width*.98,.057,.085,darkSoil));
      for(let k=.17;k<width;k+=.22){
        const size=.08+rand()*.23;
        crops.push(block(cx-width/2+k,y+size*.5,z,.038,size,.036,straw));
      }
    }
  }
  const pane=material(0x433c30), wall=material(0xb48a53);
  const logGeo=new T.CylinderGeometry(.064,.064,1,8);
  function house(x,z,s){
    const y=height(x,z)+.03;
    block(x,y+s*.37,z,s,.74*s,s*.76,wall);
    for(let n=.1;n<.75;n+=.09){
      const log=mesh(logGeo,timber,x,y+n*s,z+s*.391);
      log.rotation.z=Math.PI/2;
      log.scale.y=s*1.06;
    }
    const top=mesh(new T.CylinderGeometry(.04,.72*s,.52*s,4),roof,x,y+s*.96,z);
    top.rotation.y=Math.PI/4;
    top.scale.z=.84;
    block(x+.18*s,y+.39*s,z+.405*s,.18*s,.25*s,.041,pane);
    block(x-.23*s,y+.23*s,z+.408*s,.18*s,.46*s,.05,timber);
    block(x+.27*s,y+s*1.15,z-.12*s,.13*s,.31*s,.13*s,stone);
  }
  [[-3.9,-.1,1.25],[-2.2,-.08,.92],[-.8,-.42,1.07],[.7,-.32,.94],[2.45,-.3,1.28],[4.1,.05,.99],[5.5,0,.79],[7.1,4.6,1.08]].forEach(a=>house(...a));
  const leaf=[0x617045,0x455b3b,0x79834c].map(material);
  const evergreen=new T.ConeGeometry(1,1,6);
  for(let n=0;n<98;n++){
    const x=(rand()-.5)*19.55,z=(rand()-.5)*12.55;
    if(Math.abs(x)<8.3&&z<2.9&&z>-5.7||z>3.3&&z<6&&x<.9&&x>-6.4||Math.abs(z-river(x))<1)continue;
    const y=height(x,z),s=.33+rand()*.48;
    block(x,y+.27*s,z,.09,s*.54,.09,timber);
    for(let k=0;k<3;k++){
      const tree=mesh(evergreen,leaf[n%3],x,y+s*(.67+k*.29),z);
      tree.scale.setScalar(s*(1-k*.19));
      tree.rotation.y=rand()*6.28;
    }
  }
  const boat=new T.Group();
  world.add(boat);
  const hull=block(0,.13,2,1.12,.16,.38,timber);
  const mast=block(0,.49,2,.039,.73,.039,timber);
  const sail=block(.14,.55,2,.33,.42,.032,material(0xe7c48a));
  boat.add(hull,mast,sail);
  for(let i=0;i<18;i++)block(2.7,.175,1.85+i*.095,1.15,.09,.091,timber);
  const drifts=[];
  const snow=material(0xe1dbc8);
  for(let i=0;i<140;i++){
    const x=(rand()-.5)*19,z=(rand()-.5)*12;
    if(Math.abs(z-river(x))<1.13||Math.abs(z)<.91)continue;
    drifts.push(block(x,height(x,z)+.016,z,.23+rand()*.72,.013,.15+rand()*.43,snow));
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running=!reduce,angle=.48,visible=true,drag=null,mode=0,prior=0,boatPos=0;
  function setMode(next){
    mode=next;
    crops.forEach((crop,i)=>crop.visible=mode!==0||i%5===0);
    drifts.forEach(patch=>patch.visible=mode===0);
    boat.visible=mode===2;
    paint();
  }
  function paint(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=width/height, span=Math.max(24.5,17.3*ratio);
    Object.assign(camera,{left:-span/2,right:span/2,top:span/ratio/2,bottom:-span/ratio/2});
    camera.position.set(29*Math.sin(angle),20,29*Math.cos(angle));
    camera.lookAt(0,.5,0);
    camera.updateProjectionMatrix();
    render.render(scene,camera);
  }
  new ResizeObserver(()=>{render.setSize(canvas.clientWidth,canvas.clientHeight,false);paint()}).observe(canvas);
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
  canvas.onpointerdown=event=>{drag=event.clientX;canvas.setPointerCapture(event.pointerId)};
  canvas.onpointermove=event=>{if(drag===null)return;angle-=(event.clientX-drag)*.009;drag=event.clientX;paint()};
  canvas.onlostpointercapture=()=>drag=null;
  const play=document.querySelector('#play');
  function updateButton(){play.textContent=running?'Ⅱ':'▶';play.setAttribute('aria-label',running?'Приостановить вращение':'Включить вращение')}
  play.onclick=()=>{running=!running;updateButton()};
  document.querySelector('#turn').onclick=()=>{angle+=Math.PI/4;paint()};
  function tick(now){
    if(visible&&!document.hidden&&now-prior>27&&(running||mode===2&&!reduce)){
      const delta=Math.min(60,now-prior);
      if(running&&drag===null)angle+=delta*.000085;
      if(mode===2){boatPos=(boatPos+delta*.0005)%17;boat.position.set(boatPos-8.5,0,river(boatPos-8.5)-2)}
      paint();
      prior=now;
    }
    requestAnimationFrame(tick);
  }
  updateButton();
  setMode(0);
  requestAnimationFrame(tick);
  return setMode;
}
