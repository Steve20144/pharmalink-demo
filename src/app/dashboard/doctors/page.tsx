
"use client";

import { useEffect, useMemo, useState } from "react";

type Doctor = {
  AMKA: string;
  name: string;
  specialty?: string;
  phone_number?: string | null;
  email?: string | null;
};

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const search = query ? `?q=${encodeURIComponent(query)}` : "";
        const res = await fetch(`/api/doctors${search}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Αποτυχία φόρτωσης ιατρών");
        const data = await res.json();
        setDoctors(data);
        setError(null);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setError(err?.message ?? "Κάτι πήγε στραβά");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
    return () => controller.abort();
  }, [query]);

  const summary = useMemo(() => {
    return {
      total: doctors.length,
    };
  }, [doctors]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Ιατροί</h1>

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-gray-600">Σύνολο καταχωρήσεων</p>
          <p className="text-2xl font-semibold">{summary.total}</p>
        </div>
        <div className="w-full md:w-80">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Αναζήτηση με όνομα ή ΑΜΚΑ"
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        {loading && <p>Φόρτωση ιατρών...</p>}
        {error && !loading && (
          <p className="text-red-600">Αποτυχία φόρτωσης: {error}</p>
        )}

        {!loading && !error && doctors.length === 0 && (
          <p className="text-gray-500">Δεν βρέθηκαν ιατροί.</p>
        )}

        {!loading && !error && doctors.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctors.map((doctor) => (
              <div
                key={doctor.AMKA}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm text-gray-500">Όνομα</p>
                    <p className="font-semibold">{doctor.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">ΑΜΚΑ</p>
                    <p className="font-semibold">{doctor.AMKA}</p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-2 text-sm text-gray-700">
                  <div>
                    <p className="text-gray-500">Ειδικότητα</p>
                    <p className="font-medium">{doctor.specialty ?? "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Τηλέφωνο</p>
                    <p className="font-medium">
                      {doctor.phone_number ?? "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Email</p>
                    <p className="font-medium">{doctor.email ?? "-"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorsPage;
