import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {z} from 'zod';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import {rehearsal,shots} from './timeline';

const token=z.object({text:z.string(),startMs:z.number(),endMs:z.number()});
const schema=z.object({
  audio:z.string(),
  anchors:z.array(z.tuple([z.number(),z.number()])),
  pages:z.array(z.array(token)),
  dialogue:z.object({boss:z.array(z.array(z.number())),worker:z.array(z.array(z.number()))}),
});
type Props=z.infer<typeof schema>;
const defaults:Props={audio:'',anchors:[],pages:[],dialogue:{boss:[],worker:[]}};
const samples=[...shots.map(s=>s.still),89,121,230,286,311,354,701,792,899];

function Picture({frame,dialogue,clock}:{frame:number;clock:number;dialogue?:Props['dialogue']}) {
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
function Titles({frame,pages}:{frame:number;pages:Props['pages']}){
  const ready=useCaptionFont();
  if(!ready)return null;
  const ms=frame*1000/30;
  const hook=frame<39;
  const activePage=[...pages].reverse().find(p=>p.length&&ms>=p[0].startMs&&ms<p[p.length-1].endMs+125);
  const cue=rehearsal.find(([start,end])=>frame>=start&&frame<end);
  if(!hook&&!activePage&&(pages.length||!cue))return null;
  const base:React.CSSProperties={position:'absolute',left:120,right:155,top:pages.length?1400:1300,
    textAlign:'center',fontFamily:'CaptionFont,Arial,sans-serif',fontSize:66,lineHeight:1.17,
    color:'#fcf4e4',WebkitTextStroke:'9px #242723',paintOrder:'stroke fill',textShadow:'0 4px 13px #131918'};
  return <>
    {hook?<div style={{...base,top:247,fontSize:59}}>Meu primeiro dia</div>:null}
    <div style={base}>
    {activePage?activePage.filter(t=>ms>=t.startMs).map((t,i)=>{
      const p=spring({frame:frame-t.startMs*30/1000,fps:30,config:{damping:19,stiffness:190,mass:.65}});
      return <React.Fragment key={i}>{i>0?' ':''}<span style={{display:'inline-block',transform:'scale('+(0.92+.08*p)+')',
        color:ms<t.endMs?'#ffdc8c':undefined}}>{t.text}</span></React.Fragment>;
    }):!hook&&!pages.length?cue?.[2]:null}
  </div></>;
}
function sourceFrame(frame:number, anchors:Props["anchors"]){
  const i=anchors.findIndex(([output])=>output>frame);
  if(i<1)return frame;
  const [start,sourceStart]=anchors[i-1];
  const [end,sourceEnd]=anchors[i];
  return sourceStart+(sourceEnd-sourceStart)*(frame-start)/(end-start);
}
function Film({board=false,...props}:Props & {board?:boolean}){
  const current=useCurrentFrame();
  const frame=board?samples[current]:sourceFrame(current,props.anchors);
  return <AbsoluteFill style={{background:'#242e30'}}>
    <Picture frame={frame} clock={board?frame:current} dialogue={props.audio?props.dialogue:undefined}/>
    <Titles frame={board?frame:current} pages={props.pages}/>
    {props.audio?<Audio src={staticFile(props.audio)}/>:null}
  </AbsoluteFill>;
}
const Board=(props:Props)=><Film {...props} board/>;
registerRoot(()=><>
  <Composition id="Padaria" component={Film} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={samples.length}/>
</>);


