import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'O preto no balcão',eye:[.12,2.04,2.80],target:[1.14,1.21,-.54],fov:41},
  {t:3.96,name:'Da padaria à esquina',eye:[-1.12,2.43,6.80],target:[-.65,1.30,.45],fov:44},
  {t:5.77,name:'Abriu na esquina',eye:[-1.05,1.53,4.96],target:[-2.67,1.39,1.89],fov:49},
  {t:6.78,name:'Dinossauros por dentro',eye:[-2.21,1.11,4.62],target:[-2.79,1.83,2.05],fov:49},
  {t:10.50,name:'Volta correndo',eye:[.07,2.40,5.77],target:[-.14,1.30,1.04],fov:45},
  {t:12.58,name:'O menino espera no toldo',eye:[3.13,1.54,3.05],target:[2.41,.94,.22],fov:40},
  {t:15.09,name:'A troca',eye:[1.91,1.80,4.65],target:[2.12,1.15,.35],fov:43},
  {t:18.04,name:'O maior dos dois',eye:[2.35,1.23,4.54],target:[2.27,1.27,.35],fov:45},
  {t:20.65,name:'Quer trocar de novo?',eye:[3.06,1.01,3.48],target:[2.36,1.25,.39],fov:48},
  {t:24.53,name:'Só até a outra esquina',eye:[1.38,1.28,3.76],target:[1.76,1.25,.24],fov:46},
  {t:27.68,name:'Uma esquina de vantagem',eye:[-.82,1.93,6.49],target:[1.28,1.35,1.17],fov:47},
];
export const coverFrame=246;
export const samples=shots.map((shot,i)=>Math.round((shot.t+((shots[i+1]?.t??30)-shot.t)*.57)*30));
export const continuity=shots.flatMap((shot,i)=>[.15,.85].map(f=>Math.round((shot.t+((shots[i+1]?.t??30)-shot.t)*f)*30)));

