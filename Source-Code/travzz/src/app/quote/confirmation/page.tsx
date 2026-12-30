"use client";

import { useState } from "react";

interface Confirmation{quoteId:string;totals:{subtotal:number;modifications:number;gst:number;transport:number;grandTotal:number};items:unknown[];company:string;customerName:string;deliveryCity:string}

export default function ConfirmationPage(){
  const [data]=useState<Confirmation|null>(() => {
    if (typeof window === "undefined") return null;
    const saved=window.sessionStorage.getItem("nestbox-confirmation");
    return saved ? JSON.parse(saved) as Confirmation : null;
  });
  if(!data)return <div className="container-page"><h1>Quote confirmation</h1><p>Loading confirmation…</p></div>;
  const total=(value:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
  const download=()=>{const text=JSON.stringify(data,null,2);const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));const anchor=document.createElement("a");anchor.href=url;anchor.download=`${data.quoteId}.json`;anchor.click();URL.revokeObjectURL(url)};
  return <div className="container-page confirmation"><p className="eyebrow">Quote received</p><h1>Thank you, {data.customerName}</h1><p>Reference <strong>{data.quoteId}</strong> · {data.company} · {data.deliveryCity}</p><div className="timeline"><article className="active"><strong>1</strong><span>Request received</span></article><article><strong>2</strong><span>Engineering review</span></article><article><strong>3</strong><span>Quote issued</span></article><article><strong>4</strong><span>Dispatch scheduled</span></article></div><div className="card confirmation-summary"><h2>Estimated summary</h2>{Object.entries({subtotal:data.totals.subtotal,modifications:data.totals.modifications,gst:data.totals.gst,transport:data.totals.transport}).map(([key,value])=>{const label=key==="gst"?"GST":key;return <div key={key}><span>{label}</span><strong>{total(value)}</strong></div>})}<div className="grand"><span>Estimated total</span><strong>{total(data.totals.grandTotal)}</strong></div></div><div className="confirm-actions"><button type="button" className="btn" onClick={()=>window.print()}>Print summary</button><button type="button" className="btn secondary" onClick={download}>Download JSON</button></div></div>
}
