
"use client";
import { useEffect, useState } from "react";
import { Search, AlertTriangle, CalendarOff, PackageX } from "lucide-react";

interface Drug {
  id: number;
  name: string;
  barcode?: string;
  administr?: string;
  dosage?: string;
  size?: string;
  stock?: number;
  exp_date?: string;
  expiry_date?: string;
  expDate?: string;
  expiration_date?: string;
  expiration?: string;
}

const DrugsPage = () => {
  const [query, setQuery] = useState("");
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [lowStock, setLowStock] = useState<Drug[]>([]);
  const [outOfStock, setOutOfStock] = useState<Drug[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const url = query
          ? `/api/drugs?q=${encodeURIComponent(query)}`
          : "/api/drugs";
        const [drugsRes, lowRes, outRes] = await Promise.all([
          fetch(url, { signal: controller.signal }),
          fetch("/api/inventory/low-stock", { signal: controller.signal }),
          fetch("/api/inventory/out-of-stock", { signal: controller.signal }),
        ]);
        const [drugsData, lowData, outData] = await Promise.all([
          drugsRes.json(),
          lowRes.json(),
          outRes.json(),
        ]);
        setDrugs(drugsData);
        setLowStock(lowData);
        setOutOfStock(outData);

        const now = new Date();
        const soon = drugsData.filter((d: Drug) => {
          const dateStr =
            d.exp_date ??
            d.expiry_date ??
            d.expDate ??
            d.expiration_date ??
            d.expiration;
          if (!dateStr) return false;
          const exp = new Date(dateStr);
          if (Number.isNaN(exp.getTime())) return false;
          const diffMs = exp.getTime() - now.getTime();
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          return diffDays <= 7 && diffDays >= 0;
        });
        setExpiringSoon(soon);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          console.error("Failed to fetch drugs", err);
        }
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(load, 250);
    return () => {
      controller.abort();
      clearTimeout(t);
    };
  }, [query]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Αναζήτηση Φαρμάκου</h1>
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <div className="flex items-center border-b pb-4">
          <Search className="w-5 h-5 mr-2 text-gray-400" />
          <input
            type="text"
            placeholder="Αναζήτηση με όνομα, δραστική ουσία, ή κωδικό..."
            className="w-full border-none focus:ring-0"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="mt-4">
          {loading && <p className="text-sm text-gray-500">Φόρτωση...</p>}
          {!loading && drugs.length === 0 && (
            <p className="text-sm text-gray-500">Δεν βρέθηκαν αποτελέσματα.</p>
          )}
          <ul>
            {drugs.map((d, idx) => (
              <li
                key={d.id ?? `${d.name ?? "drug"}-${idx}`}
                className="py-3 border-b last:border-b-0 flex justify-between"
              >
                <div>
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-sm text-gray-500">
                    {d.dosage ? `${d.dosage} • ` : ""}
                    {d.size ?? ""}
                  </p>
                  {d.barcode && (
                    <p className="text-sm text-gray-500">Barcode: {d.barcode}</p>
                  )}
                </div>
                {typeof d.stock === "number" && (
                  <p className={`font-semibold ${d.stock === 0 ? "text-red-600" : ""}`}>
                    {d.stock} μονάδες
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
          <h2 className="font-bold text-lg mb-4 flex items-center">
            <CalendarOff className="w-6 h-6 mr-2 text-red-500" />
            Φάρμακα που Λήγουν Σύντομα
          </h2>
          {expiringSoon.length === 0 && (
            <p className="text-gray-500">Δεν υπάρχουν διαθέσιμα δεδομένα.</p>
          )}
          <ul>
            {expiringSoon.map((d, idx) => {
              const name =
                d.name ?? "Άγνωστο";
              const dateStr =
                d.exp_date ??
                d.expiry_date ??
                d.expDate ??
                d.expiration_date ??
                d.expiration;
              const exp = dateStr ? new Date(dateStr) : null;
              const diffDays = exp
                ? Math.ceil((exp.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : undefined;
              return (
                <li
                  key={d.id ?? `${name}-exp-${idx}`}
                  className="flex justify-between py-2 border-b last:border-b-0"
                >
                  <span>{name}</span>
                  <span className="text-sm text-red-600 font-semibold">
                    {diffDays !== undefined ? `${diffDays} ημέρες` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg">
          <h2 className="font-bold text-lg mb-4 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-yellow-500" />
            Χαμηλό Απόθεμα
          </h2>
          <ul>
            {lowStock.map((d: any, idx: number) => {
              const name =
                d.name ?? d.drug_name ?? d.drugName ?? d.DrugName ?? "Άγνωστο";
              const stockValue =
                d.stock ?? d.quantity ?? d.total_stock ?? d.TotalStock ?? 0;
              return (
              <li
                key={`${d.id ?? d.name ?? "low"}-${idx}`}
                className="flex justify-between py-2 border-b last:border-b-0"
              >
                <span>{name}</span>
                <span className="font-semibold">{stockValue} μονάδες</span>
              </li>
              );
            })}
            {lowStock.length === 0 && (
              <p className="text-sm text-gray-500">Κανένα φάρμακο σε χαμηλό απόθεμα.</p>
            )}
          </ul>
        </div>
        <div className="bg-gray-100 border border-gray-200 p-6 rounded-lg">
          <h2 className="font-bold text-lg mb-4 flex items-center">
            <PackageX className="w-6 h-6 mr-2 text-gray-500" />
            Μηδενικό Απόθεμα
          </h2>
          <ul>
            {outOfStock.map((d: any, idx: number) => {
              const name =
                d.name ?? d.drug_name ?? d.drugName ?? d.DrugName ?? "Άγνωστο";
              return (
              <li
                key={`${d.id ?? d.name ?? "out"}-${idx}`}
                className="flex justify-between py-2 border-b last:border-b-0"
              >
                <span>{name}</span>
                <span className="font-semibold text-red-500">0 μονάδες</span>
              </li>
              );
            })}
            {outOfStock.length === 0 && (
              <p className="text-sm text-gray-500">Κανένα φάρμακο με μηδενικό απόθεμα.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DrugsPage;
