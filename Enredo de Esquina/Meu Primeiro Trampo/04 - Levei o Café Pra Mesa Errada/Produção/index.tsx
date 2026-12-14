import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {z} from 'zod';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import {samples,coverFrame} from './timeline';

const token=z.object({text:z.string(),startMs:z.number(),endMs:z.number()});
const schema=z.object({
  audio:z.string(),
  anchors:z.array(z.tuple([z.number(),z.number()])),
  pages:z.array(z.array(token)),
  dialogue:z.array(z.tuple([z.number(),z.number(),z.number()])), lowTitles:z.boolean(),
});
type Props=z.infer<typeof schema>;
const defaults:Props={audio:'',anchors:[],pages:[],dialogue:[], lowTitles:false};

function Picture({frame,dialogue,clock}:{frame:number;clock:number;dialogue:Props['dialogue']}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    engine.current=build(canvas.current!,width,height);
    return ()=>{engine.current?.dispose();engine.current=null;};
  },[width,height]);
  useLayoutEffect(()=>{engine.current?.draw(frame,dialogue,clock);},[frame,dialogue,clock]);
  return <canvas ref={canvas} width={width} height={height} style={{width,height}}/>;
}
const type:React.CSSProperties={
  position:'absolute',left:118,right:150,textAlign:'center',fontFamily:'CaptionFont,Arial,sans-serif',
  fontSize:66,lineHeight:1.17,color:'#fcf4e4',WebkitTextStroke:'9px #242723',
  paintOrder:'stroke fill',textShadow:'0 4px 13px #131918',
};
function Titles({clock,frame,pages}:{clock:number;frame:number;pages:Props['pages']}) {
  const ready=useCaptionFont();
  if(!ready)return null;
  const ms=clock*1000/30;
  const activePage=[...pages].reverse().find(p=>p.length&&ms>=p[0].startMs&&ms<p[p.length-1].endMs+100);
  return <>
    {frame<68?<div style={{...type,top:225,fontSize:70}}>DOIS CAFÉS.<br/> <span style={{color:'#ffdc8c'}}>MESA ERRADA?</span></div>:null}
    {activePage?<div style={{...type,top:frame>=579&&frame<649?180:frame>=225&&frame<324?1480:1335}}>
      {activePage.filter(t=>ms>=t.startMs).map((t,i)=>{
        const settle=spring({frame:clock-t.startMs*30/1000,fps:30,config:{damping:19,stiffness:190,mass:.65}});
        return <React.Fragment key={i}>{i>0?' ':''}<span style={{display:'inline-block',
          transform:'scale('+(0.92+.08*settle)+')',color:ms<t.endMs?'#ffdc8c':undefined}}>{t.text}</span></React.Fragment>;
      })}
    </div>:null}
  </>;
}
function sourceFrame(frame:number,anchors:Props['anchors']){
  const i=anchors.findIndex(([output])=>output>frame);
  if(i<1)return frame;
  const [start,sourceStart]=anchors[i-1];
  const [end,sourceEnd]=anchors[i];
  return sourceStart+(sourceEnd-sourceStart)*(frame-start)/(end-start);
}
function Film({board=false,cover=false,...props}:Props & {board?:boolean;cover?:boolean}){
  const current=useCurrentFrame();
  const frame=cover?coverFrame:board?samples[current]:sourceFrame(current,props.anchors);
  const clock=board?frame:current;
  return <AbsoluteFill style={{background:'#242e30'}}>
    <Picture frame={frame} clock={clock} dialogue={props.dialogue}/>
    {props.lowTitles&&!cover?<Titles clock={clock} frame={frame} pages={props.pages}/>:null}
    {props.audio&&!board?<Audio src={staticFile(props.audio)}/>:null}
  </AbsoluteFill>;
}
const Board=(props:Props)=><Film {...props} board/>;
const Cover=(props:Props)=><Film {...props} cover/>;
registerRoot(()=><>
  <Composition id="CapaReferencia" component={Cover} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="Cafe" component={Film} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={samples.length}/>
</>);


