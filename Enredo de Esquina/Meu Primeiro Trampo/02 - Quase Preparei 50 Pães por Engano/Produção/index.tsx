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
  dialogue:z.object({worker:z.array(z.array(z.number())),customer:z.array(z.array(z.number()))}),
});
type Props=z.infer<typeof schema>;
const defaults:Props={audio:'',anchors:[],pages:[],dialogue:{worker:[],customer:[]}};
const samples=[0,...shots.map(s=>s.still),35,320,444,563,623,744,860];

function Picture({frame,dialogue,clock}:{frame:number;clock:number;dialogue?:Props['dialogue']}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    engine.current=build(canvas.current!,width,height);
    return ()=>{engine.current?.dispose();engine.current=null;};
  },[width,height]);
  useLayoutEffect(()=>engine.current?.draw(frame,dialogue,clock),[frame,dialogue,clock]);
  return <canvas ref={canvas} width={width} height={height} style={{width,height}}/>;
}

const textStyle:React.CSSProperties={fontFamily:'CaptionFont,Arial,sans-serif',color:'#fcf4e4',
  WebkitTextStroke:'8px #242723',paintOrder:'stroke fill',textShadow:'0 4px 13px #131918'};
const crop:React.CSSProperties={position:'absolute',left:113,right:145,textAlign:'center'};

function StoryGraphics({frame:f}:{frame:number}) {
  if(f<36)return <div style={{...crop,...textStyle,top:246,fontSize:59}}>50 pães?!</div>;
  if(f>=152 && f<218 || f>=378 && f<447){
    const replay=f>=378;
    const pop=spring({frame:f-(replay?378:152),fps:30,config:{damping:17,stiffness:180}});
    return <div style={{...crop,top:332,display:'flex',justifyContent:'center',gap:20,
      fontFamily:'CaptionFont,Arial,sans-serif',transform:'scale('+(0.93+.07*pop)+')'}}>
      {(replay?['50','15']:['50']).map((n,i)=><div key={n} style={{
        background:i?'#284d44':'#efdbb5',color:i?'#fff0c8':'#533826',padding:'12px 35px',
        borderRadius:12,fontSize:95,textDecoration:replay&&!i?'line-through':'none',
        boxShadow:'0 7px 18px #32241966',
      }}>{n}</div>)}
    </div>;
  }
  if(f>=36&&f<152 || f>=323&&f<378 || f>=447&&f<564){
    const text=f>=544?'Isso. É 15!':f>=447?'Quinze, 1–5?':null;
    const start=f>=544?544:f>=447?447:f>=323?323:36;
    const progress=Math.min(1,(f-start)/42);
    return <div style={{...crop,top:344,display:'flex',justifyContent:'center'}}>
      <div style={{borderRadius:24,background:text&&f<544?'#284d44':'#efdbb5',
        color:text&&f<544?'#fff0c8':'#284d44',fontFamily:'CaptionFont,Arial,sans-serif',
        padding:'20px 34px',fontSize:48,boxShadow:'0 7px 18px #32241966'}}>
        {text??<div style={{display:'flex',alignItems:'center',gap:15}}>
          <span style={{fontSize:38}}>▶</span>
          {Array.from({length:16},(_,i)=><span key={i} style={{display:'inline-block',width:8,
            height:14+(i*23%37),borderRadius:5,background:i/16<progress?'#284d44':'#ac9979'}}/>)}
          <span style={{fontSize:31}}>{f>=323?'Repetindo':'Áudio'}</span>
        </div>}
      </div>
    </div>;
  }
  return null;
}

function Titles({clock,frame,pages}:{clock:number;frame:number;pages:Props['pages']}){
  const ready=useCaptionFont();
  if(!ready)return null;
  const ms=clock*1000/30;
  const activePage=[...pages].reverse().find(p=>p.length&&ms>=p[0].startMs&&ms<p[p.length-1].endMs+110);
  const cue=rehearsal.find(([start,end])=>frame>=start&&frame<end);
  return <>
    <StoryGraphics frame={frame}/>
    <div style={{...crop,...textStyle,top:1390,fontSize:65,lineHeight:1.15}}>
      {activePage?activePage.filter(t=>ms>=t.startMs).map((t,i)=>{
        const pop=spring({frame:clock-t.startMs*30/1000,fps:30,config:{damping:19,stiffness:190,mass:.65}});
        return <React.Fragment key={i}>{i?' ':''}<span style={{display:'inline-block',
          transform:'scale('+(0.92+.08*pop)+')',color:ms<t.endMs?'#ffdc8c':undefined}}>{t.text.trim()}</span></React.Fragment>;
      }):!pages.length?cue?.[2]:null}
    </div>
  </>;
}

function sourceFrame(frame:number, anchors:Props['anchors']){
  const i=anchors.findIndex(([output])=>output>frame);
  if(i<1)return frame;
  const [start,sourceStart]=anchors[i-1];
  const [end,sourceEnd]=anchors[i];
  return sourceStart+(sourceEnd-sourceStart)*(frame-start)/(end-start);
}

function Film({board=false,...props}:Props & {board?:boolean}){
  const current=useCurrentFrame();
  const clock=board?samples[current]:current;
  const frame=board?clock:sourceFrame(clock,props.anchors);
  return <AbsoluteFill style={{background:'#242e30'}}>
    <Picture frame={frame} clock={clock} dialogue={props.dialogue}/>
    <Titles frame={frame} clock={clock} pages={props.pages}/>
    {!board&&props.audio?<Audio src={staticFile(props.audio)}/>:null}
  </AbsoluteFill>;
}

const Board=(props:Props)=><Film {...props} board/>;
registerRoot(()=><>
  <Composition id="CinquentaPaes" component={Film} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={samples.length}/>
</>);
