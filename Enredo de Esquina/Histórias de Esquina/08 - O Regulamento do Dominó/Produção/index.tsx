import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,Img,registerRoot,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build,samples} from './scene';
import timing from './timing.json';

function Picture({frame}:{frame:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    engine.current=build(ref.current!,width,height);
    return ()=>{engine.current?.dispose();engine.current=null;};
  },[width,height]);
  useLayoutEffect(()=>{engine.current?.draw(frame);},[frame,width,height]);
  return <canvas ref={ref} width={width} height={height} style={{width,height}}/>;
}

function Dialogue({frame}:{frame:number}){
  const ready=useCaptionFont();
  const t=frame/30;
  const page=timing.pages.find(words=>t>=words[0].start&&t<words[words.length-1].end+.09);
  if(!ready||!page)return null;
  return <div style={{position:'absolute',left:72,right:88,top:1400,textAlign:'center',
    fontFamily:'CaptionFont,Arial,sans-serif',fontSize:61,lineHeight:1.12,color:'#fff5df',
    WebkitTextStroke:'8px #282620',paintOrder:'stroke fill',textShadow:'0 5px 11px #282620'}}>
    {page.map(word=>{
      const active=t>=word.start&&t<word.end;
      const pop=spring({frame:frame-word.start*30,fps:30,config:{damping:20,stiffness:190,mass:.62}});
      return <span key={word.start} style={{display:'inline-block',margin:'0 .15em',color:active?'#ffd579':'#fff5df',
        transform:active?'scale('+(.97+.052*pop)+')':undefined}}>{word.text}</span>;
    })}
  </div>;
}

function Film({board=false}:{board?:boolean}){
  const current=useCurrentFrame();
  const frame=board?samples[current]:current;
  return <AbsoluteFill style={{background:'#a7ccd0'}}>
    <Picture frame={frame}/>
    <Dialogue frame={frame}/>
    {!board&&<Audio src={staticFile('audio/Mix final.wav')}/>}
  </AbsoluteFill>;
}

function Cover(){
  const ready=useCaptionFont();
  return <AbsoluteFill>
    <Img src={staticFile('Primeiro quadro.png')} style={{width:'100%',height:'100%'}}/>
    {ready&&<div style={{position:'absolute',top:133,left:89,right:89,padding:'25px 20px 27px',
      background:'#154941',color:'#ffe1a0',textAlign:'center',fontFamily:'CaptionFont',
      fontSize:98,lineHeight:1.04,letterSpacing:-3,borderRadius:8}}>
      A MESA TEM<br/>REGRA?
    </div>}
  </AbsoluteFill>;
}
const Main=()=> <Film/>;
const Board=()=> <Film board/>;
const format={width:1080,height:1920,fps:30};
registerRoot(()=><>
  <Composition {...format} id="ORegulamentoDoDomino" component={Main} durationInFrames={900}/>
  <Composition {...format} id="Storyboard" component={Board} durationInFrames={samples.length}/>
  <Composition {...format} id="Capa" component={Cover} durationInFrames={1}/>
</>);


