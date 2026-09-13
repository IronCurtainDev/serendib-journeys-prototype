"use client";

import { useEffect } from "react";
import { tours } from "@/lib/data";

type Context = { registerTool:(tool:Record<string,unknown>,options?:{signal:AbortSignal})=>void|Promise<void> };

export function WebMcpTools(){
  useEffect(()=>{
    const context=(document as Document & {modelContext?:Context}).modelContext;
    if(!context?.registerTool)return;
    const lifecycle=new AbortController();
    const register=(tool:Record<string,unknown>)=>{
      try{void Promise.resolve(context.registerTool(tool,{signal:lifecycle.signal})).catch(()=>undefined)}catch{}
    };
    register({
      name:"find_sri_lanka_tours",title:"Find Sri Lanka tours",
      description:"Find prototype journeys by experience and maximum duration.",
      inputSchema:{type:"object",properties:{experience:{type:"string"},maxDays:{type:"number",minimum:1,maximum:30}},additionalProperties:false},
      annotations:{readOnlyHint:true,untrustedContentHint:false},
      execute(input:unknown){
        const value=(input??{}) as {experience?:string;maxDays?:number};
        const matches=tours.filter(t=>(!value.experience||t.style.toLowerCase()===value.experience.toLowerCase())&&(!value.maxDays||t.duration<=value.maxDays));
        return {count:matches.length,tours:matches.map(t=>({slug:t.slug,title:t.title,duration:t.duration,price:t.price}))};
      }
    });
    register({
      name:"start_booking_request",title:"Start booking request",
      description:"Open the visible booking-request flow for a selected prototype journey.",
      inputSchema:{type:"object",properties:{tourSlug:{type:"string",enum:tours.map(t=>t.slug)}},required:["tourSlug"],additionalProperties:false},
      annotations:{readOnlyHint:false,untrustedContentHint:false},
      execute(input:unknown){
        const slug=(input as {tourSlug?:string})?.tourSlug;
        if(!slug||!tours.some(t=>t.slug===slug))throw new Error("Choose a valid tourSlug.");
        window.location.href=`/booking?tour=${encodeURIComponent(slug)}`;
        return {status:"opened",tourSlug:slug};
      }
    });
    return ()=>lifecycle.abort();
  },[]);
  return null;
}
