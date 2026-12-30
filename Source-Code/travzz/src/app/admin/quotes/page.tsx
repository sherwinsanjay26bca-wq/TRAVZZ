import { readQuotes } from "@/lib/storage";
import { connection } from "next/server";

export default async function AdminQuotesPage(){
  await connection();
  const quotes=await readQuotes<Array<{id:string;company:string;customerName:string;status:string;createdAt:string}>>();
  return <div className="container-page"><p className="eyebrow">Operations</p><h1>Quote inquiries</h1><div className="card admin-table"><table><thead><tr><th>Reference</th><th>Customer</th><th>Company</th><th>Status</th><th>Submitted</th></tr></thead><tbody>{quotes.length?quotes.map((quote)=><tr key={quote.id}><td>{quote.id}</td><td>{quote.customerName}</td><td>{quote.company}</td><td><select defaultValue={quote.status}><option>new</option><option>reviewing</option><option>quoted</option><option>accepted</option><option>rejected</option></select></td><td>{new Date(quote.createdAt).toLocaleString("en-IN")}</td></tr>):<tr><td colSpan={5}>No quote submissions yet.</td></tr>}</tbody></table></div></div>
}
