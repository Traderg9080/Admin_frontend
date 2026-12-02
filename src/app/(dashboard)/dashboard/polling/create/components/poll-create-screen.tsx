'use client';

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, ImagePlus, Plus, Save, Trash2, UploadCloud, Sparkles, Check, Palette, CalendarDays, Vote, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import { pollingService, PollInput } from "@/services/api/polling.service";

type OptionDraft = { id: string; label: string; imageData?: string };
const uid = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
const localDateTime = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
function readImage(file: File): Promise<string> {
  return new Promise((resolve,reject)=>{
    if (!file.type.startsWith("image/")) return reject(new Error("Choose an image or GIF file."));
    if (file.size > 2 * 1024 * 1024) return reject(new Error("Maximum image/GIF size is 2 MB per file."));
    const reader=new FileReader();
    reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("Could not read image."));
    reader.onerror=()=>reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}
function Toggle({label,description,checked,onChange}:{label:string;description:string;checked:boolean;onChange:(v:boolean)=>void}){
 return <label className="poll-toggle"><span><b>{label}</b><small>{description}</small></span><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/></label>;
}
function UploadTile({title,description,value,onChange}:{title:string;description:string;value?:string;onChange:(v:string|undefined)=>void}){
 async function pick(file?:File){if(!file)return;try{onChange(await readImage(file));}catch(e){toast.error(e instanceof Error?e.message:"Image upload failed.");}}
 return <div className="poll-upload-tile">
  <div className="poll-upload-preview">{value?<img src={value} alt={title}/>:<div><UploadCloud size={25}/><span>Drop image or GIF here</span></div>}</div>
  <div className="flex items-start justify-between gap-2"><div><b>{title}</b><small>{description}</small></div><label className="poll-icon-button" title="Upload image or GIF"><ImagePlus size={17}/><input type="file" accept="image/*" hidden onChange={e=>{void pick(e.target.files?.[0]);e.currentTarget.value="";}}/></label></div>
  {value&&<button type="button" className="poll-remove-link" onClick={()=>onChange(undefined)}>Remove media</button>}
 </div>;
}
export default function PollCreateScreen(){
 const router=useRouter();
 const [question,setQuestion]=useState("");
 const [description,setDescription]=useState("");
 const [category,setCategory]=useState("Community");
 const [options,setOptions]=useState<OptionDraft[]>([{id:uid(),label:""},{id:uid(),label:""}]);
 const [banner,setBanner]=useState<string>();
 const [icon,setIcon]=useState("📊");
 const [theme,setTheme]=useState("#6477e8");
 const [multiple,setMultiple]=useState(false);
 const [showResults,setShowResults]=useState(true);
 const [startsAt,setStartsAt]=useState(()=>localDateTime(new Date()));
 const [endsAt,setEndsAt]=useState(()=>{const d=new Date();d.setDate(d.getDate()+7);d.setHours(23,59,0,0);return localDateTime(d);});
 const [busy,setBusy]=useState(false);
 const [step,setStep]=useState(0);
 const cleanOptions=useMemo(()=>options.filter(o=>o.label.trim()),[options]);
 async function setOptionImage(id:string,file?:File){if(!file)return;try{const imageData=await readImage(file);setOptions(curr=>curr.map(o=>o.id===id?{...o,imageData}:o));}catch(e){toast.error(e instanceof Error?e.message:"Image upload failed.");}}
 async function setBannerFile(file?:File){if(!file)return;try{setBanner(await readImage(file));}catch(e){toast.error(e instanceof Error?e.message:"Image upload failed.");}}
 async function submit(status:"DRAFT"|"ACTIVE"){
  if(question.trim().length<5){toast.error("Write a question with at least 5 characters.");setStep(0);return;}
  if(cleanOptions.length<2){toast.error("Add at least two answer options.");setStep(1);return;}
  if(new Set(cleanOptions.map(o=>o.label.trim().toLowerCase())).size!==cleanOptions.length){toast.error("Answer options must be unique.");setStep(1);return;}
  const start=new Date(startsAt),end=new Date(endsAt);
  if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||end<=start){toast.error("End date must be later than start date.");setStep(2);return;}
  const payload:PollInput & {bannerImage?:string;icon?:string;themeColor?:string;optionImages?:Array<string|null>}={
   question:question.trim(),description:description.trim(),category:category.trim()||"General",options:cleanOptions.map(o=>o.label.trim()),
   optionImages:cleanOptions.map(o=>o.imageData??null),bannerImage:banner,icon,themeColor:theme,
   status,startsAt:start.toISOString(),endsAt:end.toISOString(),allowMultiple:multiple,showResults
  };
  setBusy(true);
  try{await pollingService.create(payload);toast.success(status==="ACTIVE"?"Poll published successfully.":"Draft saved.");router.push("/dashboard/polling");}
  catch(e){toast.error((e as Error & {userMessage?:string}).userMessage|| (e instanceof Error?e.message:"Could not save poll."));}
  finally{setBusy(false);}
 }
 const steps=["Details","Options","Design","Schedule"];
 return <div className="poll-builder space-y-5 pb-10">
  <div className="poll-builder-head">
   <div><button className="poll-back" onClick={()=>router.push("/dashboard/polling")}><ArrowLeft size={15}/> Back to polls</button><div className="poll-kicker"><Sparkles size={13}/> TRADER BRIDGE · POLL STUDIO</div><h1>Create a poll</h1><p>Build a beautiful, interactive poll for your trading community.</p></div>
   <div className="poll-head-actions"><span className="poll-secure-tag"><Check size={13}/> Live backend</span><button className="poll-secondary" disabled={busy} onClick={()=>void submit("DRAFT")}><Save size={15}/> Save draft</button><button className="poll-primary" disabled={busy} onClick={()=>void submit("ACTIVE")}><WandSparkles size={15}/> Publish poll</button></div>
  </div>
  <div className="poll-stepper">{steps.map((s,i)=><button key={s} className={step===i?"active":step>i?"done":""} onClick={()=>setStep(i)}><span>{step>i?<Check size={14}/>:i+1}</span>{s}</button>)}</div>
  <div className="poll-builder-grid">
   <div className="poll-editor">
    {step===0&&<section className="poll-section">
     <div className="poll-section-title"><span className="poll-section-icon"><Vote size={18}/></span><div><h2>Poll details</h2><p>Start with a clear question your community will want to answer.</p></div></div>
     <label className="poll-field">Question <em>*</em><textarea value={question} onChange={e=>setQuestion(e.target.value)} maxLength={240} rows={4} placeholder="What would you like to ask your traders?"/><small>{question.length}/240 characters</small></label>
     <label className="poll-field">Description <span>Optional</span><textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={2000} rows={3} placeholder="Add context, instructions or a short explanation…"/></label>
     <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="poll-field">Category<input value={category} onChange={e=>setCategory(e.target.value)} placeholder="Community"/></label><label className="poll-field">Poll icon<select value={icon} onChange={e=>setIcon(e.target.value)}>{["📊","📈","💡","🗳️","🔥","🎯","💬","🏆","🚀","⭐","💎","🧠"].map(x=><option key={x} value={x}>{x} {({ "📊":"Analytics","📈":"Markets","💡":"Ideas","🗳️":"Voting","🔥":"Trending","🎯":"Feedback","💬":"Discussion","🏆":"Community","🚀":"Launch","⭐":"Featured","💎":"Premium","🧠":"Research"} as Record<string,string>)[x]}</option>)}</select></label></div>
    </section>}
    {step===1&&<section className="poll-section">
     <div className="poll-section-title"><span className="poll-section-icon"><Check size={18}/></span><div><h2>Answer options</h2><p>Add up to 10 choices. Images and animated GIFs are supported.</p></div><button className="poll-add-button" disabled={options.length>=10} onClick={()=>setOptions(c=>[...c,{id:uid(),label:""}])}><Plus size={15}/> Add option</button></div>
     <div className="poll-options-list">{options.map((o,i)=><div className="poll-option-editor" key={o.id}><div className="poll-option-index">{String(i+1).padStart(2,"0")}</div><div className="poll-option-main"><input value={o.label} onChange={e=>setOptions(c=>c.map(x=>x.id===o.id?{...x,label:e.target.value}:x))} placeholder={`Answer option ${i+1}`}/><div className="poll-option-media">{o.imageData?<img src={o.imageData} alt="Option media"/>:<span><ImagePlus size={14}/> Add image / GIF</span>}<label title="Upload image or GIF"><ImagePlus size={14}/><input type="file" accept="image/*" hidden onChange={e=>{void setOptionImage(o.id,e.target.files?.[0]);e.currentTarget.value="";}}/></label>{o.imageData&&<button onClick={()=>setOptions(c=>c.map(x=>x.id===o.id?{...x,imageData:undefined}:x))}>Remove</button>}</div></div><button className="poll-delete-option" disabled={options.length<=2} onClick={()=>setOptions(c=>c.filter(x=>x.id!==o.id))} title="Remove option"><Trash2 size={16}/></button></div>)}</div>
     <div className="poll-note"><Sparkles size={15}/> Animated GIFs play automatically in the preview and voter interface. Maximum 2 MB per image or GIF.</div>
    </section>}
    {step===2&&<section className="poll-section">
     <div className="poll-section-title"><span className="poll-section-icon"><ImagePlus size={18}/></span><div><h2>Poll appearance</h2><p>Give your poll a premium visual identity with a banner and accent color.</p></div></div>
     <UploadTile title="Poll banner" description="Wide image or animated GIF · Recommended 16:9" value={banner} onChange={setBanner}/>
     <div><div className="poll-field-label">Accent color</div><div className="poll-color-row">{["#6477e8","#0d9488","#e58b42","#d65378","#7c5ce7","#27364d"].map(c=><button key={c} onClick={()=>setTheme(c)} className={theme===c?"selected":""} style={{background:c}} aria-label={`Choose ${c}`}/>) }<label className="poll-custom-color">Custom<input type="color" value={theme} onChange={e=>setTheme(e.target.value)}/></label></div></div>
     <div className="poll-note"><Sparkles size={15}/> Your banner and option media are stored with the poll record and shown to users.</div>
    </section>}
    {step===3&&<section className="poll-section">
     <div className="poll-section-title"><span className="poll-section-icon"><CalendarDays size={18}/></span><div><h2>Schedule & settings</h2><p>Control when voting opens and how results are displayed.</p></div></div>
     <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="poll-field">Starts at<input type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label><label className="poll-field">Ends at<input type="datetime-local" min={startsAt} value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></label></div>
     <Toggle label="Multiple answers" description="Allow voters to select more than one option." checked={multiple} onChange={setMultiple}/>
     <Toggle label="Show results to voters" description="Let participants see the result distribution." checked={showResults} onChange={setShowResults}/>
     <div className="poll-publish-summary"><div><b>Ready to publish?</b><small>{cleanOptions.length} answer options · {multiple?"Multiple choice":"Single choice"} · {category}</small></div><span>{icon}</span></div>
    </section>}
    <div className="poll-step-actions"><button className="poll-secondary" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}><ArrowLeft size={14}/> Previous</button>{step<3?<button className="poll-primary" onClick={()=>setStep(s=>Math.min(3,s+1))}>Continue <ArrowLeft className="rotate-180" size={14}/></button>:<button className="poll-primary" disabled={busy} onClick={()=>void submit("ACTIVE")}><WandSparkles size={15}/> {busy?"Publishing…":"Publish poll"}</button>}</div>
   </div>
   <aside className="poll-preview-wrap"><div className="poll-preview-sticky"><div className="poll-preview-head"><div><span><Eye size={13}/> LIVE PREVIEW</span><h3>How voters will see it</h3></div><span className="poll-preview-live"><i/> Live</span></div><article className="poll-preview-card" style={{"--poll-accent":theme} as CSSProperties}>{banner?<img className="poll-preview-banner" src={banner} alt="Poll banner"/>:<div className="poll-preview-banner-empty" style={{background:`linear-gradient(120deg,${theme},#1f2937)`}}><span>{icon}</span><b>YOUR POLL BANNER</b></div>}<div className="poll-preview-body"><div className="poll-preview-meta"><span>{icon} {category||"Community"}</span><span>•</span><span>{multiple?"Multiple choice":"Single choice"}</span></div><h4>{question||"Your poll question will appear here"}</h4><p>{description||"Add a description to give voters more context."}</p><div className="poll-preview-answers">{cleanOptions.map((o,i)=><div className="poll-preview-answer" key={o.id}>{o.imageData?<img src={o.imageData} alt=""/>:<span className="poll-preview-radio"/>}<span>{o.label}</span><small>{String.fromCharCode(65+i)}</small></div>)}{!cleanOptions.length&&<div className="poll-preview-answer muted">Your answer options appear here</div>}</div><div className="poll-preview-footer"><span><Vote size={13}/> Vote now</span><span>Results after voting</span></div></div></article><div className="poll-preview-tip"><Sparkles size={15}/><span><b>Pro tip</b> Use a high-contrast banner and short answer labels to make voting easy on mobile.</span></div></div></aside>
  </div>
 </div>;
}
