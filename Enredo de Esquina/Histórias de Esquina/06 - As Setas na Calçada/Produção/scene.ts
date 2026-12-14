import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'A última seta',eye:[-1.57,.99,2.66],target:[-2.065,.18,1.66],fov:57},
  {t:3,name:'A freguesa encontra o começo',eye:[1.61,2.72,6.06],target:[1.35,1.64,.96],fov:58},
  {t:7.68,name:'Passos seguem o giz',eye:[-.17,3.31,4.83],target:[-.31,.49,1.98],fov:50},
  {t:10.85,name:'A freguesa abaixa',eye:[.25,1.61,3.01],target:[-1.45,.78,2.03],fov:53},
  {t:12.55,name:'O ângulo da criança',eye:[-1.98,.64,2.63],target:[-2.12,.24,1.66],fov:48},
  {t:14.05,name:'A fresta e o bilhete',eye:[-2.03,.45,2.41],target:[-2.13,.24,1.66],fov:44},
  {t:16.25,name:'O papel sai da fresta',eye:[-1.35,1.48,3.19],target:[-1.52,1.04,1.88],fov:42},
  {t:18,name:'Desenho e agradecimento',eye:[-1.57,1.13,2.85],target:[-1.58,1.14,1.86],fov:58},
  {t:22.55,name:'A criança termina o giz',eye:[-1.86,.95,2.69],target:[-2.0,.12,1.71],fov:49},
  {t:23.70,name:'A criança guarda o bilhete',eye:[-2.16,1.63,3.32],target:[-1.93,.57,1.62],fov:54},
  {t:26.55,name:'O bilhete chega à dona',eye:[2.20,2.19,4.32],target:[1.78,1.04,.63],fov:55},
];
export const samples=[0,26,90,145,210,232,265,316,328,369,389,408,423,456,484,501,550,607,665,677,704,737,780,797,812,844,890,899];
export const coverFrame=12;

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


  // The return wall closes the original bench end, leaving a hand-width gap.
  box(scene,0xa96544,-2.48,1.30,-.04,.38,2.6,3.76);
  box(scene,0xc58b5e,-2.48,2.59,-.04,.43,.10,3.83);
  box(scene,0x8d573d,-2.48,.095,-.04,.39,.19,3.76);
  const arrows:[number,number,number][]=[
    [1.26,1.86,.38],[.78,2.46,.74],[-.06,2.77,1.55],[-.98,2.48,2.01],[-1.64,1.89,2.25],[-1.91,1.70,Math.PI/2],
  ];
  const chalk=document.createElement('canvas');chalk.width=256;chalk.height=256;
  const cx=chalk.getContext('2d')!;
  const line=()=>{cx.beginPath();cx.moveTo(128,220);cx.lineTo(128,55);cx.moveTo(63,120);cx.lineTo(128,52);cx.lineTo(192,120);};
  cx.lineWidth=27;cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#f9e9d1';line();cx.stroke();
  cx.globalCompositeOperation='destination-out';
  for(let i=0;i<2100;i++){
    cx.fillStyle=i%3?'#0004':'#0008';
    cx.fillRect((i*131.71)%256,(i*92.47)%256,1+i%3,1+i%4);
  }
  const chalkMap=new T.CanvasTexture(chalk);chalkMap.colorSpace=T.SRGBColorSpace;
  const chalkMat=new T.MeshBasicMaterial({map:chalkMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const arrowMeshes=arrows.map(([x,z,rotation],i)=>{
    const side=i===5?.59:.49;
    const arrow=new T.Mesh(new T.PlaneGeometry(side,side),chalkMat);
    arrow.rotation.set(-Math.PI/2,0,rotation);
    arrow.position.set(x,.013,z);scene.add(arrow);return arrow;
  });

  const actor=(skin:string,hair:CharacterDef['hair']['style'],hairColor:string,shirt:string,pants:string,scale:number)=>{
    const avatar=new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
      torso:{kind:'plain',color:shirt},
      sleeves:{color:shirt,length:.64},legs:{color:pants,shoes:'#453a36'},
    }},'blank');
    avatar.root.scale.setScalar(scale);scene.add(avatar.root);return avatar;
  };
  const customer=actor('#ad7357','bob','#3d2825','#657d99','#394e57',.342);
  const owner=actor('#ce9270','sidePart','#4e3429','#286e64','#635047',.338);
  const child=actor('#ad7156','curly','#392621','#d0a34c','#53666a',.238);
  box(owner.root,0xf0d6a7,0,2.57,.514,1.22,1.48,.05);
  box(owner.root,0xb98960,0,2.18,.55,.58,.28,.028);

  function shadow(x:number,z:number,w:number,d:number){
    const shade=new T.Mesh(new T.PlaneGeometry(w,d),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; void main(){float r=length((st-.5)*2.);gl_FragColor=vec4(.17,.12,.09,(1.-smoothstep(.17,1.,r))*.30);}'
    }));
    shade.rotation.x=-Math.PI/2;shade.position.set(x,.018,z);scene.add(shade);return shade;
  }
  shadow(-.38,1.34,3.8,.73);
  const customerShadow=shadow(0,0,.86,.62), ownerShadow=shadow(0,0,.8,.6),childShadow=shadow(0,0,.62,.52);
  shadow(2.53,-.02,1.21,.71);
  const dog=new T.Group();dog.position.set(2.50,0,-.12);dog.rotation.y=-.42;scene.add(dog);
  box(dog,0xb57442,0,.31,0,.37,.32,.65);
  box(dog,0xe1b382,0,.295,.242,.325,.27,.27);
  for(const x of [-.125,.125])for(const z of [-.227,.215]){
    box(dog,0xa6683d,x,.13,z,.11,.24,.13);
    box(dog,0xe1b382,x,.055,z+.029,.12,.092,.18);
  }
  const head=new T.Group();head.position.set(0,.46,.32);dog.add(head);
  box(head,0xc1844c,0,.105,0,.35,.33,.31);
  box(head,0xffdcaf,0,.042,.145,.247,.13,.195);
  box(head,0x362826,0,.083,.249,.075,.055,.035);
  for(const x of [-1,1]){
    box(head,0x704533,x*.18,.10,-.037,.087,.23,.141).rotation.z=x*.13;
    box(head,0x2d2320,x*.090,.147,.158,.035,.041,.016);
  }
  box(dog,0x276b63,0,.389,.265,.361,.079,.069);
  const tail=new T.Group();tail.position.set(0,.37,-.29);dog.add(tail);
  box(tail,0xb57442,0,.075,-.089,.086,.085,.235).rotation.x=.63;
  const bowl=new T.Group();bowl.position.set(2.21,0,1.00);scene.add(bowl);shadow(2.21,1.00,.62,.55);
  const cylinder=(color:number,r1:number,r2:number,h:number,y:number)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(r1,r2,h,28),mat(color));mesh.position.y=y;bowl.add(mesh);
  };
  cylinder(0x427376,.218,.167,.094,.058);
  cylinder(0x91c8d3,.175,.175,.009,.104);
  const rim=new T.Mesh(new T.TorusGeometry(.195,.022,8,28),mat(0x36636a));rim.rotation.x=Math.PI/2;rim.position.y=.111;bowl.add(rim);
  const ripple=new T.Mesh(new T.TorusGeometry(.103,.004,5,24),mat(0xa4dbe1));ripple.rotation.x=Math.PI/2;ripple.position.y=.111;bowl.add(ripple);

  const paper=new T.Group();scene.add(paper);
  const paperMesh=box(paper,0xffe9bf,0,0,0,.55,.4,.013);
  const fold=box(paper,0xe1be8d,0,-.017,.01,.53,.018,.009);
  function noteFace(){
    const cv=document.createElement('canvas');cv.width=832;cv.height=608;
    const g=cv.getContext('2d')!;
    g.fillStyle='#f8e7bc';g.fillRect(0,0,832,608);
    g.strokeStyle='#d6b98e';g.lineWidth=4;g.beginPath();g.moveTo(418,12);g.lineTo(413,597);g.stroke();
    g.save();g.translate(397,20);g.rotate(-.045);
    g.strokeStyle='#854d35';g.fillStyle='#ca925f';g.lineJoin='round';g.lineWidth=14;
    g.beginPath();g.moveTo(-112,184);g.quadraticCurveTo(-118,114,-64,95);g.quadraticCurveTo(0,70,69,95);
    g.quadraticCurveTo(137,125,116,207);g.quadraticCurveTo(96,278,0,285);g.quadraticCurveTo(-115,279,-112,184);g.fill();g.stroke();
    for(const x of [-1,1]){
      g.fillStyle='#925a42';g.beginPath();g.moveTo(x*66,104);g.quadraticCurveTo(x*161,72,x*161,184);g.quadraticCurveTo(x*139,241,x*115,200);g.closePath();g.fill();g.stroke();
      g.fillStyle='#593e34';g.beginPath();g.arc(x*53,173,11,0,7);g.fill();
    }
    g.fillStyle='#f3cb9c';g.beginPath();g.ellipse(0,229,52,30,0,0,7);g.fill();
    g.fillStyle='#513934';g.beginPath();g.ellipse(0,212,23,13,0,0,7);g.fill();
    g.strokeStyle='#39736c';g.lineWidth=19;g.beginPath();g.moveTo(-60,280);g.quadraticCurveTo(0,308,58,281);g.stroke();
    g.restore();g.textAlign='center';g.fillStyle='#684130';g.font='italic bold 66px "Comic Sans MS", cursive';
    g.fillText('obrigado por',415,411);g.fillText('cuidar dele',420,501);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(.54,.39),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
    mesh.position.z=.009;paper.add(mesh);return mesh;
  }
  const illustration=noteFace();
  const picking=new T.Group();
  scene.add(picking);
  box(picking,0x657d99,.235,.015,.013,.28,.152,.141);
  box(picking,0xad7357,.083,.005,.038,.135,.136,.13);
  box(picking,0xbe8468,.019,.036,.080,.068,.061,.06);
  const reading=new T.Group();scene.add(reading);
  for(const side of [-1,1]){
    const wrist=box(reading,0x657d99,side*.331,-.228,-.012,.109,.235,.111);
    wrist.rotation.z=side*.31;
    box(reading,0xad7357,side*.282,-.154,.009,.107,.103,.096).rotation.z=side*.28;
    box(reading,0xc0876c,side*.231,-.155,.043,.084,.045,.053).rotation.z=side*.1;
  }
  const hidden=v(-2.169,.152,1.617);
  const reveal=v(-1.58,1.02,1.86);
  const ownerNote=v(1.66,1.024,.69);
  const chalkHand=new T.Group();scene.add(chalkHand);
  box(chalkHand,0xc59d4a,.245,.114,.026,.263,.108,.115).rotation.z=.39;
  box(chalkHand,0xad7156,.138,.078,.02,.12,.103,.112).rotation.z=.39;
  box(chalkHand,0xffedcf,.079,.037,.02,.09,.028,.027).rotation.z=.30;
  const bag=new T.Group();scene.add(bag);
  box(bag,0xb98659,0,0,0,.265,.322,.174);
  box(bag,0x966845,0,.149,0,.243,.035,.157);
  const bagHand=customer.handAnchor('R');
  function pose(avatar:Avatar,t:number,{walk=0,phase=0,look=0,down=0,reach=0,crouch=0,mood='blank',id=0}={}){
    const step=Math.sin(phase),breath=Math.sin(t*2.95+id);
    avatar.setPose({'L.hipPitch':walk*29*step+crouch*45,'R.hipPitch':-walk*29*step+crouch*45,
      'L.kneePitch':Math.max(0,-step)*walk*21-crouch*45,'R.kneePitch':Math.max(0,step)*walk*21-crouch*45,
      'L.shoulderPitch':-walk*23*step+reach*63,'R.shoulderPitch':walk*23*step+reach*35,
      'L.shoulderRoll':5+reach*12,'R.shoulderRoll':7,
      headPitch:down+breath,headYaw:look,headRoll:breath*1.1,torsoPitch:crouch*18});
    const blink=(t+id*1.1)%3.54;
    avatar.setExpression(mood,{blink:blink>.48&&blink<.59,look:[Math.sign(look)*.022,down>8?-.026:0]});
  }

  return {
    draw(frame:number){
      const t=frame/30;
      const memory=t>=22.55&&t<26.55;
      const last=t>=26.55;
      const walk=ease(t,6.08,10.67);
      const crouch=ease(t,10.79,12.51)-ease(t,16.09,17.72);
      const take=ease(t,15.41,16.19);
      const step=(t-6.08)*5.07;
      const walking=ease(t,6.08,6.49)-ease(t,10.31,10.67);
      const cX=1.30-2.55*walk;
      const cZ=2.31+Math.sin(walk*Math.PI)*.55-.23*ease(t,9.42,10.67);
      customer.root.visible=t>=3.0&&!memory&&!(t>=14.05&&t<18)&&!(t>=18&&t<22.55);
      customer.root.position.set(last?1.04:cX,last?0:-.39*crouch+.035*walking*Math.abs(Math.sin(step)),last?1.09:cZ);
      customer.root.rotation.set(last?0:.12*crouch,last?2.23:-.45-1.46*ease(t,6.08,7.34)+.63*ease(t,9.65,10.71),0);
      pose(customer,t,{walk:last?0:walking,phase:step,look:last?14:-17,down:last?11:14+11*crouch,
        crouch:last?0:crouch,reach:last?1-ease(t,27.36,28.03):(.95*ease(t,15.0,15.53)-.25*ease(t,16.52,17.52)),
        mood:t>15?'dotSmile':'worried'});
      owner.root.visible=last||t>=3.0&&t<7.7;
      owner.root.position.set(last?1.89:1.14,0,last?.41:-.82);
      owner.root.rotation.y=last?-.92+1.13*ease(t,28.46,29.45):.31;
      pose(owner,t,{look:last?-18+55*ease(t,28.37,29.42):16,down:last?12:5,reach:last?.48:0,mood:last?'dotSmile':'blank',id:1});
      child.root.visible=memory&&t>=23.70;
      const childKneel=ease(t,23.52,24.21)-ease(t,25.20,25.90);
      child.root.position.set(-1.48,-.24*childKneel,2.08);
      child.root.rotation.set(.16*childKneel,-2.22,0);
      pose(child,t,{look:-14,down:18+18*childKneel,crouch:childKneel,reach:.93*childKneel,mood:'dotSmile',id:2});
      const chalkSweep=ease(t,22.69,23.19);
      chalkHand.visible=memory&&t<23.70;
      chalkHand.position.set(-1.66-.46*chalkSweep+.16*ease(t,23.20,23.68),
        .01+.17*ease(t,23.20,23.68),1.70+.20*ease(t,23.20,23.68));
      sun.color.set(memory?0xffcd80:0xffdb9d);

      customer.root.updateMatrixWorld(true);
      bag.visible=customer.root.visible&&t<10.2;
      bagHand.getWorldPosition(bag.position);bag.position.y-=.2;
      bag.rotation.set(0,customer.root.rotation.y,.12*walking*Math.sin(step));
      for(const [avatar,shade] of [[customer,customerShadow],[owner,ownerShadow],[child,childShadow]] as const){
        shade.visible=avatar.root.visible;shade.position.x=avatar.root.position.x;shade.position.z=avatar.root.position.z;
      }

      const insert=t>=18&&t<22.55;
      const close=t>=14.05&&t<18;
      const handoff=ease(t,26.79,27.59);
      const hide=ease(t,24.24,24.90);
      paper.visible=(t>=10.85)&&(!memory||t>=23.67);
      paper.position.copy(hidden);
      paper.rotation.set(.22,-.16,.23);
      paper.scale.set(.25,.41,1);
      if(close){
        paper.position.lerp(reveal,take);
        paper.rotation.set(.22-.22*take,-.16+.32*take,.23-.45*take);
        paper.scale.set(.25+.28*take,.41+.26*take,1);
      }
      if(insert){
        paper.position.copy(reveal);
        const open=ease(t,18,18.65);
        paper.scale.set(.58+.42*open,.68+.32*open,1);
        paper.rotation.set(.15-.18*open,.07,.055-.09*open);
      }
      if(memory){paper.position.lerp(v(-1.69,.30,1.73),1-hide);}
      if(last){
        paper.position.copy(v(1.34,.99,.81)).lerp(ownerNote,handoff);
        paper.rotation.set(-.43,-.10-.32*handoff,-.11);
        paper.scale.set(.72,.72,1);
      }
      picking.visible=close&&t>=14.90;
      const approach=ease(t,14.90,15.41);
      picking.position.copy(paper.position);
      picking.position.x+=.057+.75*(1-approach);
      picking.position.y+=.03+.13*(1-approach);
      picking.rotation.set(.03,.12,-.11);
      reading.visible=insert;
      reading.position.copy(paper.position);
      reading.rotation.copy(paper.rotation);
      reading.scale.copy(paper.scale);
      illustration.visible=insert&&t>=18.33||last;
      paperMesh.visible=!illustration.visible;
      fold.visible=paperMesh.visible;
      arrowMeshes[5].visible=!memory||t>=23.08;
      tail.rotation.y=Math.sin(t*(last?8.6:4.1))*(last?.43:.15);
      head.rotation.x=.10*Math.sin(t*1.7)+(last?-.13:0);
      head.rotation.y=.12*Math.sin(t*1.25)+.30*ease(t,27.8,28.75);
      ripple.scale.setScalar(.84+.24*Math.sin(t*3.2));

      const shot=[...shots].reverse().find(s=>s.t<=t)??shots[0];
      const target=v(...shot.target);
      const eye=v(...shot.eye);
      if(shot.t===7.68){eye.x+=.50-1.13*ease(t,7.68,10.85);target.x+=.53-1.16*ease(t,7.68,10.85);}
      if(shot.t===14.05){
        const pull=.39*take;
        eye.x+=.32*take;eye.y+=.82*take;eye.z+=pull;
        target.x+=.42*take;target.y+=.73*take;target.z+=.24*take;
      }
      const move=ease(t,shot.t,shot.t+3.3)*.054;
      camera.position.copy(eye.lerp(target,move));camera.lookAt(target);
      camera.fov=shot.fov;camera.updateProjectionMatrix();renderer.render(scene,camera);
    },
    dispose(){renderer.dispose();}
  };
}







