import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {z} from 'zod';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import {samples,shutters} from './timeline';

const token=z.object({text:z.string(),startMs:z.number(),endMs:z.number()});
const schema=z.object({
  audio:z.string(),
  anchors:z.array(z.tuple([z.number(),z.number()])),
  pages:z.array(z.array(token)),
  bossSpeech:z.array(z.tuple([z.number(),z.number()])),
});
type Props=z.infer<typeof schema>;
const defaults:Props={audio:'',anchors:[],pages:[],bossSpeech:[]};

function Picture({frame,bossSpeech,clock}:{frame:number;clock:number;bossSpeech:Props['bossSpeech']}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    engine.current=build(canvas.current!,width,height);
    return ()=>{engine.current?.dispose();engine.current=null;};
  },[width,height]);
  useLayoutEffect(()=>{engine.current?.draw(frame,bossSpeech,clock);},[frame,bossSpeech,clock]);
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
  const flash=Math.max(0,...shutters.map(f=>1-(frame-f)/4).filter(value=>value<=1));
  return <>
    {frame<50?<div style={{...type,top:246,fontSize:61}}>Arrumei tudo…<br/>ao contrário.</div>:null}
    {frame>=409&&frame<507?<div style={{...type,top:255,fontSize:48}}>
      <span style={{color:'#ffdc8c',fontSize:61}}>PVPS</span><br/>Primeiro que vence,<br/>primeiro que sai.
    </div>:null}
    {activePage?<div style={{...type,top:1335}}>
      {activePage.filter(t=>ms>=t.startMs).map((t,i)=>{
        const settle=spring({frame:clock-t.startMs*30/1000,fps:30,config:{damping:19,stiffness:190,mass:.65}});
        return <React.Fragment key={i}>{i>0?' ':''}<span style={{display:'inline-block',
          transform:'scale('+(0.92+.08*settle)+')',color:ms<t.endMs?'#ffdc8c':undefined}}>{t.text}</span></React.Fragment>;
      })}
    </div>:null}
    {flash>0?<AbsoluteFill style={{background:'#fff5de',opacity:.72*flash}}/>:null}
  </>;
}
function sourceFrame(frame:number,anchors:Props['anchors']){
  const i=anchors.findIndex(([output])=>output>frame);
  if(i<1)return frame;
  const [start,sourceStart]=anchors[i-1];
  const [end,sourceEnd]=anchors[i];
  return sourceStart+(sourceEnd-sourceStart)*(frame-start)/(end-start);
}
function Film({board=false,...props}:Props & {board?:boolean}){
  const current=useCurrentFrame();
  const frame=board?samples[current]:sourceFrame(current,props.anchors);
  const clock=board?frame:current;
  return <AbsoluteFill style={{background:'#242e30'}}>
    <Picture frame={frame} clock={clock} bossSpeech={props.bossSpeech}/>
    <Titles clock={clock} frame={frame} pages={props.pages}/>
    {props.audio&&!board?<Audio src={staticFile(props.audio)}/>:null}
  </AbsoluteFill>;
}
const Board=(props:Props)=><Film {...props} board/>;
registerRoot(()=><>
  <Composition id="Prateleira" component={Film} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={samples.length}/>
</>);
