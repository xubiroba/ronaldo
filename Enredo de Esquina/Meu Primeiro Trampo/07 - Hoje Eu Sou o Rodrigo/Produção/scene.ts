import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';


const palette = {green:0x284d44, ochre:0xd2ab73, cream:0xf0dcb7, brass:0xf4c258, wood:0x885b3e, tile:0xad7966, dark:0x252827};
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
const smooth = (a:number,b:number,f:number) => T.MathUtils.smoothstep(f,a,b);

function box(p:T.Object3D, color:number, x:number,y:number,z:number, w:number,h:number,d:number) {
  const m = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:0.82}));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; p.add(m); return m;
}
function lettering(p:T.Object3D, text:string, sub:string, x:number,y:number,z:number,w:number,h:number, bg='#284d44', fg='#fff0c8') {
  const c=document.createElement('canvas'); c.width=1024; c.height=256;
  const g=c.getContext('2d')!;
  g.fillStyle=bg; g.fillRect(0,0,1024,256); g.strokeStyle=fg; g.lineWidth=4; g.strokeRect(22,20,980,216);
  g.textAlign='center';g.fillStyle=fg;g.font='bold 96px Georgia';g.fillText(text,512,sub?126:164,940);
  if(sub){g.font='bold 35px Arial';g.fillText(sub,512,191,900);}
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);p.add(m);return m;
}
function bread(p:T.Object3D,x:number,y:number,z:number, scale=1) {
  const loaf=new T.Group(); loaf.position.set(x,y,z); loaf.scale.setScalar(scale);p.add(loaf);
  const m=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({color:0xd99442,roughness:.83}));
  m.scale.set(.15,.09,.1); m.castShadow=true;loaf.add(m);
  for (const i of [-1,0,1]) {
    const score=box(loaf,0xffcd85,i*.057,.073,.008,.012,.012,.082);score.rotation.y=.4;
  }
  return loaf;
}
function character(skin:string, hair:CharacterDef['hair']['style'], hairColor:string, shirt:string, trousers:string, stripes?:string) {
  return new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
    torso:stripes?{kind:'stripes',color:shirt,color2:stripes,bands:5}:{kind:'plain',color:shirt},
    sleeves:{color:shirt,length:.53},legs:{color:trousers,shoes:'#342b2c'},
  }},'blank');
}
export function build(canvas: HTMLCanvasElement, width:number,height:number) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true, preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(47,width/height,.05,85);
  const ambient=new T.HemisphereLight(0xfff2de,0x83797f,2.2);scene.add(ambient);
  const sun=new T.DirectionalLight(0xffdab0,2.35);sun.position.set(-4,7,5);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,far:28});scene.add(sun);
  const fill=new T.DirectionalLight(0xc9e7ff,1.12);fill.position.set(5,3,3);scene.add(fill);
  const shopLight=new T.PointLight(0xffc985,24,10,1.45);shopLight.position.set(-.8,2.75,-1.6);scene.add(shopLight);
  const shop=new T.Group(); scene.add(shop);
  box(shop,0x74747a,0,-.22,5.7,36,.27,31);
  box(shop,0xc8b7a0,0,-.11,.75,30,.2,5.4);
  box(shop,0xddd0b4,0,-.135,3.43,30,.12,.12);
  for(let i=-10;i<=10;i++) {
    box(shop,0xb5a694,i*.64,-.007,1.73,.015,.007,3.4);
    box(shop,0xe2c69e,i*.7,-.075,5.6,.39,.006,.055);
  }
  box(shop,palette.cream,0,1.67,-4.43,7.5,3.4,.18);
  box(shop,0xdebe9f,-3.75,1.66,-2.24,.18,3.45,4.55);
  box(shop,0xdac09f,3.75,1.66,-2.24,.18,3.45,4.55);
  box(shop,palette.ochre,0,-.065,-2.2,7.5,.13,4.42);
  box(shop,palette.cream,0,3.38,-2.1,7.8,.18,4.8);
  box(shop,palette.green,0,2.92,0,7.8,.64,.22);
  lettering(shop,'PADARIA','PÃO QUENTE  •  CAFÉ',0,2.94,.135,3.12,.48);
  for(const x of [-2.5,2.5]){
    box(shop,palette.cream,x,1.34,0,2.25,2.68,.18);
    box(shop,palette.green,x,1.5,.1,1.89,1.49,.08);
    box(shop,0xa3b9ae,x,1.52,.15,1.71,1.32,.032);
    box(shop,palette.wood,x,.74,.2,1.97,.08,.21);
    for(const dx of [-.45,0,.45]) bread(shop,x+dx,1.07,.185,1.17);
    box(shop,0xf1e3b8,x,1.57,.182,.016,1.18,.015);
  }
  for(const x of [-1.33,1.33]) box(shop,palette.green,x,1.33,0,.13,2.66,.17);
  for(let row=0;row<4;row++) for(let col=0;col<6;col++){
    const x=2.35+(col-2.5)*.34;
    box(shop,(row+col)%3===0?0xb57960:0xc89071,x,.13+row*.17,.108,.325,.147,.028);
  }
  box(shop,palette.green,0,2.62,.50,7.8,.09,.85);
  for(let i=0;i<19;i++) box(shop,i%2?0xe4c78c:0x3a6357,(i-9)*.404,2.53,.94,.4,.13,.045);
  box(shop,palette.wood,0,1.20,-3.24,4.95,.12,.55);
  box(shop,palette.wood,0,1.77,-3.26,4.95,.10,.55);
  box(shop,palette.wood,0,.59,-3.24,4.95,.12,.55);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.4;
    bread(shop,x,1.37,-3.09,1.1);
    bread(shop,x,1.92,-3.10,1.0);
    if(i%2===0) bread(shop,x,.75,-3.08,1.15);
  }
  const fixture=box(shop,0xffe1a8,0,3.23,-1.5,2.7,.08,.27);
  fixture.material.emissive.setHex(0xffce87);
  box(shop,palette.wood,-2.28,.59,-1.64,1.31,1.17,.86);
  box(shop,palette.cream,-2.27,1.21,-1.64,1.44,.12,1.01);
  const door=new T.Group();door.position.set(-1.26,0,0); shop.add(door);
  for(const x of [.035,2.485]) box(door,palette.green,x,1.31,0,.067,2.62,.084);
  for(const y of [.04,.45,2.58]) box(door,palette.green,1.26,y,0,2.52,.078,.084);
  box(door,palette.green,1.26,.24,0,2.5,.38,.072);
  const glass=new T.Mesh(new T.PlaneGeometry(2.38,2.06),new T.MeshBasicMaterial({
    color:0x90ced2,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false
  }));
  glass.position.set(1.26,1.515,.003);door.add(glass);
  for(const [x,y,length] of [[.39,1.98,.65],[.54,1.96,.35],[1.69,.88,.45]]) {
    const reflection=new T.Mesh(new T.PlaneGeometry(.026,length),new T.MeshBasicMaterial({
      color:0xdcf8fa,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide
    }));
    reflection.position.set(x,y,.012);reflection.rotation.z=-.61;door.add(reflection);
  }
  box(door,0xb68a42,2.36,1.08,.068,.105,.29,.063);
  box(door,0xe8bf72,2.27,1.14,.118,.21,.043,.09);
  box(door,palette.dark,2.367,.997,.103,.035,.035,.015);
  box(shop,0xf0d9b4,1.345,1.19,.106,.11,.19,.063);
  const switchLever=box(shop,0xffffff,1.345,1.194,.152,.053,.089,.035);
  for(const x of [-8.8,-6.25,6.18,9.5]){
    box(shop,x>0?0xb78572:0xb1b2a2,x,1.82,-1.35,2.7,3.7,2.4);
    box(shop,0x6f7773,x,2.4,-.1,1.08,.92,.13);
  }
  box(shop,0x859385,6.1,.1,1.17,1.3,.2,.7);
  box(shop,0x3b5c4a,6.1,1,.95,.12,2,.12);
  for(const [x,y,z] of [[5.8,2.13,.9],[6.28,2.18,1],[6.06,2.48,1]]) {
    const leaves=new T.Mesh(new T.IcosahedronGeometry(.52,1),new T.MeshStandardMaterial({color:0x55826a}));
    leaves.position.set(x,y,z);shop.add(leaves);
  }

  const boss=character('#bd825d','sidePart','#3b322d','#ece1bf','#594745');
  const worker=character('#bd805c','curly','#2f282c','#4f847d','#343f55');
  for(const avatar of [boss,worker]) {
    avatar.root.scale.setScalar(.36);
    scene.add(avatar.root);
  }
  box(boss.root,0x876649,0,2.86,.522,1.34,1.53,.048);
  box(boss.root,0xa58662,0,2.55,.558,.65,.46,.04);
  box(worker.root,0xe9d3a3,-.54,3.54,.53,.49,.23,.04);



  scene.background=new T.Color(0xb4cfda);
  scene.fog=new T.FogExp2(0xb8d0d9,.014);
  ambient.intensity=1.83;
  fixture.material.emissiveIntensity=.72;
  door.rotation.y=1.47;

  // The break counter and the oven share the bakery's warm wood and green trim.
  box(shop,palette.green,-1.98,.53,-1.17,1.45,1.06,.72);
  box(shop,palette.wood,-1.98,1.09,-1.17,1.59,.12,.83);
  const cup=new T.Mesh(new T.CylinderGeometry(.082,.063,.14,12),new T.MeshStandardMaterial({color:0xeee1c5}));
  cup.position.set(-1.6,1.22,-.94);
  shop.add(cup);
  box(shop,0x593e2e,-1.6,1.289,-.94,.092,.005,.092);
  box(shop,0x596361,.74,.18,-2.65,1.21,.36,.86);
  box(shop,0x7e8178,.74,1.0,-2.65,1.22,1.26,.88);
  box(shop,0x313b39,.74,1.10,-2.196,1.04,.72,.07);
  const glassOven=box(shop,0x594630,.74,1.10,-2.152,.91,.51,.025);
  glassOven.material.emissive.setHex(0xb35c24);
  const breadWindow=new T.Group();shop.add(breadWindow);
  for(const x of [.43,.74,1.05]) bread(breadWindow,x,1.012,-2.132,.87).scale.z=.11;
  box(shop,0xb2a28a,.74,1.45,-2.109,.83,.053,.09);
  lettering(shop,'FORNO','',.74,1.545,-2.196,.40,.10);
  const readyLight=box(shop,0xe99c45,1.165,1.54,-2.19,.052,.046,.023);
  readyLight.material.emissive.setHex(0xeb761d);


  // The existing bakery and novato stay in the same palette and scale.
  const rodrigo=character('#915b42','sidePart','#242629','#aa774e','#414954');
  const client=character('#d39b74','curly','#634131','#a85e59','#484356');
  const second=character('#ab715a','sidePart','#2a252d','#666486','#524451');
  for(const avatar of [rodrigo,client,second]){
    avatar.root.scale.setScalar(.36);
    scene.add(avatar.root);
  }
  const badge=lettering(worker.root,'RODRIGO','',-.49,3.50,.554,.83,.31,'#f1dfbc','#203e39');
  const oldBadge=worker.root.children.find(o=>o!==badge&&o.position.y===3.54);
  if(oldBadge)oldBadge.visible=false;
  const loan=lettering(scene,'RODRIGO','',0,0,0,.37,.14,'#f1dfbc','#203e39');
  const stock=new T.Group();stock.position.set(1.61,0,-2.84);shop.add(stock);
  box(stock,0x384941,0,1.11,0,.97,2.22,.16);
  box(stock,palette.green,-.51,1.12,.13,.095,2.24,.16);
  box(stock,palette.green,.51,1.12,.13,.095,2.24,.16);
  lettering(stock,'ESTOQUE','',0,2.18,.15,.86,.21);
  const carton=box(scene,0xb4814b,0,0,0,.57,.32,.34);
  const tape=box(carton,0xe7bf83,0,.163,0,.09,.009,.35);
  tape.castShadow=false;
  const counter=new T.Group();shop.add(counter);
  box(counter,palette.green,-.49,.46,-1.79,1.47,.92,.37);
  box(counter,palette.wood,-.49,.94,-1.79,1.54,.09,.46);
  for(let i=0;i<7;i++)box(counter,0x547467,-1.08+i*.193,.43,-1.598,.022,.66,.02);
  const order=bread(scene,0,0,0,1.24);
  const bag=box(scene,0xc79a6d,0,0,0,.22,.34,.16);
  const watch=new T.Group();shop.add(watch);
  watch.position.set(-1.35,2.23,-2.90);
  box(watch,palette.green,0,0,0,.64,.30,.07);
  lettering(watch,'17:59','',0,0,.041,.56,.23,'#284d44','#fff0c8');

  const hand=v(0,0,0);
  const wave=(f:number,a:number,b:number,c:number,d:number)=>smooth(a,b,f)*(1-smooth(c,d,f));
  const beat=(time:number)=>time*30;
  function draw(f:number, marks:number[], speech:{startMs:number;endMs:number}[]){
    const [turn,flash,loanCut,first,secondCut,stockCut,again,offer,hesitate,question,clock,reply]=marks.map(beat);
    const p=(a:number,b:number)=>smooth(a,b,f);
    const react=p(turn-3,turn+8);
    const recall=p(again+2,again+13);
    const reach=wave(f,offer-8,offer+14,hesitate+20,hesitate+32);
    const pull=p(hesitate+10,hesitate+24);
    const walk=p(stockCut,again-5);
    const stride=Math.sin(walk*Math.PI*6)*(1-p(again-16,again-4));
    const active=speech.some(w=>f*1000/30>=w.startMs&&f*1000/30<w.endMs);
    const breath=Math.sin(f*.105);
    const before=f<flash;
    const atCounter=before||f>=again;
    const customer=f<secondCut||f>=stockCut?client:second;
    const shelfTurn=before?react:recall;

    worker.root.position.set(-.55,0,-2.08);
    rodrigo.root.position.set(.49+(f>=stockCut&&f<again?1.12*(1-walk):0),
      f>=stockCut&&f<again?.028*Math.abs(stride):0,
      f>=stockCut&&f<again?-2.71+.62*walk:-2.09);
    boss.root.position.set(.30,0,-2.09);
    client.root.position.set(1.04,0,-1.28);
    second.root.position.copy(client.root.position);
    worker.root.rotation.y=atCounter?-.21+.68*shelfTurn:.31;
    rodrigo.root.rotation.y=atCounter?-.64+.92*shelfTurn:-.35;
    boss.root.rotation.y=-.53;
    customer.root.rotation.y=-.94;
    boss.root.visible=f>=flash&&f<first;
    worker.root.visible=true;
    rodrigo.root.visible=before||(f>=stockCut&&f<question);
    client.root.visible=customer===client&&(before||f>=first&&f<secondCut||f>=again&&f<clock);
    second.root.visible=customer===second&&f>=secondCut&&f<stockCut;
    badge.visible=before||f>=first;
    loan.visible=f>=flash&&f<first;
    carton.visible=(f>=stockCut&&f<offer)||before;
    order.visible=before||f>=again&&f<clock;
    bag.visible=f>=first&&f<stockCut;
    watch.visible=f>=clock&&f<reply;

    const check=wave(f,clock-7,clock+6,reply-5,reply+3);
    const give=wave(f,flash+6,loanCut+11,first-14,first);
    const trade=wave(f,first+7,first+24,stockCut-15,stockCut);
    const firstLook=wave(f,hesitate+1,hesitate+8,hesitate+12,hesitate+19);
    const nextLook=wave(f,hesitate+15,hesitate+23,question-3,question+8);
    const hands=before?.30*react:reach;
    worker.setPose({
      torsoPitch:3*hands,headYaw:atCounter?-31+48*shelfTurn-17*nextLook:20,
      headPitch:2+16*give+10*trade,headRoll:3*breath-5*check,
      'L.shoulderPitch':9*breath+62*hands+57*give+38*trade,
      'L.shoulderRoll':9+7*hands,
    });
    rodrigo.setPose({
      headYaw:-24+44*shelfTurn,headPitch:3+3*breath,
      'L.hipPitch':f>=stockCut&&f<again?27*stride:0,
      'R.hipPitch':f>=stockCut&&f<again?-27*stride:0,
      'R.shoulderPitch':48,'L.shoulderPitch':49+31*hands,
      'L.shoulderRoll':9+11*hands,
    });
    boss.setPose({headYaw:-18,headPitch:7,'L.shoulderPitch':45+42*give,'L.shoulderRoll':8});
    customer.setPose({
      headYaw:-13+45*firstLook-17*nextLook,headPitch:4+9*pull,
      headRoll:-8*firstLook+7*nextLook,torsoPitch:7*reach-6*pull,
      'R.shoulderPitch':32+51*reach-17*pull,'R.shoulderRoll':10,
    });

    for(const [i,avatar] of [worker,rodrigo,boss,customer].entries()){
      const speaking=active&&(
        i===0&&f>=reply||
        i===2&&f>=loanCut&&f<first||
        i===3&&(before||f>=first+27&&f<stockCut||f>=again&&f<offer||f>=question&&f<clock));
      const doubt=i===3&&f>=hesitate&&f<clock;
      avatar.setExpression(doubt?'worried':'blank',{
        blink:(Math.floor(f)+i*25+26)%93<3,
        look:i===0&&check>.3?[.055,.048]:doubt?[.045*firstLook-.037*nextLook,.02]:[.022,0],
        mouth:speaking?(['smallD','o','smallD',undefined] as const)[Math.floor(f/3)%4]:undefined
      });
    }

    boss.handAnchor('L').getWorldPosition(hand);
    loan.position.copy(hand).lerp(v(-.55,1.26,-1.89),p(loanCut+4,first-9)).add(v(.01,.06,.12));
    loan.rotation.set(-.13,.12,.07*(1-give));
    carton.position.copy(rodrigo.root.position).add(v(.06,1.02,.38));
    carton.position.lerp(v(.93,.45,-2.48),p(again+27,offer-8));
    carton.rotation.y=rodrigo.root.rotation.y*.6;
    customer.handAnchor('R').getWorldPosition(hand);
    order.position.copy(hand).add(v(-.10,.08,.035));
    order.rotation.y=-.49+.30*reach;
    worker.handAnchor('L').getWorldPosition(hand);
    bag.position.copy(hand).add(v(.01,.12,.08));

    let cam=v(.08,1.80,.22),target=v(.13,1.19,-1.94);
    camera.fov=46;
    if(before){
      camera.fov=57; cam=v(.34,1.91,1.62-.13*react);
      target=v(.22,1.20,-1.96);
    }else if(f<loanCut){
      camera.fov=51; cam=v(.12,1.76,.68-.11*give);target=v(-.10,1.28,-2.07);
    }else if(f<first){
      cam=loan.position.clone().add(v(.12,.15,.87));target=loan.position.clone().add(v(0,.04,0));
      camera.fov=43;
    }else if(f<secondCut){
      camera.fov=51; cam=v(.27,1.84,.88-.12*trade);target=v(-.22,1.27,-1.97);
    }else if(f<stockCut){
      camera.fov=51; cam=v(.31,1.83,1.05-.10*p(secondCut,stockCut));target=v(.24,1.22,-1.92);
    }else if(f<again){
      cam=v(1.67-1.04*walk,1.81,-1.00+.52*walk);target=v(1.60-1.04*walk,1.30,-2.55+.48*walk);
    }else if(f<offer){
      camera.fov=57; cam=v(.34,1.91,1.62-.13*recall);target=v(.22,1.20,-1.96);
    }else if(f<hesitate){
      cam=v(.31,1.75,.92-.09*reach);target=v(.23,1.02,-1.94);
      camera.fov=48;
    }else if(f<question){
      camera.fov=52; cam=v(.31,1.89,1.34-.13*pull);target=v(.27,1.18,-1.92);
    }else if(f<clock){
      cam=v(-.01,1.70,-.08);target=v(.83,1.29,-1.50);
      if(f>=clock-10){
        cam=v(-.37,1.72,-.50);target=v(-.54,1.42,-2.06);
        worker.root.rotation.y=.21;
        worker.setPose({headYaw:-10-55*p(clock-10,clock),headPitch:-13*p(clock-10,clock)});
      }
    }else if(f<reply){
      cam=v(-1.24,2.26,-1.77);target=v(-1.35,2.23,-2.90);
      camera.fov=39;
    }else{
      cam=v(-.29,1.72,-.54-.08*p(reply,899));target=v(-.53,1.43,-2.07);
      worker.root.rotation.y=.25;
      worker.setPose({headYaw:7-17*(1-p(reply,reply+8)),headPitch:-4*(1-p(reply,reply+8))});
    }
    camera.updateProjectionMatrix();
    camera.position.copy(cam);camera.lookAt(target);renderer.render(scene,camera);
  }

  return {draw,dispose:()=>{
    const cast=[worker,rodrigo,boss,client,second].map(a=>a.root);
    scene.traverse(object=>{
      if(!(object instanceof T.Mesh))return;
      for(let node:T.Object3D|null=object;node;node=node.parent){
        if(cast.includes(node as T.Group))return;
      }
      object.geometry.dispose();
      for(const material of Array.isArray(object.material)?object.material:[object.material]){
        (material as T.MeshBasicMaterial).map?.dispose();
        material.dispose();
      }
    });
    sun.shadow.dispose();
    renderer.dispose();
  }};
}
