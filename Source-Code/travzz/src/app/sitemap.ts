import type { MetadataRoute } from "next";
import { containers } from "@/data/containers";
export default function sitemap(): MetadataRoute.Sitemap {
  const base="https://nestbox.example";
  return [{url:base,lastModified:new Date()},{url:`${base}/configure`,lastModified:new Date()},{url:`${base}/depots`,lastModified:new Date()},...containers.map((item)=>({url:`${base}/containers/${item.slug}`,lastModified:new Date()}))];
}
