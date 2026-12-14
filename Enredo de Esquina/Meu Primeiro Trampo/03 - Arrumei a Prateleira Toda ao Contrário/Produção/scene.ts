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

  // The new grocery bay sits in front of the pilot's bread shelves.
  const rack=new T.Group(); scene.add(rack);
  const center=-.58, back=-2.57, front=-2.12;
  box(rack,0x9b6e48,center,.91,back,1.76,1.76,.058);
  for(const x of [-1.49,.33]) box(rack,palette.green,x,.99,-2.34,.087,1.98,.56);
  for(const y of [.13,.55,1.03,1.56,1.96]){
    box(rack,palette.wood,center,y,-2.31,1.8,.075,.58);
    box(rack,palette.green,center,y,-2.013,1.79,.074,.025);
  }
  lettering(rack,'BISCOITOS','',center,1.966,-1.995,.56,.14);
  for(let i=0;i<6;i++) {
    const x=-1.28+i*.28;
    for(const [y,color] of [[.31,0x927a61],[.74,0xb48d55],[1.74,0x817f57]]) {
      box(rack,color,x,y,-2.31,.238,.26,.19);
      box(rack,0xd1b797,x,y+.033,-2.212,.17,.085,.01);
    }
  }
  const daylight=new T.DirectionalLight(0xffe3c3,.80);
  daylight.position.set(1.8,2.5,.25);scene.add(daylight);
  ambient.intensity=1.75;
  scene.background=new T.Color(0xb4cfda);
  scene.fog=new T.FogExp2(0xb8d0d9,.014);
  fixture.material.emissiveIntensity=.72;
  door.rotation.y=1.47;

  const wrapper=(day:string)=>{
    const canvas=document.createElement('canvas');canvas.width=448;canvas.height=640;
    const g=canvas.getContext('2d')!;
    const grad=g.createLinearGradient(0,0,448,640);
    grad.addColorStop(0,'#d99d45');grad.addColorStop(.48,'#edb866');grad.addColorStop(1,'#c38138');
    g.fillStyle=grad;g.fillRect(0,0,448,640);
    g.fillStyle='#365448';g.fillRect(0,198,448,148);
    g.fillStyle='#f6e8ca';g.textAlign='center';g.font='bold 62px Georgia';g.fillText('BISCOITO',224,277);
    g.font='bold 29px Arial';g.fillText('DE MANTEIGA',224,321);
    g.fillStyle='#805530';g.beginPath();g.ellipse(224,468,105,96,-.2,0,Math.PI*2);g.fill();
    g.fillStyle='#e7b767';g.beginPath();g.ellipse(224,456,102,85,-.2,0,Math.PI*2);g.fill();
    for(const [x,y] of [[171,445],[225,416],[277,449],[206,486],[253,496]]) {
      g.fillStyle='#ad7741';g.beginPath();g.ellipse(x,y,9,7,.3,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#fdf1d7';g.fillRect(41,56,366,125);
    g.fillStyle='#403b33';g.font='bold 23px Arial';g.fillText('VÁLIDO ATÉ',224,91);
    g.font='bold 65px Arial';g.fillText(day,224,157);
    g.strokeStyle='#92632e';g.lineWidth=4;
    for(let i=0;i<5;i++){
      g.beginPath();g.moveTo(0,10+i*6);g.lineTo(448,10+i*6);
      g.moveTo(0,604+i*6);g.lineTo(448,604+i*6);g.stroke();
    }
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
    return new T.MeshBasicMaterial({map:texture,toneMapped:false});
  };
  const thursday=wrapper('QUINTA'), saturday=wrapper('SÁBADO');
  const packs=Array.from({length:8},(_,index)=>{
    const group=new T.Group();scene.add(group);
    box(group,0xbc873e,0,0,0,.255,.365,.117);
    const face=new T.Mesh(new T.PlaneGeometry(.255,.365),index<4?saturday:thursday);
    face.position.z=.06;group.add(face);
    for(const y of [-.19,.19]) box(group,0xc88c42,0,y,0,.259,.023,.101);
    return {group,face,x:-1.29+(index%4)*.398,rear:index>=4};
  });

  const phone=box(scene,0x263341,0,0,0,.15,.235,.056);
  box(phone,0x87aaa4,0,0,-.032,.121,.194,.01);
  box(phone,0x192527,-.041,.073,.031,.044,.05,.012);
  box(phone,0x9aab9e,-.043,.079,.039,.016,.016,.008);
  const bHand=boss.handAnchor('R'), wHand=worker.handAnchor('R');
  const point=v(0,0,0);
  const photoCamera=v(-.26,1.74,1.31), photoTarget=v(-.16,1.31,-1.97);
  const blink=(f:number, at:number)=>f>=at&&f<at+3;
  const range=(f:number,ranges:number[][])=>ranges.some(([a,b])=>f>=a&&f<b);
  const packingY=1.267;
  const packZ=(rear:boolean)=>rear?-2.46:front;

  function draw(f:number, dialogue:number[][]=[],clock=f) {
    const shot=shots.find(s=>f>=s.from&&f<s.to)!;
    const p=smooth(shot.from,shot.to-1,f);
    const id=shot.id;
    const photo=id==='foto1'||id==='foto2'||id==='reacao';
    const corrected=f>=605;
    let cam=photoCamera.clone(),target=photoTarget.clone();
    boss.root.visible=false;
    worker.root.visible=true;
    boss.root.position.set(.51,0,-1.8);
    boss.root.rotation.y=-1.25;
    worker.root.position.set(.16,0,-1.43);
    worker.root.rotation.y=-.55;
    let bp:Record<string,number>={}, wp:Record<string,number>={};
    let bossFace='blank',workerFace='blank';
    let look:[number,number]=[-.034,.032];
    phone.visible=photo;
    const grab=id==='gancho'||id==='retirada';
    let pull=0;

    if(grab){
      boss.root.visible=true;
      worker.root.position.set(.75,0,-2.34);
      worker.root.rotation.y=-.57;
      const anticipation=id==='gancho'?1:smooth(172,191,f);
      pull=id==='gancho'?smooth(0,16,f):smooth(193,218,f);
      boss.root.rotation.y=lerp(-2.22,-.22,pull);
      boss.root.position.set(lerp(.35,.22,pull),0,lerp(-1.94,-1.75,pull));
      bp={torsoPitch:10*anticipation*(1-pull),'R.shoulderPitch':102*anticipation-34*pull,
        'R.shoulderRoll':4-19*pull,headPitch:13*(1-pull),headYaw:-9+13*pull};
      wp={headYaw:-20-9*pull,headPitch:8+5*pull,rootY:-.015*pull};
      workerFace=pull>.74?'worried':'blank';
      cam=id==='gancho'?v(-.76,1.69,.30-.16*p):v(-.38,1.74,.92-.15*p);
      target=id==='gancho'?v(-.07,1.38,-2.02):v(-.03,1.30,-1.98);
    } else if(id==='estoque'){
      worker.root.position.set(.41,0,-1.66);
      worker.root.rotation.y=lerp(-1.42,-.47,smooth(95,110,f));
      const set=smooth(64,79,f)*(1-smooth(91,108,f));
      wp={'R.shoulderPitch':87*set,headPitch:14*set,headYaw:-8};
      workerFace=f>=99?'bigHappy':'blank';
      cam=v(-.82-.11*p,1.76,.98-.14*p);target=v(-.38,1.30,-2.01);
    } else if(photo){
      const shutter=id==='foto1'?146:741;
      const lift=smooth(shutter-27,shutter-9,f);
      const drop=smooth(802,825,f);
      worker.root.position.set(.20,0,-1.54);
      worker.root.rotation.y=lerp(-.38,-.16,smooth(shutter-8,shutter+2,f));
      wp={'R.shoulderPitch':(77+3*Math.sin(Math.PI*lift))*lift*(1-.65*drop),
        'R.shoulderRoll':-10*lift,headPitch:3+10*drop,headYaw:-9+5*smooth(824,850,f),
        headRoll:2+5*drop,torsoPitch:3+5*drop,rootY:-.028*drop};
      workerFace=id==='foto1'?'bigHappy':f>=850?'blank':'worried';
      look=id==='foto1'?[-.039,-.013]:f>=850?[-.013,-.008]:[-.034,.02];
    } else if(id==='quinta'||id==='sabado'){
      worker.root.visible=false;
      boss.root.visible=false;
      const x=packs[id==='quinta'?7:3].x;
      cam=id==='quinta'?v(-.34,1.43,-.96-.08*p):v(.01,1.48,-1-.09*p);
      target=id==='quinta'?v(-.31,1.36,-1.76):v(x-.11,1.31,-2.15);
    } else if(id==='pvps'){
      boss.root.visible=true;
      boss.root.position.set(.37,0,-1.92);
      boss.root.rotation.y=-.31;
      worker.root.position.set(-.58,0,-1.73);
      worker.root.rotation.y=.29;
      const point=smooth(386,401,f)*(1-smooth(464,477,f));
      const nod=smooth(457,466,f)*(1-smooth(470,483,f));
      bp={'R.shoulderPitch':66,'R.shoulderRoll':-4,'L.shoulderPitch':43*point,
        'L.shoulderRoll':12*point,headYaw:-15,headPitch:5+5*point};
      wp={headYaw:21-20*smooth(475,499,f),headPitch:9+13*nod,headRoll:-4};
      workerFace=f<458?'worried':'blank';
      look=[.04,.02];
      cam=v(-.22-.06*p,1.73,1.01-.18*p);target=v(-.10,1.30,-1.76);
    } else {
      const remove=id==='esvazia';
      const t=remove?(f-507)/97:(703-f)/98;
      const gesture=Math.sin(Math.PI*Math.min(1,Math.max(0,(t*4)%1)));
      worker.root.position.set(.57,0,-1.61);
      worker.root.rotation.y=-1.26;
      wp={'R.shoulderPitch':69+23*gesture,'R.shoulderRoll':-12,headPitch:13+6*gesture,
        headYaw:-9,torsoPitch:8+3*gesture};
      workerFace='worried';
      cam=v(-.90-.10*p,1.81,.39-.08*p);target=v(-.46,1.22,-2.10);
    }
    boss.setPose(bp);
    worker.setPose(wp);
    const speaking=range(clock,dialogue);
    boss.setExpression(bossFace,{blink:blink(f,39)||blink(f,428)||blink(f,491),
      mouth:id==='pvps'&&speaking?(clock%6<3?'smallD':'o'):undefined,look:[-.035,.018]});
    worker.setExpression(workerFace,{blink:[80,160,190,227,392,480,554,653,752,836].some(at=>blink(f,at)),look});
    if(phone.visible){
      wHand.getWorldPosition(phone.position);
      phone.position.add(v(-.008,.068,.024));
      phone.rotation.set(-.13,-.18-.24*smooth(802,825,f),-.11);
    }
    for(const [i,{group,face,x,rear}] of packs.entries()){
      group.visible=true;
      group.position.set(x,packingY,packZ(rear));
      group.rotation.set(0,0,0);
      face.material=corrected===rear?saturday:thursday;
      if(id==='estoque'&&i===3){
        const land=smooth(63,93,f);
        group.position.add(v(.20*(1-land),.13*Math.sin(Math.PI*land)+.09*(1-land),.48*(1-land)));
        group.rotation.z=-.13*(1-land);
      }
      if(i===7&&(grab||id==='quinta'||id==='pvps')){
        if(grab){
          const tucked=v(x,packingY,packZ(true));
          // Lift clear of the front row before drawing the rear pack straight out.
          const drawFrame=id==='gancho'?f+5:f-191;
          const clear=smooth(0,22,drawFrame);
          group.position.copy(tucked).lerp(v(-.27,1.47,-1.64),clear);
          group.position.y+=.30*Math.sin(Math.PI*clear);
          group.rotation.set(-.17*(1-clear),.24-.39*clear,-.12*clear);
          if(pull>.73){
            bHand.getWorldPosition(point);
            const grip=point.clone().add(v(-.01,.105,.014));
            group.position.lerp(grip,smooth(.73,1,pull)*.32);
          }
        } else if(id==='quinta'){
          group.position.set(-.31,1.37,-1.81);
          group.rotation.set(-.08,.09,-.055);
        } else {
          bHand.getWorldPosition(group.position);
          group.position.add(v(-.008,.082,.04));
          group.rotation.set(.065,-.20,.075);
        }
      }
      if(i===7&&id==='sabado')group.visible=false;
      if(id==='esvazia'||id==='repoe'){
        // Reverse the same shelf paths so the back row lands before the front row.
        const reversing=id==='repoe';
        const time=reversing?703-f:f-507;
        const step=((rear?4:0)+(3-i%4))*10;
        const out=smooth(step,step+22,time);
        group.position.add(v(.48*out,.21*Math.sin(Math.PI*out)-.73*out,.77*out));
        group.rotation.set(.38*out,-.26*out,-.32*out);
        group.visible=out<.98;
      }
    }
    camera.position.copy(cam);camera.lookAt(target);renderer.render(scene,camera);
  }

  return {draw,dispose:()=>{
    // Avatar geometry and decal maps are cached by the shared engine.
    scene.traverse((object)=>{
      if(!(object instanceof T.Mesh))return;
      for(let parent:T.Object3D|null=object;parent;parent=parent.parent) {
        if(parent===boss.root||parent===worker.root)return;
      }
      object.geometry.dispose();
      const materials=Array.isArray(object.material)?object.material:[object.material];
      for(const material of materials){
        if(material===saturday||material===thursday)continue;
        (material as T.MeshBasicMaterial).map?.dispose();material.dispose();
      }
    });
    thursday.map?.dispose();thursday.dispose();saturday.map?.dispose();saturday.dispose();
    sun.shadow.dispose();renderer.dispose();
  }};
}

