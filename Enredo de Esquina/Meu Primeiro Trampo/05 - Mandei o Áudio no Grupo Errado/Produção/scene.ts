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

  const phone=new T.Group();scene.add(phone);
  const body=box(phone,0x17272b,0,0,0,.276,.444,.036);
  body.castShadow=false;
  box(phone,0x859d96,0,0,-.023,.248,.416,.014);
  box(phone,0x233a3e,-.082,.147,-.034,.060,.073,.012);
  box(phone,0x758985,-.082,.154,-.043,.026,.028,.012);
  const display=document.createElement('canvas');
  display.width=540;display.height=900;
  const g=display.getContext('2d')!;
  const map=new T.CanvasTexture(display);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const displayMat=new T.MeshBasicMaterial({map,toneMapped:false});
  const screen=new T.Mesh(new T.PlaneGeometry(.253,.421),displayMat);
  screen.position.z=.020;
  phone.add(screen);

  function rounded(x:number,y:number,width:number,height:number,color:string,r=23){
    g.fillStyle=color;
    g.beginPath();g.roundRect(x,y,width,height,r);g.fill();
  }
  function type(text:string,x:number,y:number,size:number,color:string,weight=700){
    g.fillStyle=color;g.font=weight+' '+size+'px Arial';g.fillText(text,x,y);
  }
  function bars(x:number,y:number,color:string,amount:number,spacing=12){
    for(let i=0;i<amount;i++){
      const h=10+(i*23+i*i*9)%46;
      rounded(x+i*spacing,y-h/2,5,h,color,2);
    }
  }
  function triangle(x:number,y:number,color:string){
    g.fillStyle=color;
    g.beginPath();g.moveTo(x,y-15);g.lineTo(x+23,y);g.lineTo(x,y+15);g.closePath();g.fill();
  }
  function audioCard(y:number,author:string,own:boolean,active:boolean,progress:number){
    const x=own?71:28;
    rounded(x,y,441,154,own?'#d7e9df':'#e9dfed');
    type(author,x+24,y+38,31,'#243d46');
    if(active){
      rounded(x+26,y+61,7,28,'#245e5c',2);rounded(x+39,y+61,7,28,'#245e5c',2);
    }else triangle(x+25,y+75,'#245e5c');
    bars(x+65,y+77,'#3d6769',26);
    if(active) bars(x+65,y+77,'#b04d67',Math.max(1,Math.round(progress*26)));
    type(own?'0:03  ·  Enviado':'0:05',x+65,y+133,24,'#304e55');
  }

  function paint(id:string,f:number,cover:boolean){
    const correct=id==='double'&&f>=784;
    const recording=id==='break'||id==='mimic'||(id==='pride'&&f<312);
    const deleting=id==='erase'&&f>=444;
    const incoming=(id==='reply'&&f>=489)||id==='listen';
    const playing=(id==='reply'&&f>=537)||id==='listen';
    g.fillStyle='#f5eddd';g.fillRect(0,0,540,900);
    g.fillStyle='#203841';g.fillRect(0,0,540,224);
    rounded(219,21,102,12,'#749296',8);
    type('FIO',32,76,28,'#b0d7cf',800);
    rounded(32,104,71,71,correct?'#bc7793':'#daaa6b',19);
    type(correct?'L':'P',55,154,40,'#233839',800);
    type(correct?'Léo':'Grupo da Padaria',121,143,43,'#fff7e9',800);
    type(correct?'Conversa direta':'Equipe do turno',122,183,27,'#bad8d1',500);
    const newlySent=correct&&f>=891;
    if((!recording&&!correct)||newlySent){
      audioCard(279,'Você',true,false,0);
      if(incoming)audioCard(469,'Chefe',false,playing,smooth(537,690,f));
      if(deleting){
        rounded(144,469,365,101,'#fffaf0');
        type('Apagar áudio',178,533,38,'#913b4c');
      }
    }
    if(recording||(correct&&!newlySent)) {
      rounded(26,cover?501:546,488,128,recording?'#e9dbe6':'#d7e9df');
      type(recording?'Gravando':'Áudio pronto',65,601,38,'#283e48');
      if(recording)bars(67,639,'#9f5271',10+Math.floor(f/5)%20);
      else bars(67,639,'#497e78',24);
    }
    g.fillStyle='#e2dbc9';g.fillRect(0,751,540,149);
    rounded(34,775,357,82,'#fff9ed',27);
    type('Mensagem',54,829,31,'#536565',500);
    rounded(412,769,91,91,recording?'#a1516a':'#2c6768',21);
    if(recording)rounded(442,801,29,29,'#fff8f0',4);
    else triangle(449,814,'#fff8f0');
    map.needsUpdate=true;
  }

  const wrist=worker.handAnchor('R');
  const phoneArm=wrist.parent!.children.find(child=>child instanceof T.Mesh)!;
  const hand=v(0,0,0);
  const step=(a:number,b:number,c:number,d:number,f:number)=>smooth(a,b,f)*(1-smooth(c,d,f));
  const blink=(f:number,beats:number[])=>beats.some(at=>f>=at&&f<at+3);
  function draw(f:number,cover=false,clock=f,mimic:number[][]=[]){
    const shot=shots.find(s=>f>=s.from&&f<s.to)??shots[shots.length-1];
    const id=shot.id;
    const p=smooth(shot.from,shot.to-1,f);
    const insert=id==='hook'||id==='group'||id==='erase'||id==='reply';
    const secondLook=step(846,856,870,880,f);
    const firstLook=step(790,800,817,827,f);
    const check=firstLook+secondLook;
    const nervous=id==='hook'||id==='gasp'||id==='group'||id==='erase'||id==='reply';
    const breath=Math.sin(f*.116);
    let face=nervous?'worried':'blank';
    worker.root.position.set(.14,0,-1.28);
    worker.root.rotation.y=-.05;
    boss.root.visible=false;
    phone.visible=true;
    let pose:Record<string,number>={'R.shoulderPitch':83+breath,'R.shoulderRoll':-10,
      headPitch:12,headYaw:-16,headRoll:-3,torsoPitch:2};
    let cam=v(-.08,1.77,1.10-.24*p);
    let target=v(-.09,1.47,-1.06);
    let phoneYaw=.34;
    let phoneTilt=-.10;

    if(id==='hook'||id==='gasp'){
      const shock=smooth(39,58,f);
      pose={...pose,'R.shoulderPitch':84-6*shock,'R.shoulderRoll':-8,headPitch:16-7*shock,
        headYaw:-22+12*shock,headRoll:-3+5*shock,torsoPitch:-4*shock};
      face='worried';
      phoneYaw=.23+.83*smooth(53,102,f);
      cam=id==='gasp'?v(-.24,1.76,.86-.13*p):cam;
      target=v(-.19,1.53,-1.02);
    }else if(id==='break'||id==='mimic'||id==='pride'){
      const buildUp=smooth(128,164,f);
      const call=step(180,196,229,252,f);
      const release=smooth(277,309,f);
      worker.root.rotation.y=-.33;
      pose={...pose,'R.shoulderPitch':68+34*buildUp-23*release,'R.shoulderRoll':-13,
        'L.shoulderPitch':42*call,'L.shoulderRoll':13*call,headYaw:-18+26*call,
        headPitch:12-18*call+6*release,headRoll:-5+5*call,torsoPitch:8*call-4*release};
      face=id==='mimic'?'neutralTalk':'bigHappy';
      phoneYaw=2.65;
      if(id==='break'){
        cam=v(-.86-.12*p,1.76,1.41-.22*p);target=v(-.29,1.25,-1.26);
      }else if(id==='mimic'){
        cam=v(-.52,1.76,.58-.15*p);target=v(-.04,1.52,-1.01);
      }else{
        cam=v(.32-.12*p,1.80,.75-.20*p);target=v(-.04,1.49,-1.16);
      }
    }else if(id==='group'||id==='erase'||id==='reply'){
      const press=step(425,440,451,466,f);
      const interrupt=step(488,494,498,508,f);
      pose={...pose,'R.shoulderPitch':81+3*press+3*interrupt,'R.shoulderRoll':-12,
        headPitch:19+3*press-7*interrupt,headYaw:-22,torsoPitch:4};
      phoneYaw=-2.78;
      phoneTilt=.13;
    }else if(id==='listen'){
      const relief=smooth(575,615,f);
      const ovenLook=smooth(642,674,f);
      pose={...pose,'R.shoulderPitch':93-12*ovenLook,headPitch:8-9*ovenLook,
        headYaw:-23+54*ovenLook,headRoll:-8+12*relief,torsoPitch:-1+7*ovenLook};
      face=f<592?'worried':f<661?'dotSmile':'worried';
      phoneYaw=2.35;
      cam=v(-.36+.27*p,1.75,.72-.19*p);
      target=v(-.03,1.56,-1.15);
    }else if(id==='oven'){
      const walk=smooth(697,747,f);
      const turn=smooth(731,759,f);
      const stride=Math.sin(walk*Math.PI*6);
      const swing=stride*(1-turn);
      worker.root.position.set(.14+1.27*walk,.032*Math.abs(swing),-1.28-.32*walk);
      worker.root.rotation.y=1.62+2.37*turn;
      pose={'R.shoulderPitch':61-36*walk,'L.shoulderPitch':-16*swing+72*turn,
        'L.hipPitch':23*swing,'R.hipPitch':-23*swing,torsoPitch:9-5*turn,headYaw:17*turn,headPitch:5+12*turn};
      face='worried';
      phoneYaw=1.95;
      cam=v(.49+.34*walk,1.73,.83-.31*walk);target=v(.81+.38*walk,1.28,-1.89);
    }else{
      const send=step(878,886,891,898,f);
      worker.root.position.set(.18,0,-1.24);
      worker.root.rotation.y=-.10;
      pose={...pose,'R.shoulderPitch':77+7*check+3*send,'R.shoulderRoll':-10,
        headPitch:5+17*check,headYaw:-9-15*check,headRoll:3-7*check};
      face=f<875?'blank':'dotSmile';
      phoneYaw=.27+.40*check;
      cam=v(-.30,1.78,.99-.13*p);target=v(-.20,1.51,-1.05);
    }
    if(cover){
      worker.root.rotation.y=-.06;
      pose={...pose,'R.shoulderPitch':88,'R.shoulderRoll':-10,headYaw:-7,headPitch:5};
      phoneYaw=.15;
      face='worried';
      cam=v(-.29,1.77,.97);
      target=v(-.18,1.49,-1.00);
    }
    worker.setPose(pose);
    const speaking=id==='mimic'&&(mimic.length?mimic.some(([a,b])=>clock>=a&&clock<b):f>=184&&f<244);
    const look:[number,number]=id==='listen'&&f>646?[.049,-.018]:[-.034,.023];
    worker.setExpression(face,{look,blink:!cover&&blink(f,[35,93,132,168,252,301,405,464,542,598,655,766,817,843,877]),
      mouth:speaking?(['smallD','o','smallD',undefined] as const)[Math.floor(clock/3)%4]:cover||(id==='gasp'&&f>57)?'o':undefined});
    wrist.getWorldPosition(hand);
    phone.position.copy(hand).add(v(.030,.140,phoneYaw<1.15?.104:.052));
    phone.rotation.set(phoneTilt,phoneYaw,-.071+.02*breath,'YXZ');
    if(id==='reply')phone.position.x+=.008*Math.sin((f-489)*2.4)*step(489,492,501,508,f);
    if(id==='double'&&f>=887)phone.rotation.y-=.22*smooth(887,899,f);
    if(insert&&!cover){
      const right=id==='hook'?1:-1;
      const distance=id==='hook'?.68-.08*p:id==='erase'?.74-.03*p:id==='reply'?.60+.04*p:.68-.07*p;
      const angle=id==='hook'?.04:-2.94;
      cam=phone.position.clone().add(v(Math.sin(angle)*distance,.115,Math.cos(angle)*distance));
      target=phone.position.clone().add(v(.021*right,.024,0));
      if(id==='erase'){
        // The finger enters only from the lower edge of the insert.
        tap.visible=true;
        tap.position.copy(phone.position).add(v(-.083,-.20+.085*step(425,441,450,467,f),-.053));
        tap.rotation.z=-.19;
      }
    }
    tap.visible=id==='erase';
    phoneArm.visible=cover||!insert||id==='hook';
    readyLight.material.emissiveIntensity=id==='oven'?.75+.45*Math.sin(f*.45):.5;
    glassOven.material.emissiveIntensity=.43+.045*Math.sin(f*.12);
    paint(id,f,cover);
    camera.position.copy(cam);camera.lookAt(target);renderer.render(scene,camera);
  }

  const tap=box(scene,0xbd805c,0,0,0,.067,.136,.069);
  return {draw,dispose:()=>{
    scene.traverse(object=>{
      if(!(object instanceof T.Mesh))return;
      for(let node:T.Object3D|null=object;node;node=node.parent){
        if(node===worker.root||node===boss.root)return;
      }
      object.geometry.dispose();
      const materials=Array.isArray(object.material)?object.material:[object.material];
      for(const material of materials){
        (material as T.MeshBasicMaterial).map?.dispose();
        material.dispose();
      }
    });
    sun.shadow.dispose();
    renderer.dispose();
  }};
}





