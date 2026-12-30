"use client";

import type { Category, Condition } from "@/types/container";

export interface FilterValues {
  category: Category | "all";
  condition: Condition | "all";
  search: string;
  sort: "price-low" | "price-high" | "size";
}

export default function CatalogFilters({ value, onChange }: { value: FilterValues; onChange:(value:FilterValues)=>void }) {
  const reset = () => onChange({category:"all",condition:"all",search:"",sort:"price-low"});
  return (
    <div className="filters" aria-label="Catalog filters">
      <div className="filter-search">
        <label htmlFor="catalog-search">Search units</label>
        <input id="catalog-search" value={value.search} onChange={(event)=>onChange({...value,search:event.target.value})} placeholder="SKU, name or yard"/>
      </div>
      <fieldset>
        <legend>Category</legend>
        <div className="pills">
          {(["all","shipping","modular-home","storage","food-packaging"] as const).map((category) =>
            <button key={category} type="button" className={value.category===category?"active":""} onClick={()=>onChange({...value,category})}>
              {category==="all"?"All units":category.replace("-"," ")}
            </button>
          )}
        </div>
      </fieldset>
      <fieldset>
        <legend>Condition</legend>
        <div className="pills">
          {(["all","new","used"] as const).map((condition)=>
            <button key={condition} type="button" className={value.condition===condition?"active":""} onClick={()=>onChange({...value,condition})}>{condition}</button>
          )}
        </div>
      </fieldset>
      <label className="sort-label">Sort
        <select value={value.sort} onChange={(event)=>onChange({...value,sort:event.target.value as FilterValues["sort"]})}>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="size">Largest size</option>
        </select>
      </label>
      <button type="button" className="reset" onClick={reset}>Reset filters</button>
    </div>
  );
}
