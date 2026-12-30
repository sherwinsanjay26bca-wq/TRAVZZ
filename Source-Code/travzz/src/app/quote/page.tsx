"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { containers, formatINR } from "@/data/containers";
import { calculateGST, calculateModificationSubtotal, calculateSubtotal, estimateTransport } from "@/lib/pricing";
import { useQuote } from "@/lib/quote-store";

export default function QuotePage() {
  const router = useRouter();
  const {items,updateQuantity,removeItem,clear}=useQuote();
  const [error,setError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [depot,setDepot]=useState<"Coimbatore"|"Chennai">("Coimbatore");

  const units=items.map((item)=>({item,container:containers.find((container)=>container.id===item.containerId)!}));
  const basePrices=units.map(({container,item})=>container.price*item.quantity);
  const subtotal=calculateSubtotal(basePrices,items.map(()=>1));
  const modifications=units.reduce((sum,{item})=>sum+calculateModificationSubtotal(item.modifications,item.quantity),0);
  const gst=calculateGST(subtotal+modifications);
  const transport=estimateTransport(280,depot,items.reduce((sum,item)=>sum+item.quantity,0));

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form=new FormData(event.currentTarget);
    const payload={
      customerName:String(form.get("customerName")??"").trim(),company:String(form.get("company")??"").trim(),
      phone:String(form.get("phone")??"").trim(),email:String(form.get("email")??"").trim(),
      deliveryCity:String(form.get("deliveryCity")??"").trim(),deliveryPin:String(form.get("deliveryPin")??"").trim(),
      preferredDeliveryWindow:String(form.get("preferredDeliveryWindow")??"").trim(),notes:String(form.get("notes")??"").trim(),
      items,originDepot:depot,
    };
    if(!payload.customerName||!payload.company||!/^[6-9]\d{9}$/.test(payload.phone)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)||!/^\d{6}$/.test(payload.deliveryPin)||!items.length){
      setError("Complete the required fields with a valid 10-digit phone, email and 6-digit PIN.");
      return;
    }
    setSubmitting(true);
    const response=await fetch("/api/quotes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json();
    setSubmitting(false);
    if(!response.ok){setError(result.error||"Unable to submit quote.");return;}
    sessionStorage.setItem("nestbox-confirmation",JSON.stringify({quoteId:result.quoteId,totals:result.totals,items,company:payload.company,customerName:payload.customerName,deliveryCity:payload.deliveryCity}));
    clear();router.push("/quote/confirmation");
  }

  return (
    <div className="container-page quote-page">
      <p className="eyebrow">Request a quote</p><h1>Review & submit</h1>
      <div className="quote-layout">
        <section>
          <div className="card quote-items"><h2>Queued units</h2>{!items.length?<p className="muted">Your quote is empty.</p>:units.map(({item,container})=>(
            <article key={item.containerId}><div><strong>{container.name}</strong><small>{container.sku} · {container.depot}</small></div><div className="qty"><button type="button" aria-label={`Decrease ${container.name}`} onClick={()=>updateQuantity(container.id,item.quantity-1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${container.name}`} onClick={()=>updateQuantity(container.id,item.quantity+1)}>+</button></div><button type="button" className="remove" onClick={()=>removeItem(container.id)}>Remove</button></article>
          ))}</div>
          <form className="card quote-form" onSubmit={submit} noValidate>
            <h2>Delivery & contact details</h2><div className="form-grid">
              <label>Customer name<input name="customerName" required/></label><label>Company<input name="company" required/></label>
              <label>Phone<input name="phone" inputMode="tel" required/></label><label>Email<input name="email" type="email" required/></label>
              <label>Delivery city<input name="deliveryCity" required/></label><label>Delivery PIN<input name="deliveryPin" inputMode="numeric" required/></label>
              <label>Preferred delivery window<select name="preferredDeliveryWindow"><option>Next 2 weeks</option><option>Within 30 days</option><option>1–3 months</option></select></label>
              <label>Dispatch yard<select value={depot} onChange={(event)=>setDepot(event.target.value as "Coimbatore"|"Chennai")}><option>Coimbatore</option><option>Chennai</option></select></label>
              <label className="full">Notes<textarea name="notes" rows={4}/></label>
            </div>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn amber" type="submit" disabled={submitting||!items.length}>{submitting?"Submitting…":"Submit quote request"}</button>
          </form>
        </section>
        <aside className="card quote-summary"><h2>Cost breakdown</h2><dl><div><dt>Container subtotal</dt><dd>{formatINR(subtotal)}</dd></div><div><dt>Fit-outs</dt><dd>{formatINR(modifications)}</dd></div><div><dt>Estimated GST (18%)</dt><dd>{formatINR(gst)}</dd></div><div><dt>Estimated transport</dt><dd>{formatINR(transport)}</dd></div></dl><div className="grand"><span>Estimated total</span><strong>{formatINR(subtotal+modifications+gst+transport)}</strong></div></aside>
      </div>
    </div>
  );
}
