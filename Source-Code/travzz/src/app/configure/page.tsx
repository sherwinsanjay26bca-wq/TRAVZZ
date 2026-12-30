"use client";

import { useState } from "react";
import { containers, formatINR } from "@/data/containers";
import { MODIFICATIONS, calculateModificationSubtotal } from "@/lib/pricing";
import { useQuote } from "@/lib/quote-store";

export default function ConfigurePage() {
  const [baseId,setBaseId] = useState(containers[0].id);
  const [mods,setMods] = useState<string[]>([]);
  const { addItem } = useQuote();
  const base = containers.find((item)=>item.id===baseId) ?? containers[0];
  const modifications = calculateModificationSubtotal(mods);
  const extraWeight = MODIFICATIONS.filter((item)=>mods.includes(item.id)).reduce((sum,item)=>sum+item.weightKg,0);

  return (
    <div className="container-page configure-page">
      <p className="eyebrow">Build your fit-out</p><h1>Container configurator</h1>
      <div className="configure-grid">
        <section className="card"><h2>1. Select a base unit</h2><div className="base-options">{containers.map((item)=><button type="button" key={item.id} className={baseId===item.id?"selected":""} onClick={()=>setBaseId(item.id)}><strong>{item.name}</strong><span>{item.sku}</span><b>{formatINR(item.price)}</b></button>)}</div></section>
        <section className="card"><h2>2. Add fit-outs</h2><div className="mod-options">{MODIFICATIONS.map((item)=><label key={item.id}><input type="checkbox" checked={mods.includes(item.id)} onChange={(event)=>setMods((current)=>event.target.checked?[...current,item.id]:current.filter((id)=>id!==item.id))}/><span><strong>{item.name}</strong><small>+ {formatINR(item.price)} · {item.weightKg} kg</small></span></label>)}</div></section>
        <aside className="card config-summary"><p className="eyebrow">Live preview</p><h2>{base.name}</h2><dl><div><dt>Base</dt><dd>{formatINR(base.price)}</dd></div><div><dt>Fit-outs</dt><dd>{formatINR(modifications)}</dd></div><div><dt>Estimated weight</dt><dd>{(base.dimensions.tareWeight+extraWeight).toLocaleString()} kg</dd></div><div><dt>Internal size</dt><dd>{base.dimensions.internalLength} × {base.dimensions.internalWidth} m</dd></div></dl><div className="grand"><span>Base + fit-outs</span><strong>{formatINR(base.price+modifications)}</strong></div><button type="button" className="btn amber" onClick={()=>addItem(base.id,mods)}>Save to quote</button></aside>
      </div>
    </div>
  );
}
