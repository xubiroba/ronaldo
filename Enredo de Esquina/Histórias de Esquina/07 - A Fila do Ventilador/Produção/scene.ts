import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';
import timing from './timing.json';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
type Point=[number,number,number];
type Shot={start:number; eye:Point; target:Point; fov:number; push:number};
const shots:Shot[]=[
  {start:0,eye:[-7.35,2.94,3.55],target:[.01,1.53,1.38],fov:54,push:.04},
  {start:146,eye:[-.60,2.59,2.17],target:[-1.12,1.67,-.68],fov:50,push:.05},
  {start:233,eye:[-6.4,2.25,4.36],target:[-.01,1.17,1.33],fov:54,push:.02},
  {start:405,eye:[-5.24,5.78,4.83],target:[-.05,.9,1.34],fov:49,push:.025},
  {start:558,eye:[-4.5,2.60,6.26],target:[.92,1.30,3.20],fov:42,push:.02},
  {start:721,eye:[-2.69,2.07,4.1],target:[.66,1.40,2.94],fov:43,push:.035},
  {start:854,eye:[-7.75,2.8,3.96],target:[.13,1.29,1.83],fov:55,push:0},
];
export const samples=[0,108,165,214,242,292,318,348,391,420,477,506,541,566,604,661,696,750,798,840,864,887,899];
export const coverFrame=0;
const startFan=190;
const sidesteps=[{start:294,delta:-.76},{start:488,delta:.76},{start:877,delta:-.76}];

