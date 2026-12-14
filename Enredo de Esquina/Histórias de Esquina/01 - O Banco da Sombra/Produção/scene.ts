import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'O banco e o recorte de sombra',eye:[4.4,3.15,9.1],target:[-.38,1.62,.0],fov:44},
  {t:4.65,name:'Nando guarda a ponta',eye:[-3.55,2.45,6.2],target:[-.25,1.25,1.48],fov:43},
  {t:7.2,name:'Beto pede licença',eye:[1.86,2.32,6.85],target:[-.46,1.34,1.67],fov:44},
  {t:10,name:'A primeira mudança de sombra',eye:[-.18,5.75,7.54],target:[.14,.91,1.46],fov:42},
  {t:13.8,name:'A segunda mudança aperta os dois',eye:[1.68,2.28,6.25],target:[.60,1.36,1.65],fov:43},
  {t:17.8,name:'Dona Cida entra e pega a cadeira',eye:[5.28,3.38,7.58],target:[1.67,1.36,.06],fov:42},
  {t:20.1,name:'A cadeira atravessa a luz',eye:[2.9,2.49,5.95],target:[2.83,1.35,-.61],fov:43},
  {t:22.6,name:'Beto pergunta',eye:[1.83,2.19,6.98],target:[.77,1.41,1.58],fov:42},
  {t:25.98,name:'Dona Cida responde e aponta',eye:[2.1,2.22,3.46],target:[2.70,1.36,-1.09],fov:40},
  {t:28.21,name:'A cadeira no sol',eye:[3.22,2.96,9.78],target:[2.21,1.36,.31],fov:49},
];
export const samples=shots.map((shot,i)=>Math.round((shot.t+((shots[i+1]?.t??30)-shot.t)*.62)*30));
export const coverFrame=513;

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
          smoothstep(0.2,0.42,shadePosition.z)*(1.0-smoothstep(2.75,2.84,shadePosition.x));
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

  function chair(color:number){
    const group=new T.Group();scene.add(group);
    box(group,color,0,.515,0,.70,.08,.65);
    for(const x of [-.28,.28])for(const z of [-.24,.24]){
      const leg=box(group,color,x,.24,z,.061,.51,.065);leg.rotation.z=-x*.25;leg.rotation.x=z*.23;
    }
    for(const x of [-.28,.28])box(group,color,x,.756,-.285,.060,.49,.064);
    box(group,color,0,.971,-.285,.65,.116,.072);
    box(group,color,0,.807,-.285,.62,.074,.060);
    return group;
  }
  const first=chair(0x659b84), second=chair(0xdeac67);
  second.rotation.y=-.31;second.position.set(3.82,0,1.54);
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
  const nando=actor('#995d43','curly','#2e2726','#ab5c36','#3a4756');
  const beto=actor('#db9d70','sidePart','#402c24','#526879','#655442','#ddd1a2');
  const cida=actor('#b47c58','bun','#a49e94','#8e5970','#483b58');
  for(const x of [-.235,.235]){
    const ring=new T.Mesh(new T.BoxGeometry(.40,.29,.023),new T.MeshBasicMaterial({color:0x3b3231}));
    ring.position.set(x,4.63,.64);
    const glass=new T.Mesh(new T.BoxGeometry(.33,.22,.024),new T.MeshBasicMaterial({color:0xe0bc99,transparent:true,opacity:.23}));
    glass.position.z=.015;ring.add(glass);
    // Hollow frames leave the face decal visible.
    ring.material.transparent=true;ring.material.opacity=.27;
    cida.root.add(ring);
  }

  function shadow(){
    const group=new T.Group();scene.add(group);
    const mesh=new T.Mesh(new T.PlaneGeometry(1.28,.85),new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{},
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; void main(){float r=length((st-.5)*2.);gl_FragColor=vec4(.14,.11,.09,(1.-smoothstep(.08,1.,r))*.29);}'
    }));
    mesh.rotation.x=-Math.PI/2;mesh.position.y=.017;group.add(mesh);return group;
  }
  const benchContact=shadow();benchContact.position.set(-.38,0,1.28);benchContact.scale.set(2.9,1,.82);
  const contacts=[shadow(),shadow(),shadow(),shadow(),shadow()];
  const pose=(avatar:Avatar,sit:number,t:number,phase:number,gesture:number,look:number,pitch:number,walk:number,expression:string,talking:boolean,id:number)=>{
    const step=Math.sin(phase),breath=Math.sin(t*3.4+id)*.65;
    avatar.setPose({'L.hipPitch':sit*82+walk*25*step,'R.hipPitch':sit*78-walk*25*step,
      'L.shoulderPitch':sit*19-walk*22*step+gesture*52,
      'R.shoulderPitch':sit*24+walk*22*step,
      'L.shoulderRoll':4+gesture*21,'R.shoulderRoll':6,
      headPitch:pitch+breath,headYaw:look,headRoll:breath*1.2,torsoPitch:sit*3+gesture*3});
    avatar.setExpression(expression,{blink:((t+id*1.18)%3.76)>.3&&((t+id*1.18)%3.76)<.405,
      mouth:talking?(Math.sin(t*31)>0?'smallD':'o'):undefined,
      look:[Math.sign(look)*.024,pitch>8?-.022:0]});
  };
  return {
    draw(frame:number,talk:number){
      const t=frame/30;
      const firstSlide=ease(t,11.67,12.52), secondSlide=ease(t,14.19,15.17);
      boundary.value=-.59+.72*ease(t,10.36,11.08)+.65*ease(t,13.70,14.24)+1.12*ease(t,16.0,16.65);
      const sitA=ease(t,5.20,5.92), sitB=ease(t,9.13,9.72);
      const stride=ease(t,6.85,8.46);
      nando.root.position.set(.57+.27*firstSlide+.27*secondSlide,-.138*sitA+.05*Math.sin(Math.PI*firstSlide),benchZ+.19*(1-sitA));
      beto.root.position.set(-2.62+1.76*stride+.47*firstSlide+.65*secondSlide,-.138*sitB+.048*Math.sin(Math.PI*firstSlide),benchZ+.42*(1-stride)+.10*(1-sitB));
      beto.root.position.y+=.034*Math.abs(Math.sin(t*11))*Math.sin(Math.PI*stride);
      const squash=Math.sin(Math.PI*secondSlide);
      nando.root.rotation.set(0,.08+.34*ease(t,18,19),-.14*secondSlide-.09*squash);
      beto.root.rotation.set(0,.28+.33*ease(t,22.6,23.3),.12*secondSlide+.09*squash);
      const enter=ease(t,17.45,19.21), drag=ease(t,19.35,21.63), turn=ease(t,21.59,22.05), sitC=ease(t,21.95,22.52);
      first.position.set(2.38+.37*drag,0,.71-1.94*drag);
      first.rotation.y=-.44+.26*drag;
      cida.root.visible=t>=17.37;
      cida.root.position.set(4.28-1.20*enter+.37*drag-.70*turn,.02+.02*Math.sin(t*17)*(t<19.22?1:0)-.16*sitC,1.88-1.24*enter-1.94*drag+.17*turn);
      cida.root.rotation.y=-1.02-.44*ease(t,19.05,19.50)+1.28*turn;
      const point=(ease(t,27.01,27.36)-ease(t,28.17,28.80))*.92;
      const asks=ease(t,24.52,24.78)-ease(t,25.43,25.77);
      const request=ease(t,8.17,8.62)-ease(t,9,9.24);
      const check=ease(t,10.32,10.63)-ease(t,12.14,12.52)+ease(t,13.80,14.15)-ease(t,15.50,16.0);
      pose(nando,sitA,t,0,.0,t>28.21?47:t>18?35:-33,check*17,0,t>15?'worried':'blank',false,0);
      pose(beto,sitB,t,t*11,Math.max(asks,request*.72),t>28.21?45:t>18?28:21,check*19+.7,Math.sin(Math.PI*stride),talk===1?'neutralTalk':t>14?'nervous':'blank',talk===1,1);
      pose(cida,sitC,t,t*11,Math.max(point,1.02*(ease(t,19.13,19.38)-turn)),t>23?-23:2,drag>0&&drag<1?7:0,
        .69*Math.sin(Math.PI*enter)+.75*Math.sin(Math.PI*drag),t>25.97?'smug':'dotSmile',talk===2,2);
      [nando.root,beto.root,cida.root,first,second].forEach((item,i)=>{
        contacts[i].position.set(item.position.x+.05,.0,item.position.z+.12);
        contacts[i].visible=item.visible;
      });
      const shot=[...shots].reverse().find(s=>s.t<=t)??shots[0];
      const amount=ease(t,shot.t,shot.t+3.6)*.085;
      const target=v(...shot.target);
      camera.position.copy(v(...shot.eye).lerp(target,amount));camera.lookAt(target);
      camera.fov=shot.fov;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){renderer.dispose();}
  };
}




