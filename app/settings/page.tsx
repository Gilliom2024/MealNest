"use client";
import { useEffect, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { authenticatedClient } from "@/lib/supabase/data";
type Palette={cream:string;surface:string;oat:string;sage:string;basil:string;tomato:string;berry:string;ink:string};
const presets:Array<{id:string;label:string;colors:Palette}>=[
{id:"pop",label:"Kitchen pop",colors:{cream:"#fff4ec",surface:"#ffffff",oat:"#f2c9b9",sage:"#43b7a1",basil:"#087f6d",tomato:"#ff5d4a",berry:"#c52f74",ink:"#20252b"}},
{id:"citrus",label:"Citrus market",colors:{cream:"#fff9e8",surface:"#ffffff",oat:"#f2d58c",sage:"#a5c94e",basil:"#34783d",tomato:"#ff8a00",berry:"#d63868",ink:"#263126"}},
{id:"ocean",label:"Ocean picnic",colors:{cream:"#effbfc",surface:"#ffffff",oat:"#aee0e4",sage:"#30b9ad",basil:"#007c91",tomato:"#ff6559",berry:"#6557cf",ink:"#17333a"}},
{id:"confetti",label:"Confetti",colors:{cream:"#f8f4ff",surface:"#ffffff",oat:"#d9caf4",sage:"#42c6a5",basil:"#6151bd",tomato:"#ff6542",berry:"#e23488",ink:"#29243a"}},
{id:"watermelon",label:"Watermelon",colors:{cream:"#fff1f3",surface:"#ffffff",oat:"#f5bdc7",sage:"#6fd09a",basil:"#11865c",tomato:"#ff4f67",berry:"#b72b6b",ink:"#30232a"}},
{id:"blueberry",label:"Blueberry lemon",colors:{cream:"#f3f5ff",surface:"#ffffff",oat:"#c9d0f5",sage:"#f1cf48",basil:"#3346a8",tomato:"#ff7a45",berry:"#7551c9",ink:"#202642"}},
{id:"midnight",label:"Midnight neon",colors:{cream:"#171b27",surface:"#222838",oat:"#3c465f",sage:"#43d6bd",basil:"#36c9b0",tomato:"#ff705c",berry:"#ff4f9a",ink:"#f6f7fb"}},
{id:"neutral",label:"Clean neutral",colors:{cream:"#f5f6f7",surface:"#ffffff",oat:"#d7dadd",sage:"#829b91",basil:"#245e50",tomato:"#e65f45",berry:"#9d3e68",ink:"#25282d"}}];
const fields:Array<[keyof Palette,string]>=[["cream","Page background"],["surface","Cards and panels"],["oat","Borders"],["basil","Primary buttons"],["tomato","Accent"],["berry","Secondary accent"],["sage","Soft accent"],["ink","Text"]];
function rgb(hex:string){const v=hex.slice(1);return parseInt(v.slice(0,2),16)+" "+parseInt(v.slice(2,4),16)+" "+parseInt(v.slice(4,6),16)}
function apply(colors:Palette){Object.entries(colors).forEach(([key,value])=>document.documentElement.style.setProperty("--"+key,rgb(value)))}
export default function SettingsPage(){const[palette,setPalette]=useState<Palette>(presets[0].colors);const[active,setActive]=useState("pop");const[saved,setSaved]=useState(false);
useEffect(()=>{async function load(){try{let value=localStorage.getItem("mealnest-palette");let theme=localStorage.getItem("mealnest-theme")||"pop";const account=await authenticatedClient();if(account){const {data}=await account.supabase.from("profiles").select("theme,theme_palette").eq("id",account.user.id).maybeSingle();if(data?.theme_palette){value=JSON.stringify(data.theme_palette);theme=data.theme||"custom";localStorage.setItem("mealnest-palette",value);localStorage.setItem("mealnest-theme",theme)}}if(value){const colors=JSON.parse(value);setPalette(colors);setActive(theme);apply(colors)}}catch{localStorage.removeItem("mealnest-palette")}}load()},[]);
function choose(id:string,colors:Palette){setActive(id);setPalette(colors);setSaved(false);apply(colors)}
function change(key:keyof Palette,value:string){const next={...palette,[key]:value};setPalette(next);setActive("custom");setSaved(false);apply(next)}
async function save(){localStorage.setItem("mealnest-theme",active);localStorage.setItem("mealnest-palette",JSON.stringify(palette));const account=await authenticatedClient();if(account)await account.supabase.from("profiles").update({theme:active,theme_palette:palette,updated_at:new Date().toISOString()}).eq("id",account.user.id);setSaved(true)}
return <AppShell title="Appearance"><div className="grid gap-5 xl:grid-cols-[1fr_360px]"><section className="rounded-lg border border-oat bg-surface p-5 shadow-soft"><h1 className="text-2xl font-black">Choose a look</h1><p className="mt-2 text-ink/65">Start with a palette, then adjust every color.</p><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{presets.map(item=><button key={item.id} onClick={()=>choose(item.id,item.colors)} className={"relative rounded-lg border p-4 text-left "+(active===item.id?"border-basil ring-2 ring-basil/20":"border-oat hover:bg-cream")}><span className="mb-3 flex h-8 overflow-hidden rounded-md">{[item.colors.cream,item.colors.basil,item.colors.tomato,item.colors.berry].map((color,index)=><span key={index} className="flex-1" style={{backgroundColor:color}}/>)}</span><span className="font-semibold">{item.label}</span>{active===item.id?<Check size={17} className="absolute right-3 top-3 text-basil"/>:null}</button>)}</div></section><section className="h-fit rounded-lg border border-oat bg-surface p-5 shadow-soft xl:sticky xl:top-24"><h2 className="text-lg font-bold">Custom colors</h2><p className="mt-1 text-sm text-ink/60">Changes preview instantly.</p><div className="mt-5 grid gap-3">{fields.map(([key,label])=><label key={key} className="flex items-center gap-3"><input type="color" value={palette[key]} onChange={e=>change(key,e.target.value)} className="h-11 w-14 cursor-pointer rounded-md border border-oat p-1"/><span className="flex-1 text-sm font-semibold">{label}</span><span className="font-mono text-xs uppercase text-ink/55">{palette[key]}</span></label>)}</div><div className="mt-6 grid grid-cols-[1fr_auto] gap-2"><Button onClick={save}>{saved?"Saved":"Save appearance"}</Button><button onClick={()=>choose("pop",presets[0].colors)} aria-label="Reset colors" title="Reset colors" className="grid h-11 w-11 place-items-center rounded-lg border border-oat"><RotateCcw size={18}/></button></div>{active==="custom"?<p className="mt-3 text-sm font-semibold text-tomato">Custom palette</p>:null}</section></div></AppShell>}





