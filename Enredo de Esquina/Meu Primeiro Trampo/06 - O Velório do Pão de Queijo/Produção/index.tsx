import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import timing from './timing.json';

const samples=[0,102,171,248,333,375,391,409,460,475,517,570,624,666,691,718,744,765,812,848,877,899];

function Film({board=false}:{board?:boolean}) {
  const frame=useCurrentFrame();
  const source=board?samples[frame]:frame;
  const {width,height}=useVideoConfig();
  const canvas=useRef<HTMLCanvasElement>(null);
  const stage=useRef<ReturnType<typeof build>|null>(null);
  const fontReady=useCaptionFont();
  useLayoutEffect(()=>{
    stage.current=build(canvas.current!,width,height);
    return ()=>stage.current?.dispose();
  },[width,height]);
  useLayoutEffect(()=>stage.current?.draw(source,timing.lines),[source]);
  const ms=source*1000/30;
  const page=timing.pages.find(p=>ms>=p[0].startMs&&ms<Math.min(p.at(-1)!.endMs+90,
    timing.pages[timing.pages.indexOf(p)+1]?.[0].startMs??Infinity));
  return <AbsoluteFill style={{background:'#27464a'}}>
    <canvas ref={canvas} width={width} height={height} style={{width,height}}/>
    {!board&&<Audio src={staticFile('Mix 06.wav')}/>}
    {fontReady&&page&&<div style={{position:'absolute',top:'70%',left:'9%',right:'14%',textAlign:'center',
      fontFamily:'CaptionFont, Arial, sans-serif',fontSize:width*0.058,lineHeight:1.15,color:'#fff4e3',
      WebkitTextStroke:(width*.007)+'px #21251f',paintOrder:'stroke fill',textShadow:'0 4px 13px #131918'}}>
      {page.filter(word=>ms>=word.startMs).map((word,index)=>{
        const settle=spring({frame:source-word.startMs*30/1000,fps:30,config:{damping:22,stiffness:200,mass:.65}});
        return <React.Fragment key={word.startMs}>{index>0?' ':''}<span style={{display:'inline-block',
          color:ms<word.endMs?'#ffdc8c':undefined,transform:'scale('+(.96+.04*settle)+')'}}>{word.text}</span></React.Fragment>;
      })}
    </div>}
  </AbsoluteFill>;
}
const Board=()=><Film board/>;
registerRoot(()=><>
  <Composition id="Velorio" component={Film} defaultProps={{board:false}} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} width={270} height={480} fps={30} durationInFrames={samples.length}/>
</>);

