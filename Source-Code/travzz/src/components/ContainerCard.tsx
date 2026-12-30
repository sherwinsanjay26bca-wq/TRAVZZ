"use client";

import Link from "next/link";
import { useState } from "react";
import type { ContainerUnit } from "@/types/container";
import { formatINR } from "@/data/containers";
import { useQuote } from "@/lib/quote-store";

export default function ContainerCard({ unit }: { unit: ContainerUnit }) {
  const [open, setOpen] = useState(false);
  const { addItem } = useQuote();
  return (
    <>
      <article className="unit-card card">
        <div className={`unit-visual ${unit.imageTone}`}><span>{unit.sku}</span><div className="container-drawing" aria-hidden="true"><i/><i/><i/></div></div>
        <div className="unit-body">
          <div className="unit-meta"><span>{unit.category.replace("-"," ")}</span><span>{unit.condition}</span></div>
          <h3><Link href={`/containers/${unit.slug}`}>{unit.name}</Link></h3>
          <p className="dimensions">{unit.dimensions.externalLength}m × {unit.dimensions.externalWidth}m × {unit.dimensions.externalHeight}m</p>
          <p className="yard">Yard: <strong>{unit.depot}</strong> · {unit.stock} in stock</p>
          <div className="unit-footer"><strong>{formatINR(unit.price)}</strong><div><button type="button" className="spec-link" onClick={()=>setOpen(true)}>Quick specs</button><button type="button" className="btn amber" onClick={()=>addItem(unit.id)}>Add to Quote</button></div></div>
        </div>
      </article>
      {open && <div className="modal-backdrop" role="presentation" onMouseDown={()=>setOpen(false)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="spec-title" onMouseDown={(event)=>event.stopPropagation()}>
        <button className="modal-close" type="button" aria-label="Close quick specs" onClick={()=>setOpen(false)}>×</button>
        <p className="eyebrow">Quick specs</p><h2 id="spec-title">{unit.name}</h2>
        <dl><div><dt>External</dt><dd>{unit.dimensions.externalLength} × {unit.dimensions.externalWidth} × {unit.dimensions.externalHeight} m</dd></div><div><dt>Tare weight</dt><dd>{unit.dimensions.tareWeight.toLocaleString()} kg</dd></div><div><dt>Payload</dt><dd>{unit.dimensions.payload.toLocaleString()} kg</dd></div></dl>
      </div></div>}
    </>
  );
}