export function build(canvas:HTMLCanvasElement,width:number,height:number){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.0;
  const scene=new T.Scene();
  scene.background=new T.Color(0xb6c9b8);
  const camera=new T.PerspectiveCamera(43,width/height,.08,52);
  scene.add(new T.HemisphereLight(0xffefd7,0x9c7972,2.05));
  const sun=new T.DirectionalLight(0xffdca8,2.7);
  sun.position.set(-5,7,5);scene.add(sun);
  const fill=new T.DirectionalLight(0xffdcb6,.38);
  fill.position.set(3,2,-3);scene.add(fill);

  const materials=new Map<number,T.MeshStandardMaterial>();
  const cube=new T.BoxGeometry();
  const mat=(color:number)=>{
    let material=materials.get(color);
    if(!material){material=new T.MeshStandardMaterial({color,roughness:.84});materials.set(color,material);}
    return material;
  };
  function box(parent:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
    const mesh=new T.Mesh(cube,mat(color));
    mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function sign(title:string,subtitle:string,x:number,y:number,z:number,w:number,h:number,turn=0){
    box(scene,teal,x,y,z,w,h,.06).rotation.y=turn;
    const texture=document.createElement('canvas');texture.width=768;texture.height=224;
    const ctx=texture.getContext('2d')!;
    ctx.strokeStyle='#e7cd9d';ctx.lineWidth=5;ctx.strokeRect(12,12,744,200);
    ctx.fillStyle='#fff0cc';ctx.textAlign='center';ctx.font='bold 90px Georgia';
    ctx.fillText(title,384,subtitle?117:143,702);
    if(subtitle){ctx.font='bold 35px Arial';ctx.fillText(subtitle,384,175,704);}
    const map=new T.CanvasTexture(texture);map.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    face.position.set(x+.032*Math.sin(turn),y,z+.032*Math.cos(turn));
    face.rotation.y=turn;scene.add(face);
  }

  // The green shopfront, cream plaster and warm stone repeat the corner bakery.
  box(scene,0xa89b80,0,-.12,2,17,.22,17);
  const paving=new T.InstancedMesh(cube,mat(0xffffff),900);
  const dummy=new T.Object3D();
  for(let row=0;row<30;row++) for(let col=0;col<30;col++){
    dummy.position.set((col-15)*.38+(row%2)*.19,-.018,(row-7)*.34);
    dummy.scale.set(.372,.035,.332);dummy.updateMatrix();
    const id=row*30+col;
    paving.setMatrixAt(id,dummy.matrix);
    paving.setColorAt(id,new T.Color([0xc4b297,0xcbb99d,0xb9ad98,0xd1bb9d,0xbfa991][(row*7+col*13)%5]));
  }
  scene.add(paving);
  box(scene,cream,0,2.28,-2.74,10,4.56,.28);
  box(scene,teal,0,.51,-2.57,10,1.02,.09);
  box(scene,0x59796b,0,1.03,-2.50,10,.09,.12);
  box(scene,cream,4.52,1.95,1.55,.25,3.9,8.4);
  box(scene,teal,4.37,.50,1.55,.1,1,8.4);
  box(scene,0xd9b58b,0,4.49,-.73,10,.20,4.4);
  for(let x=-4;x<=4;x+=.61) box(scene,walnut,x,4.35,-.75,.092,.14,4.36);
  sign('PADARIA','PÃO QUENTE  •  CAFÉ',.18,3.51,-2.52,3.5,.62);
  sign('PADARIA','PÃO QUENTE  •  CAFÉ',4.33,3.29,2.01,2.46,.51,-Math.PI/2);
  box(scene,teal,1.98,2.0,-2.54,2.23,2.27,.10);
  box(scene,0x92b2a1,1.98,2.0,-2.475,2.08,2.11,.03);
  for(let j=0;j<3;j++){
    const y=1.22+j*.64;
    box(scene,walnut,1.98,y,-2.29,2.12,.08,.38);
    for(let i=0;i<6;i++){
      const loaf=new T.Mesh(new T.SphereGeometry(1,10,7),mat((i+j)%2?0xcb853f:0xdca657));
      loaf.position.set(1.12+i*.335,y+.14,-2.29);
      loaf.scale.set(.13,.12,.15);loaf.rotation.z=(i%3-1)*.28;scene.add(loaf);
    }
  }
  box(scene,0xa8865e,4.365,2.04,2.01,.095,1.78,2.53);
  box(scene,teal,4.30,2.04,2.01,.13,1.67,2.42);
  box(scene,0xa8bdac,4.226,2.04,2.01,.025,1.48,2.20);
  for(const z of [1.18,2.01,2.84]){
    box(scene,0xbfd1bc,4.208,2.18,z,.014,.97,.50);
  }
  box(scene,teal,4.197,2.04,2.01,.034,.061,2.22);
  box(scene,teal,4.197,2.04,2.01,.034,1.50,.070);
  box(scene,walnut,4.22,1.21,2.01,.32,.085,2.58);
  // Framed opening toward the terra-cotta wall on Rua da Figueira.
  box(scene,teal,-3.18,2.02,-2.54,2.18,2.58,.10);
  box(scene,0xbd8046,-3.18,2.02,-2.469,2.02,2.38,.05);
  for(let i=0;i<4;i++){
    box(scene,0xd79c65,-3.18,1.30+i*.35,-2.42,1.98,.31,.037);
    box(scene,0xbe8254,-3.55+i%2*.52,1.30+i*.35,-2.391,.031,.31,.014);
  }
  for(const x of [-4.25,2.57])box(scene,teal,x,1.73,-.95,.15,3.46,.18);
  const awning=box(scene,teal,-.84,3.25,-1.72,7.14,.13,1.45);
  awning.rotation.x=.10;
  for(let i=0;i<18;i++){
    const x=-4.19+i*.396;
    box(scene,i%3?teal:0x33746a,x,3.11,-1.01,.385,.22,.09);
    box(scene,0x5b8b79,x,3.009,-.954,.361,.019,.017);
  }
  for(let row=0;row<3;row++)for(let col=0;col<7;col++){
    box(scene,(row+col)%2?0xe4bd8b:cream,3.62+row*.005,.47+row*.32,-1.98+col*.43,.033,.299,.404);
  }

  const counterZ=-.48;
  box(scene,teal,-.44,.52,counterZ,3.42,1.04,.81);
  for(let i=0;i<19;i++)box(scene,i%2?0x356c61:teal,-2.04+i*.177,.55,counterZ+.416,.165,.86,.035);
  box(scene,0x345548,-.44,.13,counterZ+.44,3.43,.14,.08);
  box(scene,walnut,-.44,1.09,counterZ,3.57,.16,.96);
  box(scene,0xdba16a,-.44,1.19,counterZ,3.61,.05,1.0);
  sign('CAIXA','',.64,.73,counterZ+.456,.67,.24);
  box(scene,iron,.75,1.27,-.54,.49,.13,.38);
  box(scene,0x485957,.75,1.38,-.68,.34,.14,.14).rotation.x=.19;
  box(scene,0x9bb68d,.75,1.40,-.602,.25,.048,.014);
  // Grout and a fixed brass strip make the distance to the cashier visible.
  for(let i=0;i<13;i++)box(scene,0x937d55,.19,.004,.38+i*.234,.028,.014,.138);

  const fan=new T.Group();fan.position.set(-.83,1.224,-.24);scene.add(fan);
  const cylinder=(parent:T.Object3D,color:number,r:number,h:number,y:number)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,24),mat(color));
    mesh.position.y=y;parent.add(mesh);return mesh;
  };
  const base=cylinder(fan,0x224e4a,.305,.075,.037);
  base.scale.z=.81;
  cylinder(fan,0x3a6660,.073,.36,.208);
  const button=box(fan,0xb85038,-.235,.092,.098,.094,.037,.078);
  const swivel=new T.Group();swivel.position.y=.511;fan.add(swivel);
  const hub=cylinder(swivel,0x2c5e58,.16,.229,0);
  hub.rotation.x=Math.PI/2;hub.position.z=-.075;
  const blades=new T.Group();blades.position.z=.035;swivel.add(blades);
  for(let i=0;i<4;i++){
    const pivot=new T.Group();pivot.rotation.z=i*Math.PI/2;blades.add(pivot);
    const blade=box(pivot,0xd9ab53,.13,.09,0,.15,.32,.025);
    blade.rotation.z=-.51;
  }
  const ring=(r:number,tube:number,z:number)=>{
    const mesh=new T.Mesh(new T.TorusGeometry(r,tube,8,48),mat(0x254e4d));
    mesh.position.z=z;swivel.add(mesh);
  };
  ring(.404,.027,-.105);ring(.408,.03,.120);ring(.337,.009,.150);ring(.243,.009,.163);ring(.151,.012,.173);
  for(let i=0;i<16;i++){
    const spoke=new T.Group();spoke.rotation.z=i*Math.PI/8;swivel.add(spoke);
    box(spoke,0x315c59,0,.249,.148,.014,.311,.014).rotation.x=-.16;
    box(spoke,0x315c59,0,.406,.004,.017,.021,.223);
  }
  const cap=cylinder(swivel,0x3c7168,.106,.047,0);
  cap.rotation.x=Math.PI/2;cap.position.z=.176;
  const emblem=cylinder(swivel,0xebc174,.033,.019,0);
  emblem.rotation.x=Math.PI/2;emblem.position.z=.202;

  function shadow(){
    const shade=new T.Mesh(new T.PlaneGeometry(1.4,1.06),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; void main(){float r=length((st-.5)*2.);gl_FragColor=vec4(.18,.12,.08,(1.-smoothstep(.05,1.,r))*.34);}'
    }));
    shade.rotation.x=-Math.PI/2;scene.add(shade);return shade;
  }
  function actor(skin:string,hair:CharacterDef['hair']['style'],hairColor:string,shirt:string,pants:string,scale:number){
    const avatar=new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
      torso:{kind:'plain',color:shirt},sleeves:{color:shirt,length:.15},
      legs:{color:pants,shoes:'#453a36'},
    }},'blank');
    avatar.root.scale.setScalar(scale);scene.add(avatar.root);
    return {avatar,shade:shadow()};
  }
  const baker=actor('#ce9270','sidePart','#4e3429','#286e64','#635047',.348);
  box(baker.avatar.root,cream,0,2.79,.522,1.33,1.43,.075);
  box(baker.avatar.root,0xa47b51,0,2.38,.567,.56,.24,.039);
  const queue=[
    actor('#a46b4f','bob','#3d2825','#d68c48','#66534e',.334),
    actor('#d7966b','curly','#45302c','#456e8a','#3b4c4c',.355),
    actor('#a16e55','sidePart','#3b2a24','#a75546','#514d66',.341),
  ];
  const entrant=actor('#dc9f77','sidePart','#563b2e','#71947a','#534746',.346);
  const bags=queue.map(({avatar},i)=>{
    const carry=avatar.handAnchor('L');
    const bag=new T.Group();bag.position.set(.12,-.56,.54);bag.scale.setScalar(1.18);carry.add(bag);
    box(bag,0xd6ae72,0,.04,.05,.64,.97,.38);
    box(bag,0xb28951,-.26,.04,.25,.08,.96,.034);
    box(bag,0xe2bb80,.04,.50,.06,.62,.11,.37).rotation.z=.08;
    box(bag,0xe0b678,.066,-.07,.247,.19,.045,.011).rotation.z=-.15;
    box(bag,0x9c6940,.04,.12,.249,.25,.19,.013);
    box(bag,0xecc68a,.04,.12,.258,.17,.10,.008);
    const bread=new T.Mesh(new T.CapsuleGeometry(.165,.60,3,8),mat(0xdc943e));
    bread.position.set(.115,.48,.06);bread.rotation.z=-.21;bag.add(bread);
    for(let j=0;j<3;j++)box(bag,0xf8c579,.163+j*.02,.60+j*.114,.203,.169,.035,.028).rotation.z=.39;
    bag.rotation.z=(i-1)*.08;
    return bag;
  });

  function place(person:ReturnType<typeof actor>,x:number,z:number,yaw:number){
    person.avatar.root.position.set(x,0,z);person.avatar.root.rotation.y=yaw;
    person.shade.position.set(x,.013,z);
  }
  function speaking(frame:number,index:number){
    return timing.cues[index]?.pages.flat().some(word=>frame/30>=word.startMs/1000&&frame/30<word.endMs/1000)??false;
  }
  function face(talk:boolean,frame:number){
    return talk?(Math.floor(frame/3)%3===0?'blank':'neutralTalk'):'blank';
  }
  function draw(frame:number){
    const t=frame/30;
    const shotIndex=shots.length-1-[...shots].reverse().findIndex(shot=>frame>=shot.start);
    const shot=shots[shotIndex];
    const until=shots[shotIndex+1]?.start??900;
    camera.fov=shot.fov;camera.updateProjectionMatrix();
    const goal=new T.Vector3(...shot.target);
    camera.position.set(...shot.eye).lerp(goal,shot.push*ease(frame,shot.start,until));
    camera.lookAt(goal);

    const spin=Math.max(0,frame-startFan);
    swivel.rotation.y=.41+.36*ease(frame,190,235)-.72*ease(frame,235,311)
      +.72*ease(frame,311,505)-.72*ease(frame,505,895);
    blades.rotation.z=-spin*.79+.8*(1-Math.exp(-spin/10));
    button.position.y=.09-.012*ease(frame,185,190)+.012*ease(frame,193,201);

    place(baker,-1.54,-1.11,.04);
    const reach=ease(frame,162,187)*(1-ease(frame,193,221));
    baker.avatar.setExpression(face(false,frame));
    baker.avatar.setPose({'R.shoulderPitch':5,'L.shoulderPitch':reach*84+5,
      'L.shoulderRoll':reach*5,torsoPitch:reach*9,headPitch:reach*19,headYaw:12+9*reach});

    queue.forEach((person,i)=>{
      const x=.26+i*.16;
      const z=.83+i*.98;
      const yaw=Math.atan2(-.83-x,-.24-z);
      let dx=0,shift=0,kick=0,trailing=0;
      for(const step of sidesteps){
        const local=frame-step.start-(i===1?1:0);
        dx+=step.delta*ease(local,2,21);
        shift+=Math.sin(Math.PI*ease(local,-4,28))*Math.sign(step.delta);
        kick+=Math.sin(Math.PI*ease(local,0,15))*Math.sign(step.delta);
        trailing+=Math.sin(Math.PI*ease(local,13,28))*Math.sign(step.delta);
      }
      const answerTurn=i===2?ease(frame,672,725)*(1-ease(frame,841,875)):0;
      place(person,x+dx,z,yaw+answerTurn*.52);
      const discomfort=i===1?ease(frame,57,72)*(1-ease(frame,95,111)):0;
      const breath=Math.sin(t*2.44+i)*.038;
      person.avatar.setExpression(face(i===2&&speaking(frame,3),frame));
      person.avatar.setPose({
        'L.hipPitch':kick*12,'R.hipPitch':-trailing*12,
        'L.shoulderPitch':31+3*shift,'L.shoulderRoll':-6,
        'R.shoulderPitch':6+discomfort*128,'R.shoulderRoll':-discomfort*16,
        torsoPitch:2+shift*3,headYaw:answerTurn*121-6*shift-7,
        headPitch:-3+discomfort*12,headRoll:shift*5+Math.sin(t*1.8+i)*1.1,
        rootY:Math.max(0,breatheLift(breath))+Math.abs(shift)*.075,
      });
      bags[i].rotation.x=.45+.045*Math.sin(t*3+i)-shift*.17;
    });
    const arrival=ease(frame,565,649);
    const walk=Math.sin((frame-565)*.23)*ease(frame,565,575)*(1-ease(frame,632,650));
    const join=ease(frame,877,900);
    place(entrant,3.13-2.03*arrival-.76*join,5.38-1.60*arrival,-2.31+.24*ease(frame,635,661));
    entrant.avatar.setExpression(face(speaking(frame,2),frame));
    entrant.avatar.setPose({'L.hipPitch':walk*31,'R.hipPitch':walk*-31,
      'L.shoulderPitch':walk*-19+ease(frame,654,670)*(1-ease(frame,700,718))*36,
      'R.shoulderPitch':walk*19,headYaw:-12,headPitch:-2+Math.sin(t*1.9)*1.3,
      torsoPitch:2+walk*1.4,rootY:Math.abs(walk)*.072+join*.07});
    renderer.render(scene,camera);
  }
  function breatheLift(breath:number){return .025+breath*.30;}
  return {draw,dispose:()=>renderer.dispose()};
}

