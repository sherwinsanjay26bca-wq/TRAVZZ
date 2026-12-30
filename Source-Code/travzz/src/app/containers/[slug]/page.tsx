import Link from "next/link";
import { notFound } from "next/navigation";
import { containers, formatINR } from "@/data/containers";

export default async function ContainerDetail({params}:{params:Promise<{slug:string}>}) {
  const { slug } = await params;
  const unit = containers.find((item)=>item.slug===slug);
  if (!unit) notFound();
  const related = containers.filter((item)=>item.category===unit.category && item.id!==unit.id).slice(0,3);
  return (
    <article className="container-page detail-page">
      <Link href="/#catalog" className="back-link">← Back to catalog</Link>
      <div className="detail-hero">
        <div className={`detail-visual ${unit.imageTone}`}><span>{unit.sku}</span><div className="container-drawing" aria-hidden="true"/></div>
        <div className="detail-copy"><p className="eyebrow">{unit.category.replace("-"," ")}</p><h1>{unit.name}</h1><p>{unit.description}</p><strong>{formatINR(unit.price)}</strong><Link href="/configure" className="btn amber">Configure unit</Link></div>
      </div>
      <section className="detail-grid">
        <div className="card spec-table"><h2>Specifications</h2><table><tbody>
          <tr><th>SKU</th><td>{unit.sku}</td></tr><tr><th>Condition</th><td>{unit.condition}</td></tr><tr><th>Yard</th><td>{unit.depot}</td></tr><tr><th>Stock</th><td>{unit.stock} units</td></tr><tr><th>Certifications</th><td>{unit.certifications.join(", ")}</td></tr>
        </tbody></table></div>
        <div className="card spec-table"><h2>Dimension comparison</h2><table><thead><tr><th>Measurement</th><th>External</th><th>Internal</th></tr></thead><tbody>
          <tr><th>Length</th><td>{unit.dimensions.externalLength} m</td><td>{unit.dimensions.internalLength} m</td></tr><tr><th>Width</th><td>{unit.dimensions.externalWidth} m</td><td>{unit.dimensions.internalWidth} m</td></tr><tr><th>Height</th><td>{unit.dimensions.externalHeight} m</td><td>{unit.dimensions.internalHeight} m</td></tr>
        </tbody></table></div>
      </section>
      <section className="card modification-check"><h2>Available modifications</h2>{["HVAC","Electrical","Insulation","Branding wrap"].map((mod)=><label key={mod}><input type="checkbox" readOnly checked={unit.modifications.includes(mod)}/> <span>{mod}</span></label>)}</section>
      {related.length>0 && <section className="related"><h2>Related units</h2><div>{related.map((item)=><Link className="card related-card" href={`/containers/${item.slug}`} key={item.id}><small>{item.sku}</small><strong>{item.name}</strong><span>{formatINR(item.price)}</span></Link>)}</div></section>}
    </article>
  );
}
