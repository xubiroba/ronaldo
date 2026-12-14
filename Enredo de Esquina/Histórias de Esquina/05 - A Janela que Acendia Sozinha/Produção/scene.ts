import * as T from 'three';
import {Avatar} from './studio-src/engine/avatar/build';
import type {CharacterDef} from './studio-src/schema/cast';

const cream=0xf3d7a7, teal=0x245952, ochre=0xbd8046, walnut=0x955832, iron=0x364140;
const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number,number];
type Shot={t:number; name:string; eye:Point; target:Point; fov:number};
export const shots:Shot[]=[
  {t:0,name:'A janela e a placa',eye:[4.37,1.94,1.63],target:[4.23,1.64,-1.72],fov:65},
  {t:5.25,name:'Nando atravessa para observar',eye:[1.31,3.6,7.71],target:[2.50,1.37,1.81],fov:69},
  {t:10.7,name:'Um minuto antes',eye:[-.85,2.15,6.55],target:[.85,1.88,4.05],fov:52},
  {t:14.02,name:'O primeiro ônibus',eye:[4.8,3.75,10.5],target:[8.74,1.17,3.80],fov:59},
  {t:18.15,name:'Os far�is no vidro',eye:[3.35,1.77,2.50],target:[4.20,1.53,-1.73],fov:54},
  {t:24.3,name:'A mesma janela vista da rua',eye:[1.18,5.95,10.15],target:[4.77,1.16,2.76],fov:67},
];
export const samples=[0,13,34,55,85,101,157,171,250,322,378,396,426,478,536,546,564,592,626,654,727,741,768,791,819,843,870,899];
export const coverFrame=46;

