"use client";

import { useEffect, useMemo, useState } from "react";
import HeroSection from "@/components/HeroSection";
import CatalogFilters, { type FilterValues } from "@/components/CatalogFilters";
import ContainerCard from "@/components/ContainerCard";
import { containers, filterContainers } from "@/data/containers";

export default function Home() {
  const [filters, setFilters] = useState<FilterValues>({category:"all",condition:"all",search:"",sort:"price-low"});
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.condition !== "all") params.set("condition", filters.condition);
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (filters.sort !== "price-low") params.set("sort", filters.sort);
    window.history.replaceState(null, "", params.size ? `?${params}` : "/");
  }, [filters.category, filters.condition, filters.sort, debouncedSearch]);

  const visible = useMemo(() => {
    const result = filterContainers(containers, {category:filters.category,condition:filters.condition,search:debouncedSearch});
    return [...result].sort((a,b) => {
      if (filters.sort === "price-high") return b.price-a.price;
      if (filters.sort === "size") return b.dimensions.externalLength-a.dimensions.externalLength;
      return a.price-b.price;
    });
  }, [filters.category,filters.condition,filters.sort,debouncedSearch]);

  return (
    <>
      <HeroSection />
      <section id="catalog" className="container-page catalog">
        <div className="catalog-heading"><div><p className="eyebrow">Available inventory</p><h2>Container catalog</h2></div><p>{visible.length} units</p></div>
        <CatalogFilters value={filters} onChange={setFilters}/>
        {visible.length ? <div className="catalog-grid">{visible.map((unit) => <ContainerCard key={unit.id} unit={unit}/>)}</div> :
          <div className="empty-state"><strong>No matching units</strong><p>Reset your filters to view the complete catalog.</p><button type="button" className="btn" onClick={() => setFilters({category:"all",condition:"all",search:"",sort:"price-low"})}>Reset filters</button></div>}
      </section>
    </>
  );
}