export function build(canvas:HTMLCanvasElement,width:number,height:number){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();
  scene.background=new T.Color(0x8197a1);
  scene.fog=new T.Fog(0x8197a1,18,41);
  const camera=new T.PerspectiveCamera(43,width/height,.08,60);
  scene.add(new T.HemisphereLight(0xe6f1ff,0x989491,2.10));
  const sun=new T.DirectionalLight(0xffe5c1,1.34);
  sun.position.set(-5,8,3);scene.add(sun);

  // World-space shade crosses pavement, slats, and clothes in the same place.
  // Its low diagonal edge comes from an offscreen building; the awning stays put.
  const boundary={value:-.9};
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
  const canopy=box(scene,teal,2.7,2.74,-.62,7.04,.115,2.47);canopy.rotation.x=.15;
  for(let i=0;i<18;i++){
    const x=-.62+i*.39;
    box(scene,i%3===0?0x33746a:teal,x,2.48,.60,.383,.23,.09);
    box(scene,0x5b8b79,x,2.38,.66,.359,.021,.016);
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
  const benchZ=.02, benchX=-1.13;
  for(const x of [-2.57,.31]){
    box(scene,iron,x,.29,benchZ,.11,.58,.49);
    box(scene,iron,x,.69,benchZ-.23,.10,.56,.10);
    box(scene,iron,x,.065,benchZ,.21,.11,.54);
  }
  for(let i=0;i<5;i++)box(scene,i%2?0xa16b40:walnut,benchX,.545,benchZ-.23+i*.12,3.38,.084,.103);
  for(let i=0;i<3;i++){
    box(scene,i%2?0xa4693f:walnut,benchX,.70+i*.116,benchZ-.254,3.38,.095,.076);
    for(const x of [-2.57,.31])box(scene,0x5f544a,x,.70+i*.116,benchZ-.210,.034,.022,.012);
  }

  // A counter just inside the bakery door. A warm practical separates the
  // dry shop from the cool, wet street.
  const counter=new T.Group();scene.add(counter);
  box(counter,walnut,.67,.48,-.63,1.0,.96,.59);
  box(counter,0xf8dfb4,.67,.99,-.63,1.09,.075,.67);
  for(let i=0;i<9;i++)box(counter,i%2?0xae7547:0x9a603a,.23+i*.109,.52,-.326,.072,.86,.025);
  box(counter,teal,.48,1.075,-.77,.30,.08,.22);
  const practical=new T.PointLight(0xffbf79,14,4,2);
  practical.position.set(1.38,2.22,-.68);scene.add(practical);
  const puddles=new T.Group();scene.add(puddles);
  for(const [x,z,rx,rz] of [[-2.9,2.32,.69,.3],[-1.0,2.77,.41,.18],[1.98,1.81,.49,.21],[3.7,2.87,.59,.29]]){
    const mesh=new T.Mesh(new T.CircleGeometry(1,13),new T.MeshBasicMaterial({color:0x92b1bc,transparent:true,opacity:.25,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;mesh.rotation.z=x;mesh.scale.set(rx,rz,1);mesh.position.set(x,.017,z);puddles.add(mesh);
  }

  function actor(skin:string,hair:CharacterDef['hair']['style'],hairColor:string,shirt:string,pants:string,stripe?:string){
    const avatar=new Avatar({skin,hair:{style:hair,color:hairColor},outfit:{
      torso:stripe?{kind:'stripes',color:shirt,color2:stripe,bands:5}:{kind:'plain',color:shirt},
      sleeves:{color:shirt,length:.52},legs:{color:pants,shoes:'#373132'},
    }},'blank');
    avatar.root.scale.setScalar(.338);scene.add(avatar.root);
    avatar.root.traverse(item=>{
      if(item instanceof T.Mesh)(Array.isArray(item.material)?item.material:[item.material]).forEach(receive);
    });
    return avatar;
  }
  const adult=actor('#a46c51','curly','#2d261f','#ae5d35','#344d5c');
  const boy=actor('#d89b6d','sidePart','#422f23','#3e7287','#513e30','#e2cf9d');
  adult.root.scale.setScalar(.357);
  boy.root.scale.setScalar(.263);
  const adultHand=adult.handAnchor('L');
  const boyHand=boy.handAnchor('R');
  const handA=v(0,0,0), handB=v(0,0,0);

  const print=document.createElement('canvas');print.width=256;print.height=256;
  const ctx=print.getContext('2d')!;
  const rex=[
    '.........#####','........######','........####..','........#####.',
    '##.....####...','.##...######..','..########..#.','...########...',
    '....######....','.....##.##....','.....##..##...','.....###.###..',
  ];
  ctx.fillStyle='#f3c66d';ctx.fillRect(0,0,256,256);
  function dinosaur(x:number,y:number,scale:number,color:string,flip:number){
    ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);
    ctx.fillStyle=color;
    rex.forEach((row,j)=>[...row].forEach((pixel,i)=>{if(pixel==='#')ctx.fillRect((i-7)*5,(j-6)*5,5,5);}));
    ctx.fillStyle='#fff0b2';ctx.fillRect(21,-25,5,5);ctx.restore();
  }
  dinosaur(128,82,1.85,'#235c53',1);
  dinosaur(50,39,.65,'#7a4c6a',-1);
  dinosaur(195,35,.73,'#316e80',1);
  dinosaur(100,162,.60,'#316e80',1);
  dinosaur(151,162,.62,'#8d554c',-1);
  ctx.fillStyle='#fff0b2';
  for(const [x,y] of [[83,100],[171,110],[148,46],[33,160],[224,166],[120,227]])ctx.fillRect(x,y,8,8);
  const map=new T.CanvasTexture(print);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const clothTop=new T.MeshStandardMaterial({color:0x171e24,roughness:.84,side:T.DoubleSide});
  const insidePlain=new T.MeshStandardMaterial({color:0x313b44,roughness:.9,side:T.DoubleSide});
  const insideDino=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9,emissive:0x805429,emissiveIntensity:.12});
  function umbrella(radius:number,dino:boolean){
    const group=new T.Group();scene.add(group);
    const top=new T.Group();top.position.y=.87;group.add(top);
    box(group,0x525b60,0,.43,0,.022,.94,.022);
    box(group,0x18222a,0,-.052,0,.055,.20,.054);
    box(group,0x18222a,0,-.161,.053,.054,.048,.135);
    box(group,0x18222a,0,-.116,.107,.054,.10,.041);
    box(group,dino?0x9d704f:0x414d52,0,.08,0,.059,.035,.06);
    const cloth=new T.Group();top.add(cloth);
    const ribs=8;
    for(let i=0;i<ribs;i++){
      const a=i*2*Math.PI/ribs, b=(i+1)*2*Math.PI/ribs;
      const points:number[]=[]; const uv:number[]=[]; const index:number[]=[];
      for(let row=0;row<=4;row++){
        const t=Math.max(.008,row/4), r=radius*t;
        for(let col=0;col<=3;col++){
          const k=col/3, scallop=Math.sin(Math.PI*k)*.025*t;
          points.push(r*T.MathUtils.lerp(Math.cos(a),Math.cos(b),k),-.36*t*t+scallop,r*T.MathUtils.lerp(Math.sin(a),Math.sin(b),k));
          uv.push(.5+(k-.5)*t*1.24,t);
          if(row<4&&col<3){const o=row*4+col; index.push(o,o+1,o+4,o+1,o+5,o+4);}
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
      const inside=new T.Mesh(geo,dino?insideDino:insidePlain);inside.position.y=-.012;
      cloth.add(new T.Mesh(geo,clothTop),inside);
      const rib=new T.BufferGeometry().setFromPoints(Array.from({length:5},(_,j)=>{
        const t=j/4; return v(Math.cos(a)*radius*t,-.36*t*t-.023,Math.sin(a)*radius*t);
      }));
      cloth.add(new T.Line(rib,new T.LineBasicMaterial({color:0xa1a4a0,transparent:true,opacity:.68})));
    }
    const folded=new T.Group();group.add(folded);
    const fabric=new T.Mesh(new T.CylinderGeometry(.015,.083,.63,8),clothTop);
    fabric.position.y=.54;folded.add(fabric);
    box(folded,0x292f35,0,.45,0,.15,.057,.15).rotation.y=Math.PI/4;
    return {group,cloth,folded};
  }
  const big=umbrella(1.06,true);
  const small=umbrella(.71,false);
  function deploy(item:ReturnType<typeof umbrella>,open:number){
    item.folded.visible=open<.16;
    item.cloth.visible=open>=.16;
    const spread=.05+.95*open;
    item.cloth.scale.set(spread,1+(1-open)*.59,spread);
  }
  const drops=710;
  const rainData=new Float32Array(drops*6);
  const rainGeo=new T.BufferGeometry();
  const rainPosition=new T.BufferAttribute(rainData,3).setUsage(T.DynamicDrawUsage);
  rainGeo.setAttribute('position',rainPosition);
  const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({
    color:0xc8e8ef,transparent:true,opacity:.39,depthWrite:false,
  }));
  rain.frustumCulled=false;scene.add(rain);
  const seed=(n:number)=>{const x=Math.sin(n*127.1+38.9)*43758.5453;return x-Math.floor(x);};

  function shadow(){
    const group=new T.Group();scene.add(group);
    const mesh=new T.Mesh(new T.PlaneGeometry(1.28,.85),new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{},
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; void main(){float r=length((st-.5)*2.);gl_FragColor=vec4(.14,.11,.09,(1.-smoothstep(.08,1.,r))*.29);}'
    }));
    mesh.rotation.x=-Math.PI/2;mesh.position.y=.017;group.add(mesh);return group;
  }
  const contacts=[shadow(),shadow()];
  const mix=T.MathUtils.lerp;
  const ramp=(t:number,a:number,b:number)=>ease(t,a,b);
  const beat=(t:number,a:number,b:number,c:number,d:number)=>ramp(t,a,b)-ramp(t,c,d);
  const pulse=(t:number,a:number,b:number)=>Math.sin(Math.PI*ramp(t,a,b));

  return {
    draw(frame:number,talk:number){
      const t=frame/30;
      boundary.value=100;
      const take=ramp(t,1.34,2.25);
      const exit=ramp(t,2.93,5.73);
      const run=ramp(t,10.49,12.47);
      const leave=ramp(t,27.7,30.35);
      const swap=ramp(t,16.30,16.87);
      const secondSwap=ramp(t,27.30,27.76);
      const walk=pulse(t,2.93,5.73)+pulse(t,10.49,12.47)+pulse(t,27.7,30.35);
      const step=Math.sin(t*(t>10&&t<13?22:15));
      const dx=1.58-4.53*exit+4.55*run-2.65*leave;
      const dz=-.49+2.58*exit-1.72*run+1.33*leave;
      adult.root.position.set(dx,.043*walk*Math.abs(step),dz);
      adult.root.rotation.y=
        -.91-1.21*beat(t,2.88,3.41,5.04,5.75)+
        1.06*beat(t,5.18,5.78,10.04,10.55)+
        2.83*beat(t,10.08,10.65,12.14,13.3)+
        1.48*ramp(t,12.07,13.87)-1.03*ramp(t,27.67,28.59);
      boy.root.visible=t>=12.45;
      boy.root.position.set(2.80-2.00*leave,.036*Math.abs(step+.5)*pulse(t,27.8,30.35),.06+1.83*leave);
      boy.root.rotation.y=-.75+.43*ramp(t,17.2,18.45)-.53*ramp(t,27.5,28.13);
      const openA=beat(t,5.64,6.23,15.00,15.45)+beat(t,18.39,18.89,27.09,27.40)+ramp(t,27.91,28.29);
      const openB=beat(t,27.24,27.58,27.69,28.02);
      const wonder=beat(t,6.17,6.65,9.45,10.15);
      const trade=beat(t,15.87,16.36,16.84,17.32)+beat(t,26.94,27.28,27.75,28.0);
      const boyRaise=beat(t,18.18,18.49,26.93,27.30);
      const lift=beat(t,5.30,5.87,15.0,15.6)+ramp(t,27.8,28.17);
      const lookBack=beat(t,9.15,9.68,10.28,10.62);
      adult.setPose({
        'L.hipPitch':walk*29*step,'R.hipPitch':-walk*29*step,
        'L.shoulderPitch':17+48*take+25*lift+12*trade,
        'R.shoulderPitch':walk*28*step+26*beat(t,25.12,25.45,26.8,27.16),
        'L.shoulderRoll':5+18*trade,'R.shoulderRoll':4,
        torsoPitch:walk*8,headPitch:-23*wonder+8*trade+1.8*Math.sin(t*3),
        headYaw:25*lookBack+(t>13?14:0),headRoll:7*wonder+2*Math.sin(t*2.4),
      });
      boy.setPose({
        'L.hipPitch':pulse(t,27.7,30.35)*25*step,'R.hipPitch':-pulse(t,27.7,30.35)*25*step,
        'L.shoulderPitch':40*beat(t,21.2,21.62,23.32,23.95),
        'R.shoulderPitch':55+34*boyRaise+16*trade,'R.shoulderRoll':7+23*trade,'L.shoulderRoll':8,
        headPitch:-9*boyRaise+9*trade+2*Math.sin(t*3.3),headYaw:-14-10*boyRaise,headRoll:4*Math.sin(t*2.2)*boyRaise,
      });
      adult.setExpression(talk===1?'neutralTalk':wonder>.36?'hollowShock':t>23?'dotSmile':t>12?'dotSmile':'blank',{
        blink:(t%3.25)>.18&&(t%3.25)<.28,mouth:talk===1?(Math.sin(t*33)>0?'smallD':'o'):undefined,
        look:[lookBack*.035, wonder*.034],
      });
      boy.setExpression(talk===2?'neutralTalk':t>18?'dotSmile':'blank',{
        blink:t%3.47>.61&&t%3.47<.73,mouth:talk===2?(Math.sin(t*35)>0?'smallD':'o'):undefined,
        look:[-.025,.019*boyRaise],
      });
      adultHand.getWorldPosition(handA);
      boyHand.getWorldPosition(handB);
      const table=v(1.01,1.070,-.54);
      const reach=v(1.01,1.070,-.54).lerp(handA,take);
      const owner=swap-secondSwap;
      const slid=take<=0?table:reach;
      big.group.position.copy(slid).lerp(handB,owner);
      small.group.position.copy(handB).lerp(handA,owner);
      small.group.visible=boy.root.visible;
      big.group.rotation.set(
        (1-take)*Math.PI/2+.055*walk-.31*wonder-.21*boyRaise,
        -1.57*(1-take)-.28+.62*exit+.10*Math.sin(t*3),
        -(.75-.34*owner)*(1-openA)*take + .17*trade + .045*Math.sin(t*5)*openA,
      );
      small.group.rotation.set(.25+.25*(1-openB),.49,.63*(1-openB)+.08*trade);
      deploy(big,openA);
      deploy(small,openB);
      [adult.root,boy.root].forEach((item,i)=>{
        contacts[i].position.set(item.position.x,.0,item.position.z+.12);
        contacts[i].visible=item.visible;
        contacts[i].scale.setScalar(i===0?1:.74);
      });
      for(let i=0;i<drops;i++){
        const x=-8+seed(i+1)*16, z=.67+seed(i+508)*8.1;
        const y=((seed(i+1030)*5.9-t*(6+seed(i+2021)*3))%5.9+5.9)%5.9;
        const n=6*i, drift=(5.9-y)*.087;
        const covered=(openA>.3&&y<big.group.position.y+.56&&
          Math.hypot(x+drift-big.group.position.x,z-big.group.position.z)<.82*openA);
        const low=covered?-3:y;
        rainData[n]=x+drift; rainData[n+1]=low; rainData[n+2]=z;
        rainData[n+3]=x+drift-.021;rainData[n+4]=low+.186+seed(i+198)*.12;rainData[n+5]=z;
      }
      rainPosition.needsUpdate=true;
      let shot=shots[0];
      for(const candidate of shots){if(candidate.t>t)break;shot=candidate;}
      const amount=ramp(t,shot.t,shot.t+3.5)*.095;
      const target=v(...shot.target);
      const eye=v(...shot.eye);
      if(shot.t===3.96){target.x=mix(-.76,-2.53,ramp(t,3.96,5.77));eye.x+=.64*(target.x+.76);}
      if(shot.t===10.50){target.x=dx+.25;target.z=dz-.27;eye.x=dx+1.15;}
      if(shot.t===27.68){target.x-=1.09*leave;eye.x-=.80*leave;}
      camera.position.copy(eye.lerp(target,amount));camera.lookAt(target);
      camera.fov=shot.fov;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){
      scene.traverse(item=>{
        if(item instanceof T.Mesh||item instanceof T.Line){
          item.geometry.dispose();
          (Array.isArray(item.material)?item.material:[item.material]).forEach(m=>m.dispose());
        }
      });
      map.dispose();
      renderer.dispose();
    }
  };
}




