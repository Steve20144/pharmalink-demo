
"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface Patient {
  AMKA: string;
  name: string;
  address?: string;
}

const PatientsPage = () => {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const url = query
          ? `/api/patients?q=${encodeURIComponent(query)}`
          : "/api/patients";
        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();
        setPatients(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          console.error("Failed to fetch patients", err);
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
      <h1 className="text-3xl font-bold mb-8">Αναζήτηση Ασθενή</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center border-b pb-4">
          <Search className="w-5 h-5 mr-2 text-gray-400" />
          <input
            type="text"
            placeholder="Αναζήτηση με ΑΜΚΑ, Όνομα, ή Επώνυμο..."
            className="w-full border-none focus:ring-0"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="mt-4">
          {loading && <p className="text-sm text-gray-500">Φόρτωση...</p>}
          {!loading && patients.length === 0 && (
            <p className="text-sm text-gray-500">Δεν βρέθηκαν αποτελέσματα.</p>
          )}
          <ul>
            {patients.map((p) => (
              <li
                key={p.AMKA}
                className="py-3 border-b last:border-b-0 flex justify-between"
              >
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-gray-500">ΑΜΚΑ: {p.AMKA}</p>
                  {p.address && (
                    <p className="text-sm text-gray-500">{p.address}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PatientsPage;
