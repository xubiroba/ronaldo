import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'O chinelo entra primeiro',eye:[1.92,1.91,3.98],target:[.97,.75,1.33],fov:42},
  {t:2.25,name:'Os dois no banco',eye:[.23,2.55,6.97],target:[-.40,1.13,1.32],fov:50},
  {t:6.5,name:'O recorte avança',eye:[.06,4.52,5.02],target:[-.25,.53,1.49],fov:49},
  {t:9.65,name:'Ombro com ombro',eye:[1.08,2.06,5.70],target:[.34,1.27,1.30],fov:44},
  {t:14.05,name:'O último pedaço',eye:[2.56,1.91,3.92],target:[1.03,.70,1.35],fov:37},
  {t:18.05,name:'Tá ocupado',eye:[1.48,1.99,5.44],target:[.53,1.25,1.29],fov:46},
  {t:20.25,name:'Por quem?',eye:[-.58,1.82,4.11],target:[.30,1.32,1.34],fov:42},
  {t:22.15,name:'Pelo meu chinelo',eye:[1.56,1.96,5.46],target:[.55,1.20,1.32],fov:46},
  {t:25.55,name:'O único sentado',eye:[.20,2.58,7.83],target:[.00,1.10,1.65],fov:59},
];
export const samples=[14,48,79,134,190,202,251,285,301,376,435,459,492,537,565,620,680,752,767,792,839,886,899];
export const coverFrame=791;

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

  const slipper=new T.Group();
  scene.add(slipper);
  const hand=new T.Group();
  scene.add(hand);
  const wrist=box(hand,0x995d43,.12,0,0,.26,.125,.15);
  wrist.rotation.z=.20;
  box(hand,0xab5c36,.36,.062,-.01,.24,.18,.19).rotation.z=.29;
  const shape=new T.Shape();
  shape.moveTo(-.09,-.23);
  shape.bezierCurveTo(-.15,-.19,-.15,.08,-.14,.17);
  shape.bezierCurveTo(-.13,.285,.105,.29,.152,.19);
  shape.bezierCurveTo(.176,.12,.125,-.10,.11,-.19);
  shape.bezierCurveTo(.08,-.26,-.06,-.26,-.09,-.23);
  const sole=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.030,bevelEnabled:true,bevelThickness:.007,bevelSize:.009,bevelSegments:2}),mat(0x273f46));
  sole.rotation.x=-Math.PI/2;
  slipper.add(sole);
  const footbed=sole.clone();
  footbed.material=mat(0x304b51);
  footbed.position.y=.026;
  footbed.scale.z=.22;
  slipper.add(footbed);
  for(const direction of [-1,1]){
    const curve=new T.CatmullRomCurve3([
      v(direction*.112,.038,.045),v(direction*.079,.100,-.035),v(.006,.099,-.120),v(.006,.036,-.166),
    ]);
    slipper.add(new T.Mesh(new T.TubeGeometry(curve,14,.021,7,false),mat(0xffb63a)));
  }
  for(let i=0;i<4;i++)box(slipper,0x65868c,-.016+i*.021,.036,.128,.010,.002,.090);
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
  const contacts=[shadow(),shadow()];
  const slipperContact=shadow();
  slipperContact.scale.set(.25,1,.53);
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
      const opening=t<2.25;
      const final=t>=25.55;
      const retreat=ease(t,4.05,5.68);
      const squeeze=ease(t,7.05,8.78);
      const last=ease(t,10.03,12.84);
      const hop=(a:number,b:number)=>Math.sin(Math.PI*ease(t,a,b));
      const lean=ease(t,13.12,13.85)-ease(t,16.85,17.32);
      const gesture=ease(t,21.55,22.35)-ease(t,23.48,24.03);
      boundary.value=opening?.84:-1.95+1.1*retreat+.99*squeeze+.73*last+.14*ease(t,13.78,15.55);
      shadeDepth.value=opening?1.98:2.69-.28*retreat-.23*squeeze-.20*last;
      const nandoX=.37+.19*retreat+.13*squeeze+.13*last;
      const betoX=-1.14+.33*retreat+.43*squeeze+.36*last;
      nando.root.position.set(final?1.34:opening?1.92:nandoX,final?0:-.138+.036*hop(7.16,8.5)+.024*hop(10.85,12.48),final?2.17:opening?1.10:benchZ);
      beto.root.position.set(final?-1.36:opening?.11:betoX,final?0:-.138+.047*hop(4.65,5.55)+.041*hop(7.31,8.72)+.026*hop(11.64,12.8),final?2.14:benchZ);
      nando.root.rotation.set(0,final?-.83:opening?-.69:.12-.28*lean,final?-.04:.09*last-.15*lean);
      beto.root.rotation.set(0,final?.98:opening?.50:.22+.25*last,final?.025:-.13*last);
      const nandoLooksDown=lean*26+17*(ease(t,22.46,23.15)-ease(t,24.08,24.82));
      const betoDoubleTake=ease(t,16.49,17.09)-ease(t,18.46,19.21)+ease(t,23.11,23.74);
      pose(nando,final?0:1,t,0,.84*lean+.23*gesture,final?-24:opening?-24:-30+30*lean,final?20:nandoLooksDown,0,'blank',talk===1,0);
      pose(beto,final?0:1,t,0,opening?.38*(1-ease(t,.54,.95)):.11*(ease(t,20.19,20.47)-ease(t,21.12,21.66)),final?25:16+16*betoDoubleTake,final?22:22*betoDoubleTake,0,t>19.45&&!final?'worried':'blank',talk===2,1);
      if (t>=14.05&&t<18.05) nando.root.visible=false;
      else nando.root.visible=true;
      const place=opening?ease(t,.10,.76):ease(t,14.27,15.22);
      const settleTime=opening?.76:15.22;
      const compress=Math.sin(Math.PI*ease(t,settleTime,settleTime+.19));
      const lifted=Math.sin(Math.PI*place);
      slipper.visible=opening||t>=14.05;
      slipper.position.set((final?.59:1.045)+.68*(1-place),.587+.48*(1-place)+.28*lifted,1.365+.34*(1-place));
      slipper.rotation.set(.65*(1-place),-.23+.54*(1-place),-.55*(1-place)+.09*compress);
      slipper.scale.set(1+.04*compress,1-.13*compress,1+.04*compress);
      const release=ease(t,settleTime,settleTime+.34);
      hand.visible=(opening||t>=14.05&&t<18.05)&&release<1;
      hand.position.copy(slipper.position).add(v(.085+.63*release,.113+.22*release,-.09));
      hand.rotation.set(.09, -.19, .15);
      // The inset follows the prop all the way to rubber-to-wood contact.
      slipperContact.visible=slipper.visible;
      slipperContact.position.set(slipper.position.x,.572,slipper.position.z);
      [nando,beto].forEach(({root},i)=>{
        contacts[i].position.set(root.position.x+.05,0,root.position.z+.12);
        contacts[i].visible=root.visible;
      });
      const shot=[...shots].reverse().find(s=>s.t<=t)??shots[0];
      const amount=ease(t,shot.t,shot.t+3.6)*(final?.025:.055);
      const target=v(...shot.target);
      camera.position.copy(v(...shot.eye).lerp(target,amount));camera.lookAt(target);
      camera.fov=shot.fov;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){renderer.dispose();}
  };
}




