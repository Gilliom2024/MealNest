"use client";
import { useEffect } from "react";
import { authenticatedClient } from "@/lib/supabase/data";
const vivid={cream:"#fff4ec",surface:"#ffffff",oat:"#f2c9b9",sage:"#43b7a1",basil:"#087f6d",tomato:"#ff5d4a",berry:"#c52f74",ink:"#20252b"};
function apply(colors:Record<string,string>){Object.entries(colors).forEach(([key,hex])=>{const value=hex.slice(1);const rgb=parseInt(value.slice(0,2),16)+" "+parseInt(value.slice(2,4),16)+" "+parseInt(value.slice(4,6),16);document.documentElement.style.setProperty("--"+key,rgb)})}
export function ThemeProvider({children}:{children:React.ReactNode}){useEffect(()=>{async function load(){try{const version=localStorage.getItem("mealnest-theme-version");if(version!=="2"){localStorage.setItem("mealnest-theme","pop");localStorage.setItem("mealnest-palette",JSON.stringify(vivid));localStorage.setItem("mealnest-theme-version","2");apply(vivid)}let value=localStorage.getItem("mealnest-palette");const account=await authenticatedClient();if(account){const {data}=await account.supabase.from("profiles").select("theme,theme_palette").eq("id",account.user.id).maybeSingle();if(data?.theme_palette){value=JSON.stringify(data.theme_palette);localStorage.setItem("mealnest-palette",value);localStorage.setItem("mealnest-theme",data.theme||"custom")}}if(value)apply(JSON.parse(value))}catch{localStorage.removeItem("mealnest-palette")}}load()},[]);return children}



