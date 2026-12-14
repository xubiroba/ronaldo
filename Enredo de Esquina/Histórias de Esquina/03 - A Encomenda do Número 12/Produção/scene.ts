import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'Três direções',eye:[-.52,2.42,8.7],target:[-.52,1.54,.35],fov:49},
  {t:4.93,name:'A volta pela esquina',eye:[7.9,3.1,8.3],target:[2.25,1.43,1.18],fov:43},
  {t:7.37,name:'O primeiro aponta',eye:[-3.55,2.11,5.26],target:[-1.97,1.19,.6],fov:45},
  {t:9.35,name:'A segunda rebate',eye:[-.44,2.02,4.72],target:[-.52,1.18,.55],fov:43},
  {t:11.41,name:'O terceiro aponta para trás',eye:[2.93,2.15,4.92],target:[1.09,1.23,.8],fov:43},
  {t:13.61,name:'Qual é o nome da rua?',eye:[-4.45,2.11,5.3],target:[-2.30,1.19,1.45],fov:48},
  {t:16.53,name:'O endereço no pacote',eye:[-2.43,1.75,3.28],target:[-1.46,1.22,1.55],fov:45},
  {t:17.79,name:'A menina aponta a placa',eye:[-3.6,2.17,4.72],target:[-2.58,1.62,.17],fov:41},
  {t:19.21,name:'O número é o mesmo',eye:[-4.72,2.08,1.67],target:[-3.92,1.45,-1.52],fov:43},
  {t:20.63,name:'Rua da Figueira',eye:[-2.95,2.75,3.97],target:[-2.63,2.59,.07],fov:51},
  {t:22.27,name:'A despedida e os três em coro',eye:[-.22,2.55,9.2],target:[-.28,1.43,.50],fov:49},
  {t:26.68,name:'Agora eu tô com medo',eye:[2.59,2.00,5.10],target:[1.05,1.51,2.16],fov:39},
];
export const samples=shots.map((shot,i)=>Math.round((shot.t+((shots[i+1]?.t??30)-shot.t)*.63)*30));
export const coverFrame=40;


