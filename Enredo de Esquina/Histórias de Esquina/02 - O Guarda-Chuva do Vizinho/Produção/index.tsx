import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {z} from 'zod';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build,coverFrame,samples,continuity} from './scene';
import timing from './timing.json';

const schema=z.object({clean:z.boolean()});
type Props=z.infer<typeof schema>;

function Picture({frame,talk}:{frame:number;talk:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    engine.current=build(ref.current!,width,height);
    return ()=>{engine.current?.dispose();engine.current=null;};
  },[width,height]);
  useLayoutEffect(()=>{engine.current?.draw(frame,talk);},[frame,talk]);
  return <canvas ref={ref} width={width} height={height} style={{width,height}}/>;
}

const caption:React.CSSProperties={
  position:'absolute',left:110,right:138,textAlign:'center',fontFamily:'CaptionFont,Arial,sans-serif',
  fontSize:62,lineHeight:1.12,color:'#fff5df',WebkitTextStroke:'8px #282620',
  paintOrder:'stroke fill',textShadow:'0 5px 11px #282620',letterSpacing:-.7,
};
function Titles({frame}:{frame:number}){
  const ready=useCaptionFont();
  const ms=frame*1000/30;
  const page=timing.pages.find(words=>ms>=words[0].startMs&&ms<words[words.length-1].endMs+90);
  if(!ready)return null;
  return <>
    {page&&<div style={{...caption,top:1344}}>
      {page.map((word,i)=>{
        const start=word.startMs*30/1000;
        const pop=spring({frame:frame-start,fps:30,config:{damping:19,stiffness:208,mass:.68}});
        return <React.Fragment key={i}>{i?' ':''}<span style={{
          display:'inline-block',transform:'translateY('+(1-pop)*4+'px) scale('+(.94+.06*pop)+')',
          color:ms>=word.startMs&&ms<word.endMs?'#ffd579':'#fff5df',
        }}>{word.text}</span></React.Fragment>;
      })}
    </div>}
  </>;
}

function Film({clean,board=false,cover=false,check=false}:{clean:boolean;board?:boolean;cover?:boolean;check?:boolean}){
  const current=useCurrentFrame();
  const frame=cover?coverFrame:check?continuity[current]:board?samples[current]:current;
  const ms=frame*1000/30;
  const talk=timing.dialogue.find(([start,end])=>ms>=start&&ms<end)?.[2]??0;
  return <AbsoluteFill style={{background:'#adccd0'}}>
    <Picture frame={frame} talk={talk}/>
    {!clean&&<Titles frame={frame}/>}
    {!board&&!cover&&!check&&<Audio src={staticFile('audio/Mix final.wav')}/>}
  </AbsoluteFill>;
}
const Main=(props:Props)=><Film {...props}/>;
const Board=(props:Props)=><Film {...props} board/>;
const Check=(props:Props)=><Film {...props} check/>;
const Cover=(props:Props)=><Film {...props} cover/>;
const format={width:1080,height:1920,fps:30,schema};
registerRoot(()=><>
  <Composition {...format} id="GuardaChuva" component={Main} defaultProps={{clean:false}} durationInFrames={900}/>
  <Composition {...format} id="Storyboard" component={Board} defaultProps={{clean:true}} durationInFrames={samples.length}/>
  <Composition {...format} id="Continuidade" component={Check} defaultProps={{clean:true}} durationInFrames={continuity.length}/>
  <Composition {...format} id="CapaReferencia" component={Cover} defaultProps={{clean:true}} durationInFrames={1}/>
</>);



