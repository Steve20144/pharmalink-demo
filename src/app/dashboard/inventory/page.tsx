
"use client";
import { useEffect, useState } from "react";
import { PackageSearch } from "lucide-react";

type StockRow = Record<string, any> & {
  id?: number | string;
  name?: string;
  drug_name?: string;
  drugName?: string;
  DrugName?: string;
  total_stock?: number;
  TotalStock?: number;
  stock?: number;
  quantity?: number;
};

const InventoryPage = () => {
  const [rows, setRows] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/inventory/total-stock", {
          signal: controller.signal,
        });
        const data = await res.json();
        setRows(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          console.error("Failed to fetch total stock", err);
        }
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  const totalItems = rows.length;
  const { lowCount, outCount } = rows.reduce(
    (acc, r) => {
      const stock =
        r.total_stock ?? r.TotalStock ?? r.stock ?? r.quantity ?? 0;
      const numericStock = Number.isFinite(Number(stock)) ? Number(stock) : 0;
      const isOut = numericStock <= 0;
      const isLow = !isOut && numericStock <= 10;
      if (isOut) acc.outCount += 1;
      else if (isLow) acc.lowCount += 1;
      return acc;
    },
    { lowCount: 0, outCount: 0 }
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Απόθεμα</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Είδη</p>
            <p className="text-3xl font-bold text-gray-700">{totalItems}</p>
          </div>
          <PackageSearch className="w-8 h-8 text-gray-500" />
        </div>
        <div className="bg-white p-5 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Αριθμός ειδών Low Stock</p>
            <p className="text-3xl font-bold text-yellow-600">{lowCount}</p>
          </div>
          <PackageSearch className="w-8 h-8 text-yellow-500" />
        </div>
        <div className="bg-white p-5 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Αριθμός ειδών Out of Stock</p>
            <p className="text-3xl font-bold text-red-600">{outCount}</p>
          </div>
          <PackageSearch className="w-8 h-8 text-red-500" />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
          <h2 className="font-semibold text-lg">Σύνολο Αποθέματος</h2>
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Αναζήτηση με όνομα φαρμάκου..."
              className="w-full md:w-64 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="flex gap-2">
              {([
                { key: "all", label: "Όλα" },
                { key: "low", label: "Low stock" },
                { key: "out", label: "Out of stock" },
              ] as const).map((btn) => (
                <button
                  key={btn.key}
                  onClick={() => setFilter(btn.key)}
                  className={`px-3 py-2 text-sm rounded-md border ${
                    filter === btn.key
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-700 border-gray-200"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {loading && <p className="text-sm text-gray-500">Φόρτωση...</p>}
        {!loading && rows.length === 0 && (
          <p className="text-sm text-gray-500">Δεν υπάρχουν δεδομένα αποθέματος.</p>
        )}
        <ul>
          {rows
            .filter((r) => {
              const name =
                (r.name ?? r.drug_name ?? r.drugName ?? r.DrugName ?? "")
                  .toString()
                  .toLowerCase();
              const matchQuery = query
                ? name.includes(query.toLowerCase())
                : true;
              const stockRaw =
                r.total_stock ?? r.TotalStock ?? r.stock ?? r.quantity ?? 0;
              const stock = Number.isFinite(Number(stockRaw))
                ? Number(stockRaw)
                : 0;
              const isOut = stock <= 0;
              const isLow = !isOut && stock <= 10;
              const matchFilter =
                filter === "all" || (filter === "out" && isOut) || (filter === "low" && isLow);
              return matchQuery && matchFilter;
            })
            .map((r, idx) => {
            const name =
              r.name ?? r.drug_name ?? r.drugName ?? r.DrugName ?? "Άγνωστο";
            const stockRaw =
              r.total_stock ?? r.TotalStock ?? r.stock ?? r.quantity ?? 0;
            const stock = Number.isFinite(Number(stockRaw)) ? Number(stockRaw) : 0;
            const isOut = stock <= 0;
            const isLow = !isOut && stock <= 10;
            const badgeClasses = isOut
              ? "bg-red-100 text-red-700"
              : isLow
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-700";
            const badgeLabel = isOut
              ? "Out of stock"
              : isLow
              ? "Low stock"
              : "OK";

            return (
              <li
                key={r.id ?? `${name}-${idx}`}
                className="py-3 border-b last:border-b-0 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">{name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm px-2 py-1 rounded-full ${badgeClasses}`}>
                    {badgeLabel}
                  </span>
                  <p className={`font-semibold ${isOut ? "text-red-600" : isLow ? "text-yellow-600" : ""}`}>
                    {stock} μονάδες
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default InventoryPage;