export function build(canvas:HTMLCanvasElement,width:number,height:number){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();
  scene.background=new T.Color(0x81869a);
  scene.fog=new T.Fog(0x81869a,18,41);
  const camera=new T.PerspectiveCamera(43,width/height,.08,60);
  scene.add(new T.HemisphereLight(0xc5d3fc,0x676582,1.38));
  const sun=new T.DirectionalLight(0xffcb9c,1.08);
  sun.position.set(-7,3,4);scene.add(sun);

  // World-space shade crosses pavement, slats, and clothes in the same place.
  // Its low diagonal edge comes from an offscreen building; the awning stays put.
  const boundary={value:-.9};
  const shadeDepth={value:-1};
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
         gl_FragColor.rgb*=mix(vec3(1.0),vec3(0.53,0.62,0.76),max(street,awning));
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
  box(scene,0xbaaa94,-3.43,-.095,.05,21.85,.18,7.25);
  box(scene,0xd1bd9d,-3.43,-.07,3.58,21.85,.2,.20);
  const stones=new T.InstancedMesh(geometry,mat(0xffffff),1600);
  const dummy=new T.Object3D();const color=new T.Color();
  for(let row=0;row<25;row++)for(let col=0;col<64;col++){
    if(col>50){dummy.scale.setScalar(0);dummy.updateMatrix();stones.setMatrixAt(row*64+col,dummy.matrix);continue;}
    const grain=(Math.sin(row*193.83+col*61.34)*.5+.5);
    dummy.position.set((col-32)*.39+(row%2)*.194,-.013+grain*.008,(row-12)*.289);
    dummy.scale.set(.377,.03,.277);dummy.rotation.y=(grain-.5)*.06;dummy.updateMatrix();
    const i=row*64+col;stones.setMatrixAt(i,dummy.matrix);
    color.set(['#baa88e','#c6b39b','#b7aa96','#d0bc9c','#a99e89'][Math.floor(grain*4.99)]);
    stones.setColorAt(i,color);
  }
  scene.add(stones);
  
  for(let i=-12;i<=7;i++)box(scene,0xbba987,i*.88,-.117,5.02,.47,.011,.075);
  // Cross street follows the bakery wall around the corner.
  box(scene,0x77777a,12,-.16,-1.1,8.9,.11,12.6);
  for(let i=0;i<5;i++)box(scene,0xbba987,11.75,-.103,-5.5+i*1.03,.074,.012,.53);
  box(scene,0xa49788,14,-.056,-1.16,2.7,.12,10.07);
  box(scene,0x968280,15,1.45,-2.42,4.2,2.9,4.8);
  box(scene,0xb99c85,17.1,2.13,-6.12,4.6,4.26,3.1);
  box(scene,0xb5a29b,11.7,1.82,-8.55,4.75,3.64,3.0);
  box(scene,0xb99580,6.9,1.41,-8.2,4.25,2.82,3.2);
  for(const [x,z,h] of [[13.0,-2.8,2.94],[9.45,-6.95,3.7],[5.0,-6.55,2.9]]){
    box(scene,0x8f7871,x+.04,h,z,2.4,.12,.34);
    for(let i=0;i<3;i++)box(scene,0x495462,x+i*.64,.65+h*.45,z+.03,.40,.76,.09);
  }
  box(scene,0x927e78,16,-.05,2.9,7,.11,1.75);
  box(scene,cream,13.44,1.11,1.65,.10,2.22,.10);
  box(scene,teal,13.44,2.27,1.65,.31,.16,.20);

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
    box(scene,x<1?0x324747:0x20343e,x,1.44,-1.73,x<1?.82:2.40,x<1?1.80:1.35,.065);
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


  const nando = new Avatar({
    skin:'#995d43', hair:{style:'curly',color:'#2e2726'},
    outfit:{torso:{kind:'plain',color:'#ab5c36'},sleeves:{color:'#ab5c36',length:.52},
      legs:{color:'#3a4756',shoes:'#373132'}}
  },'blank');
  nando.root.scale.setScalar(.338);scene.add(nando.root);

  // The reflection is drawn on the outer pane, ahead of the dark interior.
  const reflection = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ sweep:{value:-.25}, strength:{value:0}, lampHeight:{value:.37} },
    vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 st; uniform float sweep; uniform float strength; uniform float lampHeight;
      void main(){
        vec2 p=vec2(st.x-sweep+(st.y-.50)*.29,st.y-lampHeight);
        float a=length(p*vec2(5.5,2.4));
        float b=length((p-vec2(.23,.025))*vec2(5.5,2.4));
        float broad=exp(-2.8*min(a*a,b*b));
        float lamps=exp(-37.*min(a*a,b*b));
        float glint=exp(-12.*abs(p.y)) * broad;
        gl_FragColor=vec4(mix(vec3(1.,.67,.25),vec3(1.,.96,.77),clamp(lamps+glint*.42,0.,1.)),
          strength*clamp(broad*.63+lamps*.9+glint*.20,0.,.98));
      }`
  });
  const glass=new T.Mesh(new T.PlaneGeometry(2.39,1.345),reflection);
  glass.position.set(4.12,1.44,-1.693);scene.add(glass);
  sign('FECHADO','',4.88,1.94,-1.608,.85,.25);
  for(const x of [4.88-.21,4.88+.21])box(scene,iron,x,2.067,-1.591,.015,.115,.013);
  for(const x of [2.94,5.3])box(scene,teal,x,1.46,-1.684,.046,1.39,.046);

  // A clock across the street gives the observer a second clue.
  box(scene,iron,1.25,1.45,4.04,.085,2.90,.085);
  box(scene,teal,1.25,2.76,4.04,.70,.49,.16);
  const timeCanvas=document.createElement('canvas');timeCanvas.width=400;timeCanvas.height=200;
  const ctx=timeCanvas.getContext('2d')!;
  const clockTexture=new T.CanvasTexture(timeCanvas);clockTexture.colorSpace=T.SRGBColorSpace;
  const clock=new T.Mesh(new T.PlaneGeometry(.65,.325),new T.MeshBasicMaterial({map:clockTexture,side:T.DoubleSide,toneMapped:false}));
  clock.position.set(1.25,2.76,4.126);scene.add(clock);
  let shown='';
  function setClock(time:string){
    if(shown===time)return;
    ctx.fillStyle='#182928';ctx.fillRect(0,0,400,200);
    ctx.fillStyle='#f7d391';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 112px monospace';ctx.fillText(time,200,108);
    clockTexture.needsUpdate=true;shown=time;
  }

  const bus=new T.Group();scene.add(bus);
  const busGreen=0x3d6b55, busCream=0xf1d5a0, rubber=0x262b2c;
  box(bus,busGreen,0,.67,0,1.52,.80,4.02);
  box(bus,busCream,0,1.36,0,1.49,.69,3.94);
  box(bus,busGreen,0,1.78,-.05,1.49,.18,3.87);
  box(bus,0x314b52,0,1.38,1.993,1.28,.49,.024);
  box(bus,busCream,0,1.37,2.014,.045,.51,.035);
  box(bus,iron,0,.51,2.03,1.50,.13,.115);
  box(bus,iron,0,.788,2.019,.47,.19,.02);
  for(let j=0;j<4;j++)box(bus,0x66736a,-.16+j*.106,.79,2.036,.065,.025,.014);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      box(bus,0x354f54,side*.753,1.38,-1.39+i*.88,.025,.43,.71);
      box(bus,0x708782,side*.769,1.53,-1.39+i*.88,.012,.035,.64);
    }
    for(const z of [-1.24,1.18]){
      const wheel=new T.Mesh(new T.CylinderGeometry(.34,.34,.18,16),mat(rubber));
      wheel.rotation.z=Math.PI/2;wheel.position.set(side*.73,.35,z);bus.add(wheel);
      const hub=new T.Mesh(new T.CylinderGeometry(.14,.14,.19,12),mat(0x9a9c88));
      hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position).x=side*.754;bus.add(hub);
    }
    const headlamp:T.Mesh=box(bus,0xffffff,side*.524,.79,2.025,.26,.19,.028);
    headlamp.material=new T.MeshBasicMaterial({color:0xffe0a0});
    box(bus,0xdb7347,side*.58,.72,-2.028,.15,.14,.035);
  }
  const route=box(bus,0x1e302e,0,1.71,2.004,.84,.16,.02);
  const routeCanvas=document.createElement('canvas');routeCanvas.width=384;routeCanvas.height=72;
  const routeCtx=routeCanvas.getContext('2d')!;routeCtx.fillStyle='#172e2c';routeCtx.fillRect(0,0,384,72);
  routeCtx.font='bold 42px monospace';routeCtx.textAlign='center';routeCtx.fillStyle='#ffcf83';routeCtx.fillText('01  CENTRO',192,52);
  const routeMap=new T.CanvasTexture(routeCanvas);routeMap.colorSpace=T.SRGBColorSpace;
  const routePlate=new T.Mesh(new T.PlaneGeometry(.84,.16),new T.MeshBasicMaterial({map:routeMap}));
  routePlate.position.copy(route.position);routePlate.position.z+=.012;bus.add(routePlate);

  const streetPool=new T.Mesh(new T.PlaneGeometry(4.9,2.9),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){vec2 p=(st-.5)*2.;float a=pow(max(0.,1.-dot(p,p)),2.);gl_FragColor=vec4(1.,.73,.37,a*.32);}`
  }));
  streetPool.rotation.x=-Math.PI/2;streetPool.position.y=.023;scene.add(streetPool);
  const path=new T.CatmullRomCurve3([v(10.9,0,-2.8),v(10.2,0,.85),v(9.82,0,4.88),v(7.74,0,6.37),v(5.24,0,5.65),v(1.75,0,5.25),v(-4.35,0,5.27)]);
  const contact=new T.Mesh(new T.PlaneGeometry(1.3,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){gl_FragColor=vec4(.11,.09,.10,.44*(1.-smoothstep(.1,.51,length(st-.5))));}`
  }));
  contact.rotation.x=-Math.PI/2;scene.add(contact);
  return {
    draw(frame:number,_talk:number){
      const t=frame/30;
      const opening=t<5.25, replay=t>=24.3;
      const approach=t>=13.2;
      const shift=ease(t,7.5,10.65);
      const step=(t-7.5)*10;
      const walking=ease(t,7.5,7.82)*(1-ease(t,10.27,10.65));
      nando.root.position.set(T.MathUtils.lerp(2.05,.12,shift), .034*Math.abs(Math.sin(step))*walking, T.MathUtils.lerp(2.02,4.38,shift));
      nando.root.rotation.y=T.MathUtils.lerp(-.61,-2.57,ease(t,10.3,11.1));
      nando.root.visible=t>=5.25&&t<18.15;
      const turn=ease(t,12.6,13.65);
      nando.setPose({'L.hipPitch':Math.sin(step)*31*walking,'R.hipPitch':-Math.sin(step)*31*walking,
        'L.shoulderPitch':-Math.sin(step)*25*walking,'R.shoulderPitch':Math.sin(step)*25*walking,
        'L.shoulderRoll':5,'R.shoulderRoll':6,headYaw:-26*turn+6*Math.sin(t*1.5),headPitch:-4+Math.sin(t*2.8)});
      nando.setExpression('blank',{blink:t%3.91>.48&&t%3.91<.59,look:[.022*turn,0]});
      contact.position.set(nando.root.position.x,.023,nando.root.position.z);
      contact.visible=nando.root.visible;
      setClock(t<13.2?'05:59':'06:00');

      const eventTime= opening ? t-.10 : replay ? t-25.15 : t-18.15;
      const drive=ease(eventTime,-4.7,5.6);
      const position=path.getPointAt(drive),direction=path.getTangentAt(drive);
      bus.position.copy(position);bus.rotation.y=Math.atan2(direction.x,direction.z);
      bus.visible=approach&&!opening;
      streetPool.visible=bus.visible;
      streetPool.position.x=position.x+direction.x*2.25;
      streetPool.position.z=position.z+direction.z*2.25;
      streetPool.rotation.z=-bus.rotation.y;
      reflection.uniforms.strength.value=ease(eventTime,0,.26)*(1-ease(eventTime,2.65,3));
      reflection.uniforms.sweep.value=1.02-1.24*ease(eventTime,0,3);
      reflection.uniforms.lampHeight.value=.53+.10*ease(eventTime,0,3);

      const shot=[...shots].reverse().find(s=>s.t<=t)??shots[0];
      const target=v(...shot.target);
      if(shot.t===14.02){
        const follow=ease(t,14.02,18.15);
        target.x-=.38*follow;target.z+=1.21*follow;
      }
      const push=ease(t,shot.t,shot.t+6.3)*.051;
      camera.position.copy(v(...shot.eye).lerp(target,push));
      camera.lookAt(target);camera.fov=shot.fov;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){
      const resources=new Set<T.Material|T.BufferGeometry|T.Texture>();
      scene.traverse(node=>{
        if(!(node instanceof T.Mesh))return;
        resources.add(node.geometry);
        for(const material of (Array.isArray(node.material)?node.material:[node.material])){
          resources.add(material);
          if(material.map)resources.add(material.map);
        }
      });
      resources.forEach(resource=>resource.dispose());renderer.dispose();
    }
  };
}

