import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
import timing from './timing.json';
const isSpeaking=(take:number,t:number)=>timing.lines[take].words.some(word=>t>=word.start&&t<word.end);
export const shots:Shot[]=[
  {t:0,name:'A mesa e o calço',eye:[.16,1.42,4.47],target:[0,.97,.23],fov:68},
  {t:2.03,name:'A contestação',eye:[-.29,1.62,2.82],target:[-.99,1.10,.21],fov:53},
  {t:5.38,name:'Tá na mesa',eye:[.67,1.58,2.87],target:[1.00,1.09,.16],fov:54},
  {t:8.62,name:'Confere no regulamento',eye:[-.17,1.61,4.44],target:[-.13,1.03,.2],fov:65},
  {t:11.83,name:'O único calço',eye:[.17,.54,2.20],target:[.13,.37,.65],fov:50},
  {t:14.48,name:'A mesa cai para a frente',eye:[-1.12,1.68,3.92],target:[0,.87,.37],fov:61},
  {t:16.33,name:'As pedras descem',eye:[.22,1.47,2.65],target:[0,.83,.59],fov:52},
  {t:18.75,name:'O pé alcança o livro',eye:[.10,.49,2.42],target:[.24,.31,.79],fov:54},
  {t:21.18,name:'Últimas pedras',eye:[.19,1.72,2.75],target:[.08,1.02,.39],fov:52},
  {t:23.89,name:'O veredito',eye:[.99,1.59,2.84],target:[1.15,1.09,.07],fov:53},
  {t:27.90,name:'O olhar para a perna',eye:[-.97,1.26,3.69],target:[-.77,.76,.41],fov:59},
];
export const samples=[0,40,82,169,269,359,397,425,445,472,494,528,572,611,626,649,680,720,766,817,841,878,899];

