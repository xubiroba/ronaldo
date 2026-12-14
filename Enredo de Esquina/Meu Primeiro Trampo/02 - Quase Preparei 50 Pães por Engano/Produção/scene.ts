import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';
import {shots} from './timeline';

const palette = {green:0x284d44, ochre:0xd2ab73, cream:0xf0dcb7, brass:0xf4c258, wood:0x885b3e, tile:0xad7966, dark:0x252827};
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
const smooth = (a:number,b:number,f:number) => T.MathUtils.smoothstep(f,a,b);
const lerp = T.MathUtils.lerp;
function box(p:T.Object3D, color:number, x:number,y:number,z:number, w:number,h:number,d:number) {
  const m = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:0.82}));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; p.add(m); return m;
}
function lettering(p:T.Object3D, text:string, sub:string, x:number,y:number,z:number,w:number,h:number, bg='#284d44', fg='#fff0c8') {
  const c=document.createElement('canvas'); c.width=1024; c.height=256;
  const g=c.getContext('2d')!;
  g.fillStyle=bg; g.fillRect(0,0,1024,256); g.strokeStyle=fg; g.lineWidth=4; g.strokeRect(22,20,980,216);
  const isOrder=/^\d+$/.test(text);
  g.textAlign='center';g.fillStyle=fg;g.font=isOrder?'bold 190px Arial':'bold 96px Georgia';
  g.fillText(text,512,isOrder?174:sub?126:164,940);
  if(sub){g.font=isOrder?'bold 37px Arial':'bold 35px Arial';g.fillText(sub,512,isOrder?222:191,900);}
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
  const camera=new T.PerspectiveCamera(37,width/height,.05,85);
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
  const front=new T.Group();
  shop.add(front);
  box(front,palette.green,0,2.92,0,7.8,.64,.22);
  lettering(front,'PADARIA','PÃO QUENTE  •  CAFÉ',0,2.94,.135,3.12,.48);
  for(const x of [-2.5,2.5]){
    box(front,palette.cream,x,1.34,0,2.25,2.68,.18);
    box(front,palette.green,x,1.5,.1,1.89,1.49,.08);
    box(front,0xa3b9ae,x,1.52,.15,1.71,1.32,.032);
    box(front,palette.wood,x,.74,.2,1.97,.08,.21);
    for(const dx of [-.45,0,.45]) bread(front,x+dx,1.07,.185,1.17);
    box(front,0xf1e3b8,x,1.57,.182,.016,1.18,.015);
  }
  for(const x of [-1.33,1.33]) box(front,palette.green,x,1.33,0,.13,2.66,.17);
  for(let row=0;row<4;row++) for(let col=0;col<6;col++){
    const x=2.35+(col-2.5)*.34;
    box(front,(row+col)%3===0?0xb57960:0xc89071,x,.13+row*.17,.108,.325,.147,.028);
  }
  box(front,palette.green,0,2.62,.50,7.8,.09,.85);
  for(let i=0;i<19;i++) box(front,i%2?0xe4c78c:0x3a6357,(i-9)*.404,2.53,.94,.4,.13,.045);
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
  const door=new T.Group();door.position.set(-1.26,0,0); front.add(door);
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
  box(shop,0xffffff,1.345,1.194,.152,.053,.089,.035);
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
  const customer=character('#daa382','bun','#d2c9b9','#9f6881','#53465c','#b7839b');
  for(const a of [boss,worker,customer]){a.root.scale.setScalar(.36);scene.add(a.root);}
  box(boss.root,0x876649,0,2.86,.522,1.34,1.53,.048);
  box(boss.root,0xa58662,0,2.55,.558,.65,.46,.04);
  box(worker.root,0xe9d3a3,-.54,3.54,.53,.49,.23,.04);

  const counter = new T.Group();
  counter.position.set(.05,0,-1.34);
  shop.add(counter);
  box(counter,palette.green,0,.51,0,2.63,1.02,.67);
  box(counter,palette.wood,0,1.04,0,2.75,.10,.80);
  box(counter,0xbd946a,0,.84,.35,2.53,.045,.028);
  const tray = new T.Group();
  tray.position.set(.73,1.10,-.02);
  counter.add(tray);
  box(tray,0x76553d,0,.02,0,.67,.042,.49);
  for(const x of [-.33,.33]) box(tray,0x986b4b,x,.068,0,.033,.09,.49);
  for(const z of [-.24,.24]) box(tray,0x986b4b,0,.068,z,.67,.09,.033);
  const stock = Array.from({length:12},(_,i)=>{
    const loaf = bread(tray,(i%3-1)*.183,.106+Math.floor(i/6)*.095,(Math.floor(i/3)%2-.5)*.205,.69);
    loaf.rotation.y = .25+(i%3)*.32;
    return loaf;
  });

  function makeBag(x:number,z:number) {
    const bag = new T.Group();
    bag.position.set(x,1.09,z);
    counter.add(bag);
    const paper = 0xb68956;
    box(bag,paper,0,.065,0,.51,.13,.34);
    for(const wall of [-1,1]){
      box(bag,paper,wall*.242,.237,0,.027,.374,.34);
      box(bag,paper,0,.237,wall*.157,.51,.374,.027);
    }
    const loaves = Array.from({length:8},(_,i)=>{
      const loaf=bread(bag,(i%4-1.5)*.103,.372+(i%3)*.026,(Math.floor(i/4)-.5)*.14,.77);
      loaf.rotation.set(0,.27*(i%3),1.19+(i%4)*.14);
      return loaf;
    });
    return {bag,loaves};
  }
  const order=makeBag(-.26,.16);
  const overflow=makeBag(.30,.13);
  const label=lettering(order.bag,'50','PÃES',0,.228,.174,.35,.23,'#efdbb5','#4d3827');
  const corrected=lettering(order.bag,'15','PÃES',0,.228,.174,.35,.23,'#efdbb5','#284d44');
  const hands=[worker.handAnchor('R'),worker.handAnchor('L'),boss.handAnchor('L'),customer.handAnchor('R')];
  const phone=box(scene,0x263341,0,0,0,.16,.24,.055);
  box(phone,0x84b7a9,0,0,.03,.131,.202,.008);
  const transfer=[bread(scene,0,0,0,.88),bread(scene,0,0,0,.86)];
  const hand=v(0,0,0);
  scene.background=new T.Color(0xb4cfda);
  scene.fog=new T.FogExp2(0xb8d0d9,.025);
  fixture.material.emissiveIntensity=.72;

  type Pose=Record<string,number>;
  function draw(f:number, dialogue?:{worker:number[][];customer:number[][]}, clock=f) {
    const index=shots.findLastIndex(s=>f>=s.from);
    const shot=shots[index];
    const end=shots[index+1]?.from??900;
    const p=smooth(shot.from,end-1,f);
    const id=shot.id;
    const pickup=f>=625;
    const replay=id==='replay';
    const filled=f>=323;
    const fixed=f>=564;
    const shift=smooth(572,620,f);

    front.visible=replay;
    door.rotation.y=1.47;
    worker.root.position.set(-.12,0,-2.13);
    worker.root.rotation.y=.06;
    boss.root.position.set(-.96,0,-2.38);
    boss.root.rotation.y=.31;
    boss.root.visible=replay;
    customer.root.position.set(.67,0,-.87);
    customer.root.rotation.y=-1.04;
    customer.root.visible=pickup && id!=='olhar';
    order.bag.position.set(-.26-.19*smooth(830,879,f),1.09,.15+.15*smooth(830,879,f));
    overflow.bag.position.set(.30+.03*shift,1.09,.13-.29*shift);
    overflow.bag.rotation.z=-.45*smooth(571,588,f)*(1-smooth(601,619,f));
    const fill=id==='gancho'?p: smooth(235,318,f);
    overflow.loaves.forEach((loaf,i)=>{loaf.visible=!fixed && i<(filled?8:3+5*fill);});
    order.loaves.forEach((loaf,i)=>{loaf.visible=i<(id==='gancho'?5+3*p:6)+(f>=859?1:0)+(f>=870?1:0);});
    stock.forEach((loaf,i)=>{loaf.visible=i<5+7*shift-(f>=821?2:0);});
    order.bag.visible=!['audio','engano'].includes(id);
    overflow.bag.visible=order.bag.visible;
    label.visible=!fixed;
    corrected.visible=fixed;
    phone.visible=['audio','engano','replay','confirma'].includes(id);
    transfer.forEach(loaf=>{loaf.visible=false;});

    let cam=v(.28,1.9,-.04);
    let target=v(.07,1.43,-1.87);
    let wp:Pose={},bp:Pose={},cp:Pose={};
    let workerFace='blank';
    const breathing=.014*Math.sin(f*.076);
    const carry=(i:number,from:T.Vector3,to:T.Vector3,start:number,finish:number,height:number) => {
      if(f<start||f>=finish)return;
      const progress=smooth(start,finish,f);
      transfer[i].visible=true;
      transfer[i].position.copy(from).lerp(to,progress);
      transfer[i].position.y+=height*Math.sin(progress*Math.PI);
      transfer[i].rotation.set(.1,.7*progress,1.05*progress);
    };
    switch(id){
      case 'gancho':
      case 'pressa': {
        cam=id==='gancho'?v(.04,2.06,1.06-.10*p):v(.62,2.03,.42-.14*p);
        target=v(-.07,1.42,-1.76);
        const base=id==='gancho'?0:228;
        const cycle=(f-base)%24;
        const reach=smooth(0,7,cycle)*(1-smooth(15,23,cycle));
        wp={'L.shoulderPitch':56+23*reach,'L.shoulderRoll':4-18*reach,
          'R.shoulderPitch':56+6*reach,'R.shoulderRoll':-9,headYaw:18-21*reach,headPitch:16};
        workerFace='dotSmile';
        if(f>=base) {
          carry(0,v(.78,1.22,-1.36),v(.35,1.5,-1.24),f-cycle+3,f-cycle+18,.18);
          if(id==='gancho')carry(1,v(.48,1.27,-1.4),v(-.22,1.5,-1.20),12,31,.13);
        }
        break;
      }
      case 'audio':
      case 'engano': {
        cam=id==='audio'?v(-.53,1.92,-.25-.13*p):v(.31,1.92,-.53-.1*p);
        target=v(-.12,1.48,-2.04);
        const lift=id==='audio'?smooth(42,67,f):1;
        wp={'R.shoulderPitch':51+48*lift,'R.shoulderRoll':-13,headYaw:-13,headPitch:18-11*lift,
          headRoll:-5*(1-smooth(163,178,f))};
        workerFace=f>=168?'dotSmile':'blank';
        break;
      }
      case 'replay': {
        cam=v(.03-.10*p,1.97,.62-.18*p);
        // The open entrance frames both faces from the customer side.
        target=v(-.48,1.48,-2.12);
        const listen=smooth(338,362,f), glance=smooth(391,413,f);
        bp={'L.shoulderPitch':45+46*listen,'L.shoulderRoll':-10,headYaw:12*glance,headPitch:11*listen};
        wp={headYaw:-36+18*glance,headPitch:17-12*glance,'L.shoulderPitch':53-29*listen,headRoll:-5};
        workerFace=f>=384?'worried':'blank';
        break;
      }
      case 'confirma': {
        cam=v(-.57,1.88,-.37-.15*p);
        target=v(-.12,1.52,-2.04);
        wp={'R.shoulderPitch':83+14*smooth(458,481,f),'R.shoulderRoll':-12,
          headYaw:-15,headPitch:14-8*smooth(540,559,f)};
        workerFace=f>=544?'dotSmile':'worried';
        break;
      }
      case 'balcao': {
        cam=v(.73,2.18,.54-.14*p);
        target=v(.28,1.46,-1.56);
        wp={'L.shoulderPitch':62+21*smooth(568,587,f)-35*smooth(604,621,f),
          'L.shoulderRoll':2,headYaw:24,headPitch:22};
        carry(0,v(.37,1.51,-1.22),v(.72,1.28,-1.37),574,600,.16);
        carry(1,v(.41,1.47,-1.23),v(.86,1.31,-1.33),580,608,.19);
        break;
      }
      case 'retirada': {
        cam=v(-.33+.07*p,2.03,1.64-.14*p);
        target=v(.34,1.52,-1.50);
        worker.root.rotation.y=.38;
        const request=smooth(686,707,f)*(1-smooth(728,744,f));
        cp={'R.shoulderPitch':34+45*request,'R.shoulderRoll':-8,headYaw:-6,headPitch:-3*request};
        wp={headYaw:30,headPitch:2-4*request,'R.shoulderPitch':29};
        workerFace='dotSmile';
        break;
      }
      case 'olhar': {
        cam=v(.53,2.02,.25-.11*p);
        target=v(.13,1.47,-1.68);
        const down=smooth(750,775,f);
        wp={headYaw:31-11*down,headPitch:2+23*down,'L.shoulderPitch':18+37*down};
        break;
      }
      case 'reacao': {
        cam=v(.03+.05*p,2.06,1.24-.12*p);
        target=v(.24,1.49,-1.62);
        worker.root.rotation.y=.17;
        const serve=smooth(808,831,f)*(1-smooth(850,874,f));
        const up=smooth(862,884,f);
        wp={headYaw:23+6*up,headPitch:19*(1-up),'L.shoulderPitch':37+53*serve,'L.shoulderRoll':3-17*serve};
        cp={headYaw:-5,headPitch:4,'R.shoulderPitch':31+26*up};
        workerFace=f>=834?'smug':'dotSmile';
        carry(0,v(.62,1.34,-1.36),v(-.35,1.51,-1.12),818,859,.27);
        carry(1,v(.81,1.35,-1.40),v(-.36,1.51,-1.12),832,870,.23);
        break;
      }
    }
    worker.setPose({...wp,rootY:breathing});
    boss.setPose(bp);
    customer.setPose(cp);
    const talking=(ranges:number[][]|undefined)=>ranges?.some(([a,b])=>clock>=a&&clock<b);
    const mouth= Math.floor(clock)%7<3?'smallD':'o';
    worker.setExpression(workerFace,{blink:(f+57)%117<3,mouth:talking(dialogue?.worker)?mouth:undefined,
      look:[replay?-.041:.033, id==='olhar'||id==='gancho'?.034:0]});
    boss.setExpression('blank',{blink:(f+23)%94<3,look:[.032,.025]});
    customer.setExpression('dotSmile',{blink:(f+6)%85<3,mouth:talking(dialogue?.customer)?mouth:undefined,look:[-.027,0]});
    if(phone.visible){
      hands[replay?2:0].getWorldPosition(hand);
      phone.position.copy(hand);
      phone.position.y+=.08;
      phone.rotation.set(-.28,.04,replay?-.21:.15);
    }
    camera.position.copy(cam);
    camera.lookAt(target);
    renderer.render(scene,camera);
  }
  return {draw,dispose:()=>{sun.shadow.dispose();renderer.dispose();}};
}

