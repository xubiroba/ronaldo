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
  const backWall=box(shop,palette.cream,0,1.67,-4.43,7.5,3.4,.18);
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

  const bus=new T.Group();scene.add(bus);
  box(bus,0xd6c6b1,0,-.07,0,30,.14,8);
  box(bus,0x88838a,0,-.18,6,30,.22,5);
  box(bus,0x3b5357,0,2.55,-.55,3.45,.14,1.15);
  for (const x of [-1.54,1.54]) box(bus,0x49686b,x,1.25,-.8,.1,2.5,.1);
  box(bus,0x8ea391,0,1.54,-.86,2.99,1.63,.05);
  for(let i=0;i<5;i++) box(bus,0x75928a,i*.58-1.17,1.53,-.82,.013,1.62,.02);
  box(bus,0x81523c,0,.51,-.5,2.05,.13,.62);
  for(const x of [-.8,.8]) box(bus,0x384747,x,.23,-.53,.12,.48,.42);
  box(bus,0x476f73,-1.23,1.31,.03,.07,2.63,.07);
  lettering(bus,'PONTO','ÔNIBUS',-1.23,2.37,.10,.78,.37,'#32646d');
  for(let i=0;i<8;i++){
    const x=(i-4)*2.1;
    box(bus,i%2?0x8f8b83:0xaca296,x,1.7,-3.2,1.91,3.4,1.2);
    box(bus,0x5c6b72,x,2.76,-2.57,1.10,.65,.08);
  }

  const boss=character('#bd825d','sidePart','#3b322d','#ece1bf','#594745');
  const worker=character('#bd805c','curly','#2f282c','#4f847d','#343f55');
  const customer=character('#daa382','bun','#d2c9b9','#9f6881','#53465c','#b7839b');
  for(const a of [boss,worker,customer]){a.root.scale.setScalar(.36);scene.add(a.root);}
  box(boss.root,0x876649,0,2.86,.522,1.34,1.53,.048);
  box(boss.root,0xa58662,0,2.55,.558,.65,.46,.04);
  box(worker.root,0xe9d3a3,-.54,3.54,.53,.49,.23,.04);

  const key=new T.Group();scene.add(key);
  const keyRing=new T.Mesh(new T.TorusGeometry(.063,.019,8,22),new T.MeshStandardMaterial({color:palette.brass,metalness:.44,roughness:.34}));
  key.add(keyRing);
  box(key,palette.brass,0,-.123,0,.035,.14,.028);
  box(key,palette.brass,.025,-.185,0,.071,.028,.028);
  box(key,palette.brass,.018,-.145,0,.045,.023,.028);
  const tag=box(key,0xc45e42,-.053,-.053,.01,.068,.084,.023);tag.rotation.z=-.24;
  const heldBread=bread(scene,0,0,0,1.16);
  const phone=box(scene,0x263341,0,0,0,.155,.246,.061);
  box(phone,0x80b2b7,0,0,.032,.12,.205,.007);
  const bag=new T.Group();scene.add(bag);
  box(bag,0xb68956,0,-.09,0,.38,.37,.22);
  box(bag,0x694c35,0,.104,0,.38,.022,.22);
  for(let i=0;i<6;i++){
    const loaf=bread(bag,.115*(i%3-1),.133+(i%2)*.018,.10*(Math.floor(i/3)-.5),.71);
    loaf.rotation.z=(i-2.5)*.13+1.25;loaf.scale.x*=1.27;
  }
  const bHand=boss.handAnchor('L'), wHand=worker.handAnchor('R'), cHand=customer.handAnchor('R');
  const right=v(0,0,0);
  function anchor(o:T.Object3D,a:T.Object3D,dy=0){
    a.getWorldPosition(o.position);o.position.y+=dy;
  }
  function walk(progress:number, power=29) {
    const stride=Math.sin(progress*2*Math.PI);
    return {'L.hipPitch':stride*power,'R.hipPitch':-stride*power,'L.shoulderPitch':-stride*power*.44,
      'R.shoulderPitch':stride*power*.44,rootY:Math.abs(stride)*.12};
  }
  const speak=(frame:number,ranges:number[][])=>ranges.some(([a,b])=>frame>=a&&frame<b);
  function draw(f:number, dialogue?:{boss:number[][];worker:number[][]},clock=f) {
    const shot=shots.find(s=>f>=s.from&&f<s.to)!;
    const p=(f-shot.from)/(shot.to-shot.from-1);
    const atBus=shot.id==='ponto'||shot.id==='telefone';
    const dusk=f>=379||f<39;
    scene.background=new T.Color(dusk?0x7f8caa:0xb4cfda);
    scene.fog=new T.FogExp2(dusk?0x9199b1:0xb8d0d9,.025);
    shop.visible=!atBus;bus.visible=atBus;
    sun.intensity=dusk?.62:2.25;ambient.intensity=dusk?1.26:2.12;fill.intensity=dusk?1.49:.91; backWall.material.color.setHex(dusk?0x9d9079:palette.cream);
    shopLight.intensity=dusk?3.8:19;fixture.material.emissiveIntensity=dusk?0:.72;
    switchLever.rotation.x=dusk?.23:-.23;
    boss.root.visible=worker.root.visible=true;
    customer.root.visible=false;bag.visible=false;key.visible=true;heldBread.visible=false;phone.visible=false;
    door.rotation.y=0;key.rotation.set(0,0,.12);
    boss.root.position.set(-.48,0,-.76);boss.root.rotation.y=.54;
    worker.root.position.set(.87,0,1.0);worker.root.rotation.y=-.93;
    let bp:Record<string,number>={}, wp:Record<string,number>={}, cp:Record<string,number>={};
    let bFace='blank',wFace='blank';
    let cam=v(.25,1.7,5.7), target=v(.19,1.28,.1);
    switch(shot.id){
      case 'gancho':
      case 'retorno':
      case 'oferta': {
        cam=v(1.08-.12*p,1.77,5.27-.13*p);target=v(.24,1.34,.10);
        if(shot.id==='retorno') {
          const arrive=smooth(691,725,f);
          worker.root.position.set(lerp(1.68,.87,arrive),0,lerp(2.1,1,arrive));
          wp=arrive<1?walk((f-691)/15,20):{};
        }
        heldBread.visible=true;
        const bite=shot.id==='oferta'?0: .5+.5*Math.cos((f-(shot.id==='gancho'?0:750))*.11);
        const offer=smooth(798,822,f)*(1-smooth(838,848,f)*.16);
        bp={'L.shoulderPitch':lerp(60+27*bite,85,offer),'L.shoulderRoll':-8-7*bite,headPitch:6*bite,headYaw:12};
        wp={...wp,'R.shoulderPitch':40+6*smooth(865,898,f),'R.shoulderRoll':12,headYaw:-9,headPitch:3-6*smooth(840,853,f)};
        if(shot.id==='gancho') wp['R.shoulderPitch']=54;
        if(shot.id==='oferta') wp['R.shoulderPitch']=17+31*smooth(871,897,f);
        bFace=shot.id==='oferta'?'smug':'blank';wFace=shot.id==='oferta'&&f>=840?'dotSmile':'worried';
        break;
      }
      case 'entrega': {
        cam=v(2.1-.11*p,1.91,4.27-.25*p);target=v(.14,1.30,-.62);
        door.rotation.y=1.47;
        boss.root.position.set(-.6,0,-.67);boss.root.rotation.y=.89;
        worker.root.position.set(.6,0,-.14);worker.root.rotation.y=-1.04;
        const reach=smooth(77,103,f), release=smooth(111,125,f);
        bp={'L.shoulderPitch':75*reach-59*release,'L.shoulderRoll':-8*reach,headYaw:-8,headPitch:6*reach};
        wp={'R.shoulderPitch':73*reach-28*release,'R.shoulderRoll':-7*reach,headYaw:7,headPitch:10*reach-10*smooth(110,126,f)};
        wFace='dotSmile';break;
      }
      case 'cliente': {
        door.rotation.y=1.47;
        cam=v(2.4+.31*p,1.84,5.74+.15*p);target=v(.43+.38*p,1.19,.01);
        boss.root.visible=false;
        worker.root.position.set(-.59,0,-.73);worker.root.rotation.y=.58;
        customer.root.visible=true;bag.visible=true;
        customer.root.position.set(.42+.78*smooth(250,300,f),0,-.66+2.05*p);
        customer.root.rotation.y=.10+.84*smooth(263,299,f);
        cp={...walk(p*2.3,25),'R.shoulderPitch':61,'R.shoulderRoll':-9};
        break;
      }
      case 'esquina': {
        door.rotation.y=1.47;
        cam=v(1.83+3.33*p,2.02,6.20);target=v(1.69+3.37*p,1.22,.54);
        boss.root.visible=false;
        worker.root.position.set(.64,0,.37);worker.root.rotation.y=1.32;
        customer.root.visible=true;bag.visible=true;
        customer.root.position.set(1.2+4.01*p,0,1.39-2.6*smooth(330,358,f));
        customer.root.rotation.y=.84+1.83*smooth(322,358,f);
        cp={...walk(2.3+p*3.7,29),'R.shoulderPitch':61,'R.shoulderRoll':-9};
        break;
      }
      case 'luz': {
        door.rotation.y=1.47;
        cam=v(3.07,1.62,3.80-.13*p);target=v(1.43,1.28,.14);
        boss.root.visible=false;
        worker.root.position.set(2,0,.40);worker.root.rotation.y=-1.96;
        wp={'L.shoulderPitch':77*smooth(362,379,f)-22*smooth(382,391,f),'L.shoulderRoll':-8,headYaw:8,headPitch:10};
        break;
      }
      case 'fechadura': {
        const closing=smooth(392,413,f),turn=smooth(428,441,f);
        door.rotation.y=1.47*(1-closing);
        cam=v(2.02,1.25,2.52-.18*p);target=v(1.36,1.17,.15);
        boss.root.visible=false;
        worker.root.position.set(1.95,0,.33);worker.root.rotation.y=-1.52;
        wp={'R.shoulderPitch':47+35*closing,'R.shoulderRoll':-13,headPitch:16};
        key.rotation.z=.08+1.43*turn;
        break;
      }
      case 'ponto':
      case 'telefone': {
        cam=shot.id==='ponto'?v(1.65-.2*p,1.77,5.28-.24*p):v(1.39-.08*p,1.79,3.66-.08*p);
        target=v(shot.id==='ponto'?-.23:.13,shot.id==='ponto'?1.23:1.34,.05);
        boss.root.visible=false;key.visible=false;phone.visible=f>=490;
        worker.root.position.set(.16,0,.32);worker.root.rotation.y=.38;
        const lift=smooth(508,538,f);
        wp={'R.shoulderPitch':lerp(49,116,lift),'R.shoulderRoll':-15*lift,headPitch:13*(1-lift),headYaw:5-11*smooth(657,690,f)};
        wFace=f>=658?'worried':'blank';
        break;
      }
    }
    const bTalk=speak(clock,dialogue?.boss??[[150,213],[808,835],[875,900]]);
    const wTalk=speak(clock,dialogue?.worker??[[592,618],[846,866]]);
    const mouth=(f:number)=>f%7<3?'smallD':'o';
    boss.setPose(bp);boss.setExpression(bFace,{blink:(f+23)%94<3,mouth:bTalk?mouth(clock):heldBread.visible&&f%15<6?'o':undefined,look:[.025,0]});
    worker.setPose(wp);worker.setExpression(wFace,{blink:(f+57)%117<3,mouth:wTalk?mouth(clock):undefined,look:[-.03,.01]});
    customer.setPose(cp);customer.setExpression('dotSmile',{blink:(f+6)%85<3});
    if(shot.id==='entrega'){
      anchor(key,bHand,-.065);wHand.getWorldPosition(right);right.y-=.065;
      key.position.lerp(right,smooth(103,112,f));
    }else if(shot.id==='fechadura'){
      anchor(key,wHand,-.06); key.position.lerp(v(1.107,.998,.155),smooth(414,426,f));
    }else anchor(key,wHand,-.051);
    anchor(heldBread,bHand,.075);
    if(heldBread.visible){
      const bite=(shot.id==='oferta'?0:(.5+.5*Math.cos((f-(shot.id==='gancho'?0:750))*.11)));
      heldBread.position.lerp(v(boss.root.position.x+.10,1.56,boss.root.position.z+.29),bite*.77);
      heldBread.position.y+=.12*smooth(798,822,f); heldBread.position.x-=.10*smooth(798,822,f); heldBread.rotation.set(.05,.26,.13);
    }
    anchor(bag,cHand,-.08);bag.rotation.y=customer.root.rotation.y;
    anchor(phone,wHand,.05);
    phone.position.lerp(v(-.036,1.61,.53),smooth(508,538,f));phone.rotation.set(-.15,.38,-.18);
    camera.position.copy(cam);camera.lookAt(target);renderer.render(scene,camera);
  }
  return {draw,dispose:()=>renderer.dispose()};
}




