import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import timing from './timing.json';

function Film(){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const canvas=useRef<HTMLCanvasElement>(null);
  const stage=useRef<ReturnType<typeof build>|null>(null);
  const ready=useCaptionFont();
  useLayoutEffect(()=>{
    stage.current=build(canvas.current!,width,height);
    return ()=>stage.current?.dispose();
  },[width,height]);
  useLayoutEffect(()=>stage.current?.draw(frame,timing.marks,timing.words),[frame]);
  const ms=frame*1000/30;
  const page=timing.pages.find(p=>ms>=p[0].startMs&&ms<=p[p.length-1].endMs+85);
  return <AbsoluteFill style={{background:'#284d44'}}>
    <canvas ref={canvas} width={width} height={height}/>
    {ready&&page&&<div style={{position:'absolute',top:height*.699,left:width*.08,right:width*.13,
      textAlign:'center',fontFamily:'CaptionFont, Arial, sans-serif',fontSize:width*.061,lineHeight:1.1,
      color:'#fff4e3',WebkitTextStroke:(width*.0074)+'px #21251f',paintOrder:'stroke fill',textShadow:'0 4px 13px #131918'}}>
      {page.map((token,i)=>{
        const age=frame-token.startMs*30/1000;
        const settle=spring({frame:Math.max(0,age),fps:30,config:{damping:18,stiffness:185,mass:.62}});
        return <React.Fragment key={i}>{i?' ':''}<span style={{display:'inline-block',
          visibility:age<0?'hidden':undefined,color:ms<=token.endMs?'#ffdc8c':undefined,
          transform:'scale('+(.94+.06*settle)+')'}}>{token.text}</span></React.Fragment>;
      })}
    </div>}
    <Audio src={staticFile('audio/Mix.wav')}/>
  </AbsoluteFill>;
}
registerRoot(()=><Composition id="HojeEuSouRodrigo" component={Film} width={1080} height={1920} fps={30} durationInFrames={900}/>);

