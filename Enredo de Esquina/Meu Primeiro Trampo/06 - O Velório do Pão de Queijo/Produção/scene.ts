import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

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
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.00;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(47,width/height,.05,85);
  const ambient=new T.HemisphereLight(0xfff2de,0x83797f,2.2);scene.add(ambient);
  const sun=new T.DirectionalLight(0xffdab0,2.35);sun.position.set(-4,7,5);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,far:28});scene.add(sun);
  const fill=new T.DirectionalLight(0xc9e7ff,1.12);fill.position.set(5,3,3);scene.add(fill);
  const shopLight=new T.PointLight(0xffc985,4,10,1.45);shopLight.position.set(-.8,2.75,-1.6);scene.add(shopLight);
  const shop=new T.Group(); scene.add(shop);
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


  // The break counter and the oven share the bakery's warm wood and green trim.
  box(shop,palette.green,-1.98,.53,-1.17,1.45,1.06,.72);
  box(shop,palette.wood,-1.98,1.09,-1.17,1.59,.12,.83);
  const cup=new T.Mesh(new T.CylinderGeometry(.082,.063,.14,12),new T.MeshStandardMaterial({color:0xeee1c5}));
  cup.position.set(-1.6,1.22,-.94);
  shop.add(cup);
  box(shop,0x593e2e,-1.6,1.289,-.94,.092,.005,.092);
  box(shop,0x596361,.74,.18,-2.65,1.21,.36,.86);

  const tile = (row:number, col:number) => [0xa78b69,0xb19776,0xbba07e,0xc2a586][(row*7+col*11)%4];
  for (let row=0;row<8;row++) for(let col=0;col<13;col++){
    box(shop,tile(row,col),(col-6)*.59,-.020,-.23-row*.55,.58,.05,.54);
  }
  const colleague=character('#8b553d','curly','#302221','#bd8e55','#45433d');
  colleague.root.scale.setScalar(.36);
  scene.add(colleague.root);
  box(colleague.root,0x416158,0,2.86,.522,1.34,1.53,.048);

  function cheese(parent:T.Object3D, x:number, y:number, z:number, size=1){
    const roll=new T.Group();
    const crust=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshStandardMaterial({
      color:0xf8b345,roughness:.84,flatShading:true
    }));
    crust.scale.set(.145,.111,.137);
    crust.castShadow=true;
    roll.add(crust);
    for(const [dx,dy,dz,r] of [[-.069,.085,.036,.022],[.063,.079,.055,.028],[.028,.107,-.027,.021],[-.04,.086,-.07,.017],[.109,.029,-.046,.017]]){
      const fleck=new T.Mesh(new T.IcosahedronGeometry(r,0),new T.MeshStandardMaterial({color:0xa96427}));
      fleck.position.set(dx,dy,dz);
      fleck.scale.y=.34;
      roll.add(fleck);
    }
    roll.position.set(x,y,z);
    roll.scale.setScalar(size);
    parent.add(roll);
    return roll;
  }
  const last=cheese(scene,0,0,0);
  const plate=new T.Group();
  box(plate,0x59615b,0,0,0,.46,.035,.39);
  for(const dx of [-.22,.22]) box(plate,0x7f8981,dx,.024,0,.025,.028,.39);
  scene.add(plate);

  const oven=new T.Group();
  oven.position.set(.74,0,-2.65);
  scene.add(oven);
  box(oven,0x646e69,0,1.01,-.11,1.26,1.26,.67);
  const lining=box(oven,0x67402b,0,1.11,.225,1.07,.67,.025);
  lining.material.emissive.setHex(0xd55815);
  lining.material.emissiveIntensity=.27;
  box(oven,0x474c48,0,1.55,.31,1.26,.22,.24);
  lettering(oven,'FORNO','',-.23,1.55,.438,.40,.105);
  const pilot=box(oven,0xfca043,.48,1.55,.44,.073,.048,.034);
  pilot.material.emissive.setHex(0xff7714);
  const panel=new T.Group();
  oven.add(panel);
  panel.position.set(0,.77,.446);
  const pane=new T.Mesh(new T.PlaneGeometry(1.07,.58),new T.MeshBasicMaterial({
    color:0x65371b,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide
  }));
  pane.position.set(0,.332,.009);
  panel.add(pane);
  for(const x of [-.56,.56]) box(panel,0x414946,x,.332,0,.106,.67,.08);
  for(const y of [.035,.65]) box(panel,0x414946,0,y,0,1.15,.088,.08);
  box(panel,0xc9bc9b,0,.626,.088,.93,.043,.108);
  const batch=new T.Group();
  oven.add(batch);
  const baking=box(batch,0x4a4d45,0,0,0,1.02,.034,.45);
  baking.material.metalness=.35;
  for(const [row,z] of [0,-.15,.15].entries()) for(const x of [-.36,-.12,.12,.36]){
    if(row===2&&Math.abs(x)<.2)continue;
    cheese(batch,x,.095,z,.72);
  }
  const selected=cheese(batch,.12,.095,.15,.72);
  const heat=new T.PointLight(0xffa053,1.8,1.7,2);
  heat.position.set(0,1.22,.34);
  oven.add(heat);

  const bin=new T.Group();
  bin.position.set(1.82,0,-.91);
  scene.add(bin);
  box(bin,0x203f38,0,.12,0,.62,.23,.60);
  for(const x of [-.29,.29]) box(bin,0x315b50,x,.33,0,.066,.67,.62);
  for(const z of [-.29,.29]) box(bin,0x315b50,0,.33,z,.61,.67,.067);
  const scoop=new T.Group();
  scene.add(scoop);
  box(scoop,0x344b4d,0,0,0,.52,.035,.48);
  box(scoop,0x526e70,0,.075,-.225,.52,.15,.045);
  for(const x of [-.247,.247])box(scoop,0x526e70,x,.047,0,.037,.09,.46);
  const pole=box(scoop,0x987554,0,.43,-.26,.055,.85,.055);
  pole.rotation.x=-.17;

  const workerHand=worker.handAnchor('L');

  const held=v(0,0,0);
  const turn=(actor:Avatar,x:number,z:number)=>{actor.root.rotation.y=Math.atan2(x-actor.root.position.x,z-actor.root.position.z);};
  const place=(actor:Avatar,x:number,z:number)=>actor.root.position.set(x,0,z);
  const tilt=(t:number)=>smooth(674,695,t);
  function draw(f:number,speech:{startMs:number;endMs:number}[][]){
    const flash=f>=150&&f<417;
    const discard=smooth(507,523,f);
    const arrive=smooth(673,710,f);
    const serving=smooth(727,754,f);
    const choosing=smooth(824,857,f);
    const lift=smooth(860,884,f);
    const reach=smooth(300,325,f);
    const flinch=smooth(391,398,f)*(1-smooth(402,419,f));
    const pause=f<150||(f>=417&&f<440);
    const ovenTurn=smooth(685,704,f);
    const drop=Math.max(0,Math.min(1,(f-375)/17));
    const bounce=Math.max(0,1-(f-392)/15);
    const rollAway=smooth(375,407,f);
    const liftScoop=smooth(467,484,f);
    const carry=smooth(477,506,f);
    const speak=(line:number)=>speech[line]?.some(w=>f/30*1000>=w.startMs&&f/30*1000<w.endMs);
    const mouth=(['smallD','o',undefined] as const)[Math.floor(f/3)%3];

    place(worker,flash?-1.02:lerp(-1.42,.36,smooth(792,826,f)),flash?-1.46:lerp(-1.42,-1.10,smooth(792,826,f)));
    place(boss,lerp(lerp(-.05,1.19,arrive),1.60,smooth(775,810,f)),lerp(lerp(-1.84,-1.70,arrive),-2.61,smooth(775,810,f)));
    place(colleague,lerp(-.53,1.41,carry),lerp(-.38,-.35,carry));
    fixture.visible=!(f<150||(f>=417&&f<550)||(f>=642&&f<699));
    worker.root.visible=!(f>=417&&f<550);
    boss.root.visible=!flash&&!(f>=417&&f<550);
    colleague.root.visible=!flash&&!(f>=550&&f<642)&&f<699;
    turn(worker,flash?-1.66:lerp(-1.02,.60,smooth(790,820,f)),flash?-.89:lerp(-1.04,-1.88,smooth(790,820,f)));
    turn(boss,lerp(-1.02,.69,ovenTurn),lerp(-1.04,-2.14,ovenTurn));
    turn(colleague,lerp(-1.04,1.83,carry),lerp(-1.04,-.91,carry));
    worker.setPose({
      'L.shoulderPitch':flash?reach*(76+12*smooth(357,374,f))*(1-.8*flinch):
        32*smooth(561,575,f)*(1-smooth(609,630,f))+choosing*(65+17*lift),
      'L.shoulderRoll':flash?12*reach:6*choosing,
      'R.shoulderPitch':flash?18*reach:17*choosing,
      'L.hipPitch':f>792&&f<826?17*Math.sin((f-792)*.35):0,
      'R.hipPitch':f>792&&f<826?-17*Math.sin((f-792)*.35):0,
      headPitch:(pause?26:flash?15+20*flinch:14+11*choosing)-10*ovenTurn,
      headYaw:12*Math.sin(f*.017)*(pause?0:1),
      torsoPitch:flash?8*reach-10*flinch:10*choosing,
    });
    worker.setExpression(flash&&f>376?'worried':'blank',{
      mouth:speak(3)?mouth:undefined,
      blink:[39,283,412,590,653,818,886].some(t=>f>=t&&f<t+3),
    });
    boss.setPose({
      headPitch:pause?23:17-19*ovenTurn,
      headYaw:41*smooth(743,754,f),
      'R.shoulderPitch':(79+7*arrive)*smooth(702,716,f)*(1-smooth(753,775,f)),
      'R.hipPitch':arrive>0&&arrive<1?16*Math.sin((f-673)*.27):0,
      'L.hipPitch':arrive>0&&arrive<1?-16*Math.sin((f-673)*.27):0,
    });
    boss.setExpression('blank',{mouth:speak(4)?mouth:undefined,blink:f>=783&&f<786});
    colleague.setPose({
      headPitch:31-15*liftScoop,
      'R.shoulderPitch':43*smooth(438,455,f)+33*liftScoop,
      torsoPitch:21*smooth(438,457,f)*(1-liftScoop),
      'L.hipPitch':carry>0&&carry<1?22*Math.sin((f-477)*.45):0,
      'R.hipPitch':carry>0&&carry<1?-22*Math.sin((f-477)*.45):0,
    });
    colleague.setExpression('blank',{blink:f>=102&&f<105});

    plate.visible=flash;
    plate.position.set(-1.38+.16*rollAway,1.161,-.79-.006*rollAway);
    plate.rotation.y=.07+.45*rollAway;
    cup.position.set(-1.64,1.22,-.95);
    const floorX=-1.03, floorZ=-1.03;
    const scoopIn=smooth(440,463,f);
    scoop.position.set(lerp(lerp(-.07,floorX,scoopIn),1.82,carry),.035+.79*liftScoop,
      lerp(lerp(-.70,floorZ+.04,scoopIn),-.92,carry));
    scoop.rotation.set(1.08*discard,-1.26*(1-carry),0);
    scoop.visible=f>=432&&f<544;

    last.visible=f<524;
    last.position.set(floorX,.107,floorZ);
    last.rotation.set(0,0,0);
    if(flash){
      last.position.set(lerp(-1.38,floorX,rollAway),
        1.293-1.186*drop*drop+(f>=392?.14*bounce*Math.abs(Math.sin((f-392)*.37)):0),
        lerp(-.79,floorZ,rollAway));
      last.rotation.z=-2.4*rollAway;
    }else if(f>=463){
      const center=scoop.localToWorld(v(0,.103,.045));
      last.position.copy(center);
      last.position.y+=discard*(.83*(1-discard)-.69*discard);
      last.position.z+=.09*discard;
      last.rotation.x=2.4*discard;
    }

    const opening=smooth(709,731,f);
    panel.rotation.x=1.53*opening;
    batch.position.set(0,lerp(1.025,.94,opening),lerp(.14,1.03,serving));
    pilot.material.emissiveIntensity=.88+.12*Math.sin(f*.045)+1.1*(tilt(f)-smooth(695,714,f));
    heat.intensity=1.8+.18*Math.sin(f*.086);
    selected.position.set(.12,.095,.15);
    if(lift>0){
      workerHand.getWorldPosition(held);
      batch.worldToLocal(held);
      selected.position.lerp(held.add(v(.06,.10,.075)),lift);
    }

    let cam=v(-.77,5.23,-1.05), target=v(-.77,.08,-1.12);
    if(f>=150&&f<195){
      cam=v(.74,1.43,-.91);target=v(.74,1.22,-2.25);
    }else if(f>=195&&f<315){
      cam=v(-.94,1.73,-.10);target=v(-1.53,1.26,-.94);
    }else if(f>=315&&f<417){
      cam=v(-.76,lerp(2.31,1.54,smooth(375,404,f)),.28);target=v(lerp(-1.44,-1.05,smooth(375,405,f)),lerp(1.19,.19,smooth(375,404,f)),-.93);
    }else if(f>=417&&f<476){
      cam=v(-.76,3.20,-.94);target=v(-.79,.13,-1.06);
    }else if(f>=476&&f<550){
      cam=v(lerp(-.50,1.69,smooth(476,506,f)),2.94,-1.29);target=v(lerp(-.73,1.70,smooth(476,506,f)),.60,-.89);
    }else if(f>=550&&f<642){
      cam=v(-.18,1.63,-.72);target=v(-1.39,1.47,-1.41);
    }else if(f>=642&&f<699){
      cam=v(-.76,5.12,-1.03);target=v(-.76,.10,-1.16);
    }else if(f>=699&&f<794){
      cam=v(-.39,1.74,-.71);target=v(.88,1.23,-2.02);
    }else if(f>=794){
      cam=v(1.62,2.22,-.66);target=v(.56,1.31,-1.81);
    }
    camera.position.copy(cam);
    camera.lookAt(target);
    renderer.render(scene,camera);
  }
  return {draw,dispose:()=>{
    scene.traverse(node=>{
      if(!(node instanceof T.Mesh))return;
      node.geometry.dispose();
      for(const material of Array.isArray(node.material)?node.material:[node.material]){
        material.map?.dispose();
        material.dispose();
      }
    });
    renderer.dispose();
  }};
}




