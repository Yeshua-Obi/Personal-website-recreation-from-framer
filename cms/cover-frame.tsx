import {useRef, useState} from "react";
import {set, useClient, useFormValue, type NumberInputProps} from "sanity";

export function CoverFrame(props: NumberInputProps) {
  const ref = useFormValue([...props.path.slice(0, -1), "video", "asset", "_ref"]);
  const {projectId, dataset} = useClient({apiVersion:"2025-02-19"}).config();
  const file = typeof ref === "string" && /^file-([a-z0-9]+)-(mp4|webm)$/i.exec(ref);
  if (!file) return <p>Upload a video first to choose a frame.</p>;
  const src = `https://cdn.sanity.io/files/${projectId}/${dataset}/${file[1]}.${file[2]}`;
  return <FramePicker key={src} src={src} input={props} />;
}

function FramePicker({src,input}: {src:string; input:NumberInputProps}) {
  const player = useRef<HTMLVideoElement>(null);
  const [duration,setDuration] = useState(0);
  const [failed,setFailed] = useState(false);
  const time = Math.min(input.value ?? 1, Math.max(0, duration - .05));
  if (failed) return <p>Preview unavailable. {input.renderDefault(input)}</p>;
  return <div>
    <video ref={player} src={src} playsInline muted preload="metadata"
      style={{width:"100%", maxWidth:280, aspectRatio:"1", objectFit:"cover", background:"#181715"}}
      onError={()=>setFailed(true)}
      onLoadedMetadata={({currentTarget:v})=>{
        setDuration(v.duration);
        v.currentTime = Math.min(input.value ?? 1, Math.max(0,v.duration - .05));
      }} />
    <input aria-label="Cover frame in seconds" type="range" min="0" max={Math.max(0,duration-.05)}
      step=".05" value={time} disabled={!duration || input.readOnly} style={{width:"100%"}}
      onChange={event=>{
        const next = event.currentTarget.valueAsNumber;
        if (player.current) player.current.currentTime = next;
        input.onChange(set(next));
      }} />
    <small>{time.toFixed(2)}s · Drag to choose the square sleeve preview.</small>
  </div>;
}
