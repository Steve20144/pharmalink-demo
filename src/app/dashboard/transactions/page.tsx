
"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface Transaction {
  trans_id: number;
  date: string;
  payment_method?: string;
  total_price?: number;
  patient?: { name: string; AMKA: string };
}

const TransactionsPage = () => {
  const [patientAMKA, setPatientAMKA] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const queryString = patientAMKA
          ? `?patientAMKA=${encodeURIComponent(patientAMKA)}`
          : "";
        const res = await fetch(`/api/transactions${queryString}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setTransactions(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          console.error("Failed to fetch transactions", err);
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
  }, [patientAMKA]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Αναζήτηση Συναλλαγής</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4 border-b pb-4">
          <div className="flex items-center flex-1">
            <Search className="w-5 h-5 mr-2 text-gray-400" />
            <input
              type="text"
              placeholder="Αναζήτηση με όνομα, ποσό ή ΑΜΚΑ..."
              className="w-full border-none focus:ring-0"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              className="border rounded-md px-2 py-1 text-sm"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span className="text-sm text-gray-500">—</span>
            <input
              type="date"
              className="border rounded-md px-2 py-1 text-sm"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4">
          {loading && <p className="text-sm text-gray-500">Φόρτωση...</p>}
          {!loading && transactions.length === 0 && (
            <p className="text-sm text-gray-500">Δεν βρέθηκαν αποτελέσματα.</p>
          )}
          <ul>
            {transactions
              .filter((t) => {
                const amountRaw =
                  (t as any).total_price ?? (t as any).total ?? (t as any).amount ?? (t as any).sum ?? 0;
                const amountStr = Number.isFinite(Number(amountRaw))
                  ? Number(amountRaw).toString()
                  : String(amountRaw ?? "");
                const name = (t.patient?.name ?? "").toLowerCase();
                const amka = (t.patient?.AMKA ?? "").toLowerCase();
                const q = search.toLowerCase();
                const matchSearch = q
                  ? name.includes(q) || amka.includes(q) || amountStr.includes(q)
                  : true;
                const date = new Date(t.date);
                const afterFrom = dateFrom ? date >= new Date(dateFrom) : true;
                const beforeTo = dateTo ? date <= new Date(dateTo) : true;
                return matchSearch && afterFrom && beforeTo;
              })
              .map((t) => (
              <li
                key={t.trans_id}
                className="py-3 border-b last:border-b-0 flex justify-between"
              >
                <div>
                  <p className="font-semibold">
                    {t.patient?.name ?? "Ασθενής"} • {t.trans_id}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(t.date).toLocaleDateString()} • {t.payment_method}
                  </p>
                  {t.patient?.AMKA && (
                    <p className="text-sm text-gray-500">ΑΜΚΑ: {t.patient.AMKA}</p>
                  )}
                </div>
                <p className="font-semibold text-green-600">
                  {
                    (() => {
                      const raw =
                        (t as any).total_price ??
                        (t as any).total ??
                        (t as any).amount ??
                        (t as any).sum ??
                        0;
                      const num = Number(raw);
                      if (Number.isFinite(num)) {
                        return num.toLocaleString("el-GR", {
                          style: "currency",
                          currency: "EUR",
                          minimumFractionDigits: 2,
                        });
                      }
                      return "-";
                    })()
                  }
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TransactionsPage;
