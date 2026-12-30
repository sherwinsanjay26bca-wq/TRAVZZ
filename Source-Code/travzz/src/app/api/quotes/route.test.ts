import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

describe("POST /api/quotes",()=>{
  it("returns 400 for invalid payloads",async()=>{
    const request=new NextRequest("http://localhost/api/quotes",{method:"POST",body:JSON.stringify({}),headers:{ "Content-Type":"application/json"}});
    const response=await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 201 and server-calculated totals for valid payloads",async()=>{
    const request=new NextRequest("http://localhost/api/quotes",{method:"POST",body:JSON.stringify({
      customerName:"Test Customer",company:"Test Company",phone:"9876543210",email:"test@example.com",
      deliveryCity:"Coimbatore",deliveryPin:"641001",preferredDeliveryWindow:"Next 2 weeks",notes:"",
      originDepot:"Coimbatore",items:[{containerId:"1",quantity:1,modifications:["HVAC"]}]
    }),headers:{ "Content-Type":"application/json"}});
    const response=await POST(request);
    expect(response.status).toBe(201);
    const data=await response.json();
    expect(data.quoteId).toMatch(/^NB-/);
    expect(data.totals.grandTotal).toBeGreaterThan(data.totals.subtotal);
  });
});
