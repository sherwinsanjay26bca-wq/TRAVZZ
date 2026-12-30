import { describe,it,expect } from "vitest";
import { calculateGST,calculateModificationSubtotal,calculateSubtotal,estimateTransport } from "../pricing";

describe("pricing",()=>{
 it("calculates base totals",()=>expect(calculateSubtotal([100,250],[2,1])).toBe(450));
 it("combines modifications",()=>expect(calculateModificationSubtotal(["HVAC","Electrical"],2)).toBe(286000));
 it("handles zero and negative quantities",()=>{expect(calculateSubtotal([100,-20],[0,-2])).toBe(0);expect(calculateModificationSubtotal(["HVAC"],-1)).toBe(0)});
 it("calculates GST",()=>expect(calculateGST(1000)).toBe(180));
 it("calculates transport estimates",()=>expect(estimateTransport(100,"Coimbatore",1)).toBe(11300));
});
