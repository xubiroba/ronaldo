import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,spring} from 'remotion';
import {z} from 'zod';
import {useCaptionFont} from './studio-src/remotion/Captions';
import {build} from './scene';
import {samples} from './timeline';

const span=z.tuple([z.number(),z.number()]);
const schema=z.object({
  audio:z.string(),
  anchors:z.array(span),
  pages:z.array(z.array(z.object({text:z.string(),startMs:z.number(),endMs:z.number()}))),
  mimic:z.array(span),
});
type Props=z.infer<typeof schema>;
const defaults:Props={audio:'',anchors:[],pages:[],mimic:[]};
function Picture({source,clock,cover,mimic}:{source:number;clock:number;cover:boolean;mimic:Props['mimic']}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const stage=useRef<ReturnType<typeof build>|null>(null);
  const {width,height}=useVideoConfig();
  useLayoutEffect(()=>{
    stage.current=build(canvas.current!,width,height);
    return ()=>stage.current?.dispose();
  },[width,height]);
  useLayoutEffect(()=>stage.current?.draw(source,cover,clock,mimic),[source,clock,cover,mimic]);
  return <canvas ref={canvas} width={width} height={height} style={{width,height}}/>;
}

function Captions({frame,pages}:{frame:number;pages:Props['pages']}) {
  const ready=useCaptionFont();
  const ms=frame*1000/30;
  const page=pages.find(p=>p.length&&ms>=p[0].startMs&&ms<p[p.length-1].endMs+90);
  if(!ready||!page)return null;
  return <div style={{position:'absolute',top:1330,left:115,right:160,textAlign:'center',
    fontFamily:'CaptionFont, Arial, sans-serif',fontSize:66,lineHeight:1.12,color:'#fff4e3',
    WebkitTextStroke:'8px #21251f',paintOrder:'stroke fill',textShadow:'0 4px 13px #131918'}}>
    {page.filter(token=>ms>=token.startMs).map((token,i)=>{
      const settle=spring({frame:frame-token.startMs*30/1000,fps:30,config:{damping:18,stiffness:185,mass:.62}});
      return <React.Fragment key={token.startMs}>{i>0?' ':''}<span style={{display:'inline-block',
        color:ms<token.endMs?'#ffdc8c':undefined,transform:`scale(${.94+.06*settle})`}}>{token.text}</span></React.Fragment>;
    })}
  </div>;
}

function retime(frame:number,anchors:Props['anchors']) {
  const next=anchors.findIndex(([output])=>output>frame);
  if(next<1)return frame;
  const [from,source]=anchors[next-1], [to,end]=anchors[next];
  return source+(end-source)*(frame-from)/(to-from);
}

function Film({mode='video',...props}:Props & {mode?:'video'|'board'|'cover'}) {
  const frame=useCurrentFrame();
  const source=mode==='board'?samples[frame]:mode==='cover'?71:retime(frame,props.anchors);
  return <AbsoluteFill style={{background:'#27342d'}}>
    <Picture source={source} clock={frame} cover={mode==='cover'} mimic={props.mimic}/>
    {mode==='video'&&props.audio?<><Audio src={staticFile(props.audio)}/><Captions frame={frame} pages={props.pages}/></>:null}
  </AbsoluteFill>;
}
const Board=(props:Props)=><Film {...props} mode="board"/>;
const Cover=(props:Props)=><Film {...props} mode="cover"/>;
registerRoot(()=><>
  <Composition id="GrupoErrado" component={Film} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={900}/>
  <Composition id="Previa" component={Film} schema={schema} defaultProps={defaults} width={432} height={768} fps={30} durationInFrames={900}/>
  <Composition id="Storyboard" component={Board} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={samples.length}/>
  <Composition id="ReferenciaCapa" component={Cover} schema={schema} defaultProps={defaults} width={1080} height={1920} fps={30} durationInFrames={1}/>
</>);

