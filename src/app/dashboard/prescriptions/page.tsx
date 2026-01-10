
"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface Prescription {
  pr_id: number;
  pr_date: string;
  exp_date: string;
  patient?: { name: string; AMKA: string };
  doctor?: { name: string; AMKA: string };
}

const PrescriptionsPage = () => {
  const [patientAMKA, setPatientAMKA] = useState("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const queryString = patientAMKA
          ? `?patientAMKA=${encodeURIComponent(patientAMKA)}`
          : "";
        const res = await fetch(`/api/prescriptions${queryString}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setPrescriptions(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          console.error("Failed to fetch prescriptions", err);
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
      <h1 className="text-3xl font-bold mb-8">Αναζήτηση Συνταγής</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center border-b pb-4">
          <Search className="w-5 h-5 mr-2 text-gray-400" />
          <input
            type="text"
            placeholder="Αναζήτηση με ΑΜΚΑ Ασθενή..."
            className="w-full border-none focus:ring-0"
            value={patientAMKA}
            onChange={(e) => setPatientAMKA(e.target.value)}
          />
        </div>
        <div className="mt-4">
          {loading && <p className="text-sm text-gray-500">Φόρτωση...</p>}
          {!loading && prescriptions.length === 0 && (
            <p className="text-sm text-gray-500">Δεν βρέθηκαν αποτελέσματα.</p>
          )}
          <ul>
            {prescriptions.map((p) => (
              <li
                key={p.pr_id}
                className="py-3 border-b last:border-b-0 flex justify-between"
              >
                <div>
                  <p className="font-semibold">
                    {p.patient?.name ?? "Ασθενής"} • {p.pr_id}
                  </p>
                  <p className="text-sm text-gray-500">
                    Ημ/νία: {new Date(p.pr_date).toLocaleDateString()} • Λήξη: {new Date(p.exp_date).toLocaleDateString()}
                  </p>
                  {p.doctor?.name && (
                    <p className="text-sm text-gray-500">Ιατρός: {p.doctor.name}</p>
                  )}
                </div>
                <span
                  className={`text-sm px-2 py-1 rounded-full ${
                    new Date(p.exp_date) > new Date()
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {new Date(p.exp_date) > new Date() ? "Ενεργή" : "Έληξε"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionsPage;