export function build(canvas:HTMLCanvasElement,width:number,height:number){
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
  const boundary={value:-.9};
  const shadeDepth={value:2.30};
  const shaded=new Set<T.Material>();
  function receive(material:T.Material){
    if(shaded.has(material))return;
    shaded.add(material);
    material.onBeforeCompile=(shader)=>{
      shader.uniforms.shadeEdge=boundary;
      shader.uniforms.shadeDepth=shadeDepth;
      shader.vertexShader='varying vec3 shadePosition;\n'+shader.vertexShader.replace('#include <project_vertex>',
        `vec4 shadePoint=vec4(transformed,1.0);
         #ifdef USE_INSTANCING
           shadePoint=instanceMatrix*shadePoint;
         #endif
         shadePosition=(modelMatrix*shadePoint).xyz;
         #include <project_vertex>`);
      shader.fragmentShader='uniform float shadeEdge; uniform float shadeDepth; varying vec3 shadePosition;\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',
        `float street=smoothstep(-0.014,0.014,shadePosition.x-shadeEdge+(shadePosition.z-1.5)*0.42+shadePosition.y*0.08)*
          (1.0-smoothstep(shadeDepth,shadeDepth+0.10,shadePosition.z+shadePosition.y*0.36))*
          smoothstep(0.2,0.42,shadePosition.z)*(1.0-smoothstep(1.24,1.31,shadePosition.x));
         float awning=(1.0-smoothstep(-0.37,-0.30,shadePosition.z-shadePosition.y*0.16))*
           smoothstep(-0.25,-0.19,shadePosition.x)*(1.0-smoothstep(4.56,4.66,shadePosition.x))*
           (1.0-smoothstep(2.63,2.74,shadePosition.y));
         gl_FragColor.rgb*=mix(vec3(1.0),vec3(0.28,0.39,0.52),max(street,awning));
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
    ctx.fillStyle='#fff0cc';ctx.textAlign='center';ctx.font='bold 82px Georgia';ctx.fillText(title,384,subtitle?100:122,705);
    if(subtitle){ctx.font='bold 29px Arial';ctx.fillText(subtitle,384,149,710);}
    const map=new T.CanvasTexture(texture);map.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    face.position.set(x+.043*Math.sin(turn),y,z+.043*Math.cos(turn));face.rotation.y=turn;scene.add(face);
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
  sign('R. DA FIGUEIRA','',-2.63,2.64,.07,1.20,.27,.13);
  sign('R. DO FORNO','',-2.72,2.38,.08,.95,.24,-.42);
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
  const benchZ=1.34, benchX=-.38;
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




  // Positions below are local to the group in front of the bakery.
  const game=new T.Group();
  game.position.set(1.72,0,2.43);
  scene.add(game);
  const group=(parent:T.Object3D,x=0,y=0,z=0)=>{
    const g=new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
  };
  const umber=0x69412f, felt=0x35635a, rim=0xa66e41, ivory=0xffe5b0;
  function contact(x:number,z:number,w:number,d:number){
    const shadow=new T.Mesh(new T.PlaneGeometry(w,d),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 uv0;void main(){float d=length((uv0-.5)*2.);gl_FragColor=vec4(.18,.12,.09,.31*(1.-smoothstep(.05,1.,d)));}',
    }));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(x,.014,z);game.add(shadow);
  }
  contact(0,.05,2.9,2.1);
  contact(-1.39,-.17,1.2,1.15);
  contact(1.39,-.17,1.2,1.15);

  // The rear pair defines the fulcrum. The sole front leg is short by the
  // exact thickness of the book. It travels down onto the stone after removal.
  const pivot=group(game,0,0,-.59);
  const table=group(pivot,0,0,.59);
  box(table,rim,0,1.01,0,1.90,.14,1.63);
  box(table,felt,0,1.089,0,1.72,.023,1.47);
  for(const x of [-.75,.75])box(table,umber,x,.47,-.59,.16,.94,.16);
  box(table,umber,0,.52,.62,.19,.84,.18);
  for(const x of [-.83,.83])box(table,umber,x,.91,0,.07,.12,1.46);
  const shim=.10;
  const book=group(game,0,.05,.73);
  box(book,0x123e38,0,.043,0,.55,.014,.46);
  box(book,0x123e38,0,-.043,0,.55,.014,.46);
  box(book,0xe9c998,0,0,.011,.51,.073,.423);
  box(book,0x194f45,0,0,.226,.55,.091,.016);
  function lettering(text:string,w:number,h:number){
    const c=document.createElement('canvas');c.width=768;c.height=160;
    const ctx=c.getContext('2d')!;
    ctx.fillStyle='#ffe3a3';ctx.font='900 115px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,384,85,730);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));
  }
  const spine=lettering('REGRAS',.49,.092);spine.position.set(0,0,.236);book.add(spine);
  const cover=lettering('REGRAS',.49,.12);cover.rotation.x=-Math.PI/2;cover.position.set(0,.051,.115);book.add(cover);

  const pipLayouts=[
    [],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],
    [[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
    [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],
  ];
  const pipGeo=new T.CylinderGeometry(.008,.008,.002,8);
  const arrangement=[
    [-.64,-.25,.1,3,2],[-.43,-.19,.1,2,6],[-.22,-.13,.1,6,2],
    [.0,-.07,.1,2,3],[.21,.01,.28,3,5],[.41,.12,.39,5,1],
    [-.64,.23,.84,4,5],[-.41,.30,-.22,1,1],[-.17,.37,.28,6,5],
    [.07,.43,-.3,4,2],[.31,.46,.76,3,1],[.54,.31,.13,2,4],
  ] as const;
  const tiles=arrangement.map(([x,z,yaw,a,b])=>{
    const tile=group(table,x,1.124,z);
    tile.rotation.y=yaw;
    box(tile,0x7f6442,0,-.008,0,.197,.036,.100);
    box(tile,ivory,0,.013,0,.199,.019,.102);
    box(tile,umber,0,.024,0,.005,.002,.091);
    for(const [half,count] of [[-.05,a],[.05,b]]){
      for(const [dx,dz] of pipLayouts[count]){
        const pip=new T.Mesh(pipGeo,mat(0x273b32));
        pip.position.set(half+dx*.025,.025,dz*.027);tile.add(pip);
      }
    }
    return tile;
  });

  type RGB=number;
  function actor(side:number,shirt:RGB,pants:RGB,skin:string,hair:CharacterDef['hair']['style'],hairColor:string){
    const x=side*1.36,z=-.07;
    const actor=group(game,x,0,z);
    box(actor,walnut,0,.48,-.11,.68,.105,.65);
    for(const dx of [-.26,.26])for(const dz of [-.32,.10])box(actor,umber,dx,.23,dz,.085,.46,.085);
    box(actor,rim,side*.29,.77,-.09,.09,.20,.61);
    box(actor,umber,side*.29,.58,-.33,.09,.65,.09);
    box(actor,umber,side*.29,.58,.15,.09,.65,.09);
    const body=group(actor,0,.56,0);
    box(body,shirt,0,.29,0,.48,.56,.53);
    box(body,shirt===0x317773?0x8fb2aa:0xf3ba71,0,.47,.269,.43,.049,.019);
    const head=new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
      torso:{kind:'plain',color:'#4b7266'},legs:{color:'#464542'},
    }},'neutralTalk');
    head.showOnlyHead();
    head.root.scale.setScalar(.36);
    body.add(head.root);
    head.root.position.set(0,.54-3.96*.36,0);
    const bone=(color:RGB,w:number,d:number)=>box(game,color,0,0,0,w,1,d);
    const arm=[0,1].map(()=>[bone(shirt,.18,.18),bone(Number('0x'+skin.slice(1)),.144,.145),box(game,Number('0x'+skin.slice(1)),0,0,0,.16,.125,.16)]);
    const legs=[0,1].map(()=>[bone(pants,.225,.205),bone(pants,.202,.191),box(game,0x40332e,0,0,0,.27,.107,.205)]);
    return {x,z,side,body,head,arm,legs};
  }
  const left=actor(-1,0xb97536,0x51483e,'#ba7953','sidePart','#453028');
  const right=actor(1,0x317773,0x373f49,'#945c41','curly','#352825');
  const dY=v(0,1,0);
  function limb(mesh:T.Object3D,a:T.Vector3,b:T.Vector3){
    const d=b.clone().sub(a);mesh.position.copy(a).lerp(b,.5);
    mesh.scale.y=d.length()+.035;mesh.quaternion.setFromUnitVectors(dY,d.normalize());
  }
  type Actor=ReturnType<typeof actor>;
  function pose(a:Actor,t:number,frontHand:T.Vector3,lean:number,lookDown:number,voice:boolean,shock:boolean,kick:number, gaze=0){
    a.body.position.set(-a.side*lean*.17,.56-lean*.20,lean*.14);
    a.body.rotation.z=a.side*(-lean*.87);
    a.head.root.rotation.y=-a.side*(.66+gaze);
    const nod=voice?Math.sin(t*16)*2:0;
    a.head.setPose({headPitch:lookDown*40+nod,headRoll:a.side*lookDown*4});
    const blink=(t+a.side*.45+7)%3.31;
    a.head.setExpression(voice&&Math.sin(t*21)>.08?'neutralTalk':shock?'worried':'blank',{blink:blink<.10});
    a.body.updateWorldMatrix(true,true);
    for(let i=0;i<2;i++){
      const z=a.z+(i===0?.25:-.18);
      const shoulder=v(a.x-a.side*(.12+lean*.31),.56+.46-lean*.27,z+lean*.16);
      const hand=i===0?frontHand:v(a.x-a.side*.20,.67,z+.03);
      const elbow=shoulder.clone().lerp(hand,.52).add(v(a.side*.11,-.12,i===0?.07:-.07));
      limb(a.arm[i][0],shoulder,elbow);limb(a.arm[i][1],elbow,hand);a.arm[i][2].position.copy(hand);
      const hip=v(a.x,.52,z);
      const shoe=v(a.x-a.side*.42,.09,z+.02);
      if(i===0&&a.side===1)shoe.lerp(v(book.position.x+.08,.074,book.position.z+.257),kick);
      const knee=v(a.x-a.side*.40,.46,z+.02).lerp(v(.62,.34,.84),i===0&&a.side===1?kick:0);
      limb(a.legs[i][0],hip,knee);limb(a.legs[i][1],knee,shoe);a.legs[i][2].position.copy(shoe);
    }
  }
  function aim(eye:Point,target:Point,fov:number,t:number){
    camera.position.set(game.position.x+eye[0],eye[1],game.position.z+eye[2]-t*.029);
    camera.lookAt(game.position.x+target[0],target[1],game.position.z+target[2]);
    camera.fov=fov;camera.updateProjectionMatrix();
  }
  function draw(frame:number){
    const t=frame/30;
    const lift=ease(t,13.36,14.48);
    const seat=ease(t,20.25,21.16);
    const unload=ease(lift,.19,.43);
    const reset=ease(seat,.51,.91);
    const wobble=.012*Math.sin(t*29)*(
      Math.exp(-8*Math.max(0,t-.1))+
      Math.exp(-8*Math.max(0,t-1.02))*ease(t,.99,1.04));
    const theta=Math.atan2(shim,1.30);
    pivot.rotation.x=theta*unload*(1-reset)+wobble;
    book.position.set(.22*lift*(1-seat),.05,.73+.65*lift*(1-seat));
    book.rotation.y=-.10*lift*(1-seat);
    tiles.forEach((tile,i)=>{
      const [x,z,yaw]=arrangement[i];
      const go=ease(t,13.92+i*.043,16.61+i*.025);
      const edge=i>=7;
      const saved=ease(t,21.07,22.54);
      const fallen=i===6||i===7;
      const travel=go*(edge?.400+i*.004:.45+i*.019);
      tile.position.set(x+(i%3-1)*.075*go,1.124,z+travel*(1-.22*saved));
      tile.rotation.set(0,yaw+(i%2?-1:1)*.28*go,0);
      if(fallen){
        const drop=ease(t,16.38+(i-6)*.27,17.05+(i-6)*.29);
        tile.position.z+=drop*.48+saved*travel*.22;
        tile.position.y-=drop*1.03;
        tile.rotation.x=drop*(Math.PI*(i-4));
      }else if(edge){
        tile.position.z=Math.min(.79,tile.position.z);
      }
    });
    const slap=ease(t,.40,1.03)*(1-ease(t,1.16,1.64));
    const objection=ease(t,2.15,2.61)*(1-ease(t,4.27,4.83))+.72*ease(t,8.70,9.12)*(1-ease(t,10.24,10.75));
    const reach=ease(t,11.60,13.35)*(1-ease(t,14.65,15.63));
    const catchIt=ease(t,15.43,16.22)*(1-ease(t,22.20,23.10));
    const catchLeft=ease(t,15.82,16.56)*(1-ease(t,17.74,18.45));
    const toe=ease(t,18.86,20.14)*(1-ease(t,21.26,22.41));
    const leftHand=v(-1.02,.72,.25).lerp(v(-.53,1.177,.39),slap)
      .lerp(v(-.76,1.43,.21),objection).lerp(v(-.57,1.15,.75),catchLeft);
    const rightHand=v(1.01,.72,.26).lerp(v(book.position.x+.25,.13,book.position.z-.04),reach)
      .lerp(v(.41,1.17,.79-.21*ease(t,21.07,22.54)),catchIt);
    pose(left,t,leftHand,.14*objection+.54*catchLeft,.56*ease(t,11.41,12.26)+.40*ease(t,28.03,28.57),
      isSpeaking(0,t)||isSpeaking(2,t)||isSpeaking(3,t),t>14.72&&t<17.85,0,-.30*ease(t,27.9,28.5));
    pose(right,t,rightHand,.98*reach+.44*catchIt+.10*toe,.85*reach+.46*catchIt,
      isSpeaking(1,t)||isSpeaking(4,t),t>15.52&&t<16.71,toe);
    const shot=shots.filter(s=>s.t<=t).length-1;
    const current=shots[shot];
    aim(current.eye,current.target,current.fov,t-current.t);
    boundary.value=-.9+.025*Math.sin(t*.23);
    renderer.render(scene,camera);
  }

  return {draw,dispose(){
    const resources=new Set<T.Material|T.BufferGeometry|T.Texture>();
    scene.traverse(object=>{
      if(!(object instanceof T.Mesh))return;
      resources.add(object.geometry);
      for(const material of [object.material].flat()){
        // Avatar geometries and maps are cached by the shared engine.
        if(object.geometry===geometry)resources.add(material);
        if(material instanceof T.MeshBasicMaterial&&material.map)resources.add(material.map);
      }
    });
    // Dispose local materials and renderer. Shared avatar geometries remain cached.
    for(const resource of resources){
      if(resource===geometry||resource===pipGeo||resource instanceof T.Material||resource instanceof T.Texture)resource.dispose();
    }
    renderer.dispose();
  }};
}