export function build(canvas:HTMLCanvasElement,width:number,height:number,cleanCover:boolean){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();
  scene.background=new T.Color(0xa7ccd0);
  scene.fog=new T.Fog(0xa7ccd0,18,41);
  const camera=new T.PerspectiveCamera(43,width/height,.08,60);
  scene.add(new T.HemisphereLight(0xffeed6,0x8c858f,2.00));
  const sun=new T.DirectionalLight(0xffdb9d,2.15);
  sun.position.set(-5,8,3);scene.add(sun);

  // World-space shade crosses pavement, slats, and clothes in the same place.
  // Its low diagonal edge comes from an offscreen building; the awning stays put.
  const boundary={value:8};
  const shaded=new Set<T.Material>();
  function receive(material:T.Material){
    if(shaded.has(material))return;
    shaded.add(material);
    material.onBeforeCompile=(shader)=>{
      shader.uniforms.shadeEdge=boundary;
      shader.vertexShader='varying vec3 shadePosition;\n'+shader.vertexShader.replace('#include <project_vertex>',
        `vec4 shadePoint=vec4(transformed,1.0);
         #ifdef USE_INSTANCING
           shadePoint=instanceMatrix*shadePoint;
         #endif
         shadePosition=(modelMatrix*shadePoint).xyz;
         #include <project_vertex>`);
      shader.fragmentShader='uniform float shadeEdge; varying vec3 shadePosition;\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',
        `float street=smoothstep(-0.014,0.014,shadePosition.x-shadeEdge+(shadePosition.z-1.5)*0.42+shadePosition.y*0.24)*
          (1.0-smoothstep(1.87,2.03,shadePosition.z+shadePosition.y*0.36))*
          smoothstep(0.2,0.42,shadePosition.z);
         float awning=(1.0-smoothstep(-0.37,-0.30,shadePosition.z-shadePosition.y*0.16))*
           smoothstep(-0.25,-0.19,shadePosition.x)*(1.0-smoothstep(4.56,4.66,shadePosition.x))*
           (1.0-smoothstep(2.63,2.74,shadePosition.y));
         gl_FragColor.rgb*=mix(vec3(1.0),vec3(0.39,0.49,0.59),max(street,awning));
         #include <tonemapping_fragment>`);
    };
    material.needsUpdate=true;
  }
  const materials=new Map<number,T.MeshStandardMaterial>();
  function mat(color:number){
    let material=materials.get(color);
    if(!material){material=new T.MeshStandardMaterial({color,roughness:.87});materials.set(color,material);receive(material);}
    return material;
  }
  const geometry=new T.BoxGeometry(1,1,1);
  function box(parent:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
    const mesh=new T.Mesh(geometry,mat(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  function sign(title:string,subtitle:string,x:number,y:number,z:number,w:number,h:number,turn=0){
    const panel=box(scene,teal,x,y,z,w,h,.08);panel.rotation.y=turn;
    const texture=document.createElement('canvas');texture.width=768;texture.height=192;
    const ctx=texture.getContext('2d')!;
    ctx.strokeStyle='#e7cd9d';ctx.lineWidth=5;ctx.strokeRect(10,10,748,172);
    ctx.fillStyle='#fff0cc';ctx.textAlign='center';ctx.font=title==='12'?'bold 155px Arial':'bold 82px Georgia';ctx.fillText(title,384,subtitle?100:title==='12'?148:122,705);
    if(subtitle){ctx.font='bold 29px Arial';ctx.fillText(subtitle,384,149,710);}
    const map=new T.CanvasTexture(texture);map.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    face.position.set(x+.043*Math.sin(turn),y,z+.043*Math.cos(turn));face.rotation.y=turn;scene.add(face); face.visible=!cleanCover;
  }
  box(scene,0x636968,0,-.23,8,40,.2,35);
  box(scene,0xbaaa94,0,-.095,.05,33,.18,7.25);
  box(scene,0xd1bd9d,0,-.07,3.58,33,.2,.20);
  const stones=new T.InstancedMesh(geometry,mat(0xffffff),1600);
  const dummy=new T.Object3D();const color=new T.Color();
  for(let row=0;row<25;row++)for(let col=0;col<64;col++){
    const grain=(Math.sin(row*193.83+col*61.34)*.5+.5);
    dummy.position.set((col-32)*.39+(row%2)*.194,-.013+grain*.008,(row-12)*.289);
    dummy.scale.set(.377,.03,.277);dummy.rotation.y=(grain-.5)*.06;dummy.updateMatrix();
    const i=row*64+col;stones.setMatrixAt(i,dummy.matrix);
    color.set(['#baa88e','#c6b39b','#b7aa96','#d0bc9c','#a99e89'][Math.floor(grain*4.99)]);
    stones.setColorAt(i,color);
  }
  scene.add(stones);
  for(let i=-12;i<=12;i++)box(scene,0xbba987,i*.88,-.117,5.02,.47,.011,.075);
  box(scene,ochre,-4.6,1.45,-2.02,8.6,2.9,.34);
  box(scene,0xe0a563,-4.6,2.94,-2.02,8.8,.13,.46);
  box(scene,0xa7623b,-4.6,.23,-1.82,8.6,.46,.08);
  for(let row=0;row<5;row++)for(let col=0;col<19;col++){
    const x=-8.54+col*.42+row%2*.21;
    box(scene,(row*11+col)%4===0?0xbd824d:0xce945a,x,.55+row*.17,-1.837,.402,.147,.038);
  }
  box(scene,cream,2.7,2.05,-2.17,7.0,4.1,.65);
  box(scene,0xe5bd89,6.24,2.04,-3.65,.18,4.08,3.48);
  box(scene,0xeec997,2.7,4.1,-2.18,7.28,.25,.87);
  box(scene,0xd5ad7a,2.7,.23,-1.81,7.03,.45,.11);
  for(const x of [.73,4.12]){
    box(scene,teal,x,1.37,-1.81,x<1?1.06:2.65,2.19,.13);
    box(scene,x<1?0x435f50:0x67857c,x,1.44,-1.73,x<1?.82:2.40,x<1?1.80:1.35,.065);
    box(scene,0x6e4b32,x,.81,-1.65,x<1?.9:2.64,.085,.22);
    box(scene,0xe4c498,x,1.46,-1.689,x<1?.82:2.40,.045,.022);
  }
  box(scene,0xe6ae63,1.06,1.21,-1.646,.075,.19,.070);
  for(let i=0;i<8;i++){
    const loaf=new T.Mesh(new T.SphereGeometry(1,9,6),mat(i%2?0xb87d3f:0xd99b49));
    loaf.scale.set(.132,.075,.085);loaf.rotation.z=(i%3-1)*.25;
    loaf.position.set(3.10+i*.27,1.01+(i%2)*.19,-1.681);
    scene.add(loaf);
  }
  sign('PADARIA','PÃO QUENTE  •  CAFÉ',2.7,3.46,-1.79,3.6,.62);
  const canopy=box(scene,teal,2.7,2.74,-.953,7.04,.115,1.80);canopy.rotation.x=.15;
  for(let i=0;i<18;i++){
    const x=-.62+i*.39;
    box(scene,i%3===0?0x33746a:teal,x,2.53,-.066,.383,.23,.09);
    box(scene,0x5b8b79,x,2.438,-.013,.359,.021,.016);
  }
  box(scene,iron,-2.72,1.40,.03,.065,2.8,.065);
  sign('R. DA FIGUEIRA','',-2.63,2.64,.07,1.78,.34,.13);
  
  for(const [x,z,size] of [[-5.45,-.62,1.15],[5.22,-.76,.8],[6.57,-4.65,1.2]]){
    box(scene,0xb76d4a,x,.19,z,.64,.38,.64);
    box(scene,0xd38b64,x,.38,z,.69,.11,.69);
    box(scene,0x6a5641,x,.78,z,.095,.81,.095);
    for(let i=0;i<5;i++){
      const leaves=new T.Mesh(new T.IcosahedronGeometry(.39*size,0),mat(i%2?0x436e52:0x5c8053));
      leaves.position.set(x+Math.sin(i*2.4)*.29*size,1.12+Math.cos(i)*.19*size,z+Math.cos(i*2.4)*.23*size);
      scene.add(leaves);
    }
  }
  const benchZ=-.65, benchX=-.91;
  for(const x of [-1.82,1.06]){
    box(scene,iron,x,.29,benchZ,.11,.58,.49);
    box(scene,iron,x,.69,benchZ-.23,.10,.56,.10);
    box(scene,iron,x,.065,benchZ,.21,.11,.54);
  }
  for(let i=0;i<5;i++)box(scene,i%2?0xa16b40:walnut,benchX,.545,benchZ-.23+i*.12,3.38,.084,.103);
  for(let i=0;i<3;i++){
    box(scene,i%2?0xa4693f:walnut,benchX,.70+i*.116,benchZ-.254,3.38,.095,.076);
    for(const x of [-1.82,1.06])box(scene,0x5f544a,x,.70+i*.116,benchZ-.210,.034,.022,.012);
  }



// Casa na mesma quadra, separada da padaria pelo muro e o banco.
  box(scene,0xe3bb83,-4.17,1.33,-1.79,1.68,2.66,.31);
  box(scene,0x73513a,-4.17,1.11,-1.60,1.13,2.23,.10);
  for(let i=0;i<6;i++)box(scene,i%2?0x805a40:0x906748,-4.625+i*.182,1.11,-1.545,.172,2.10,.034);
  box(scene,0xdbad62,-3.78,1.09,-1.48,.065,.115,.08);
  sign('12','',-3.49,1.83,-1.59,.32,.25);
  // A rua lateral continua à direita da padaria.
  box(scene,0xb39a7b,7.12,-.09,-5.13,1.46,.18,7);
  box(scene,0xd6bd9c,7.86,-.07,-5.13,.14,.2,7);
  box(scene,0xac7963,10.8,1.77,-6.8,3.2,3.54,5.5);
  box(scene,0x86675a,10.8,3.58,-6.8,3.38,.16,5.68);
  box(scene,0xd9b496,11.1,1.33,-2.75,4.0,2.66,1.9);
  for(let i=0;i<6;i++)box(scene,0xcdb795,8.7,-.116,-1.50-i*.95,.062,.014,.45);

  function actor(skin:string,hair:CharacterDef['hair']['style'],hairColor:string,shirt:string,pants:string,scale=.338,stripe?:string){
    const avatar=new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
      torso:stripe?{kind:'stripes',color:shirt,color2:stripe,bands:5}:{kind:'plain',color:shirt},
      sleeves:{color:shirt,length:.52},legs:{color:pants,shoes:'#373132'},
    }},'blank');
    avatar.root.scale.setScalar(scale);
    scene.add(avatar.root);
    return avatar;
  }
  const courier=actor('#a66b4e','sidePart','#352a26','#b55535','#3b4c55',.355);
  const first=actor('#db9d70','sidePart','#45362b','#577488','#59483c',.338,'#dfc795');
  const second=actor('#b47c58','bun','#938480','#855771','#503e55');
  const third=actor('#915b45','curly','#241f22','#c69449','#465347');
  const girl=actor('#b77855','bun','#352522','#548989','#62537c',.265);
    const cast=[courier,first,second,third,girl];
  const pointingHands=[first.handAnchor('L'),second.handAnchor('R'),third.handAnchor('L')];
  const secondFarewellHand=second.handAnchor('L');
  const girlHand=girl.handAnchor('R');
  function point(hand:T.Object3D,worldDirection:T.Vector3,weight:number){
    const shoulder=hand.parent!;
    const body=shoulder.parent!;
    const bodyOrientation=body.getWorldQuaternion(new T.Quaternion());
    const desired=worldDirection.clone().normalize().applyQuaternion(bodyOrientation.invert());
    const pointing=new T.Quaternion().setFromUnitVectors(hand.position.clone().normalize(),desired);
    shoulder.quaternion.slerp(pointing,weight);
  }
  const parcel= new T.Group();
  courier.root.add(parcel);
  box(parcel,0xac753f,0,0,0,1.85,1.40,1.25);
  box(parcel,0xd2a46b,0,.711,0,.26,.022,1.264);
  box(parcel,0xd2a46b,0,.207,.632,.26,1.0,.019);
  const paper=document.createElement('canvas');
  paper.width=384;
  paper.height=224;
  const pen=paper.getContext('2d')!;
  pen.fillStyle='#f9ecd1';
  pen.fillRect(0,0,384,224);
  if(!cleanCover){
    pen.fillStyle='#34312a';
    pen.font='bold 48px Arial';
    pen.fillText('RUA DO FORNO',16,71);
    pen.font='bold 104px Arial';
    pen.fillText('12',18,180);
    for(let i=0;i<24;i++)pen.fillRect(181+i*7,120,2+i%3,56);
  }
  const map=new T.CanvasTexture(paper);
  map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(1.40,.82),new T.MeshBasicMaterial({map}));
  label.position.set(.08,-.02,.653);
  parcel.add(label);

  const shadowMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;void main(){float r=length((st-.5)*2.);gl_FragColor=vec4(.14,.11,.09,(1.-smoothstep(.1,1.,r))*.30);}',
  });
  const shadowGeometry=new T.PlaneGeometry(1.32,.82);
  const contacts=cast.map(()=>{
    const shadow=new T.Mesh(shadowGeometry,shadowMaterial);
    shadow.rotation.x=-Math.PI/2;
    scene.add(shadow);
    return shadow;
  });
  const beat=(t:number,a:number,b:number)=>ease(t,a,a+.27)-ease(t,b,b+.30);
  const blend=T.MathUtils.lerp;

  return {
    draw(frame:number,talk:number){
      const t=frame/30;
      const hook=t<4.93;
      const inWalk=ease(t,4.93,7.25);
      const leave=ease(t,22.35,25.13);
      const walk=hook?0:Math.max(Math.sin(Math.PI*inWalk),Math.sin(Math.PI*leave));
      const route=t<7.25
        ? [blend(5.25,-1.48,inWalk),1.07+.86*Math.sin(Math.PI*inWalk)]
        : [-1.48+2.53*leave,1.57+.59*leave];
      courier.root.position.set(hook?(cleanCover?-.23:-.53):route[0],.035*Math.abs(Math.sin(t*16))*walk,hook?2.73:route[1]);
      const inspect=beat(t,16.40,17.52);
      const trouble=ease(t,20.40,21.60);
      const panic=ease(t,25.0,26.30);
      const searching=beat(t,8.35,9.21)-beat(t,10.22,11.31)+beat(t,12.20,13.32);
      courier.root.rotation.y=hook?.17:-1.06*beat(t,4.93,7.1)+.40*searching-.56*beat(t,13.7,16.28)-.26*inspect
        +1.07*beat(t,22.58,25.0)+.43*panic;
      parcel.position.set(-.20,2.57+.40*inspect,.93);
      parcel.rotation.set(-.10-.29*inspect,.12,.04+Math.sin(t*16)*walk*.06);
      const sideLook=hook?22*Math.sin(t*3.5):32*searching-23*beat(t,13.76,16.1)-25*beat(t,17.80,20.4);
      courier.setPose({
        'L.hipPitch':26*walk*Math.sin(t*16),'R.hipPitch':-26*walk*Math.sin(t*16),
        'R.shoulderPitch':49+12*inspect,'R.shoulderRoll':3,
        'L.shoulderPitch':9+15*walk*Math.sin(t*16),'L.shoulderRoll':5+10*trouble,
        torsoPitch:3*walk-3*panic,headYaw:sideLook+12*panic,
        headPitch:21*inspect-12*beat(t,17.82,18.82)-3*panic,headRoll:3*Math.sin(t*3.3)+6*panic,
      });
      courier.setExpression(hook?'worried':t>25?'nervous':t>20.54?'worried':t>13?'blank':'dotSmile',{
        blink:t%3.76>3.63,mouth:talk===5?(Math.sin(t*30)>0?'smallD':'o'):undefined,
        look:[.023*Math.sign(sideLook),-.028*inspect],
      });

      const neighbors=[first,second,third];
      const marks=[[-2.15,.71],[-.62,.32],[1.19,.52]];
      const solo=[[8.18,9.08],[9.97,10.94],[11.70,13.00]];
      for(const [id,neighbor] of neighbors.entries()){
        const [x,z]=cleanCover?[[-2.37,.72],[-1.26,.21],[1.10,.60]][id]:marks[id];
        neighbor.root.position.set(x,0,z);
        const individual=hook?1:beat(t,...solo[id] as [number,number]);
        const together=beat(t,23.55+id*.024,25.75+id*.035);
        const arm=Math.max(individual,together);
        const yaw=id===2?.34:0;
        neighbor.root.rotation.y=blend(yaw,0,together);
        const left=id===1?0:arm;
        const right=id===1?individual:0;
        neighbor.setPose({
          'L.shoulderRoll':5+(id===2?26:71)*left+(id===2?46*together:0)+(id===1?71*together:0),
          'R.shoulderRoll':5+71*right,
          'L.shoulderPitch':id===2?73*individual*(1-together):24*left,
          'R.shoulderPitch':24*right,
          headPitch:Math.sin(t*3.9+id)*2-3*arm,
          headYaw:id===1?-25*individual+32*together:26*arm,
          headRoll:Math.sin(t*2.5+id)*2.2,
        });
                const directions=[v(1,.11,-.22),v(-1,.18,.08),v(.27,.13,1)];
        if(id===1){
          point(pointingHands[id],directions[id],individual);
          point(secondFarewellHand,v(1,.12,0),together);
        }else{
          point(pointingHands[id],directions[id],individual);
          point(pointingHands[id],v(1,.12,0),together);
        }
        const speaking=talk===id+1;
        neighbor.setExpression(speaking?'neutralTalk':together>.55?'dotSmile':'blank',{
          blink:(t+id*.83)%3.62>3.53,
          mouth:speaking?(Math.sin(t*30+id)>0?'smallD':'o'):undefined,
        });
      }

      const enters=ease(t,13.35,14.35);
      const plate=beat(t,17.61,19.06);
      girl.root.position.set(-3.58+.85*enters,Math.sin(Math.PI*enters)*.033*Math.abs(Math.sin(t*17)),1.48);
      girl.root.rotation.y=.61-.90*plate;
      girl.root.visible=t>=13.2;
      girl.setPose({
        'L.hipPitch':25*Math.sin(Math.PI*enters)*Math.sin(t*17),
        'R.hipPitch':-25*Math.sin(Math.PI*enters)*Math.sin(t*17),
        'R.shoulderPitch':9+118*plate,'R.shoulderRoll':8+17*plate,
        'L.shoulderPitch':19*beat(t,14.86,15.83),
        headYaw:12-25*plate,headPitch:-11-14*plate,headRoll:4*Math.sin(t*3),
      });
      point(girlHand,v(.10,1.37,-1.42),plate);
      girl.setExpression(talk===4?'neutralTalk':'dotSmile',{
        blink:t%3.53>3.44,mouth:talk===4?(Math.sin(t*30)>0?'smallD':'o'):undefined,
      });

      cast.forEach(({root},i)=>{
        contacts[i].position.set(root.position.x+.08,.020,root.position.z+.09);
        contacts[i].visible=root.visible;
      });
      const shot=[...shots].reverse().find(s=>s.t<=t)??shots[0];
      const target=v(...shot.target);
      const eye=v(...shot.eye);
      if(shot.t===4.93){
        const drift=route[0]-2.72;
        target.x+=drift;
        eye.x+=drift;
      }
      if(cleanCover){
        target.set(-.66,1.54,.47);
        eye.set(-.64,2.56,9.46);
      }
      const push=ease(t,shot.t,shot.t+2.75)*(shot.t===26.68?.145:.065);
      camera.position.copy(eye.lerp(target,push));
      camera.lookAt(target);
      camera.fov=shot.fov;
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){renderer.dispose();}
  };
}






