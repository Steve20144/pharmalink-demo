
"use client";
import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Plus, Search, X, XCircle } from "lucide-react";

interface Patient {
  AMKA: string;
  name: string;
  dob: string;
  email?: string | null;
}

type CreatePatientForm = {
  AMKA: string;
  name: string;
  dob: string;
  email: string;
};

const PatientsPage = () => {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [createForm, setCreateForm] = useState<CreatePatientForm>({
    AMKA: "",
    name: "",
    dob: "",
    email: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createStatus, setCreateStatus] = useState<"success" | "error" | null>(
    null
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const loadPatients = async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const url = query
        ? `/api/patients?q=${encodeURIComponent(query)}`
        : "/api/patients";
      const res = await fetch(url, { signal });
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

  useEffect(() => {
    const controller = new AbortController();

    const t = setTimeout(() => loadPatients(controller.signal), 250);
    return () => {
      controller.abort();
      clearTimeout(t);
    };
  }, [query]);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateStatus(null);
    setCreating(true);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AMKA: createForm.AMKA,
          name: createForm.name,
          dob: createForm.dob,
          email: createForm.email,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateError(data?.error ?? "Αποτυχία δημιουργίας ασθενή.");
        setCreateStatus("error");
        return;
      }

      setCreateForm({ AMKA: "", name: "", dob: "", email: "" });
      setCreateStatus("success");
      setCreateError(null);
      await loadPatients();
    } catch (err) {
      console.error("Failed to create patient", err);
      setCreateError("Αποτυχία δημιουργίας ασθενή.");
      setCreateStatus("error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Αναζήτηση Ασθενή</h1>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700"
          onClick={() => {
            setCreateForm({ AMKA: "", name: "", dob: "", email: "" });
            setCreateError(null);
            setCreateStatus(null);
            setIsCreateOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          Νέος Ασθενής
        </button>
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Νέος Ασθενής</h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createStatus === "success" && (
              <div className="mb-3 flex items-center gap-2 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Ο ασθενής καταχωρήθηκε με επιτυχία.</span>
              </div>
            )}
            {createStatus === "error" && (
              <div className="mb-3 flex items-center gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <XCircle className="w-4 h-4" />
                <span>{createError ?? "Παρουσιάστηκε σφάλμα."}</span>
              </div>
            )}

            <form onSubmit={onCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    ΑΜΚΑ
                  </label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={createForm.AMKA}
                    onChange={(e) =>
                      setCreateForm((s) => ({ ...s, AMKA: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Ονοματεπώνυμο
                  </label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={createForm.name}
                    onChange={(e) =>
                      setCreateForm((s) => ({ ...s, name: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Ημ/νία Γέννησης
                  </label>
                  <input
                    type="date"
                    className="w-full border rounded px-3 py-2"
                    value={createForm.dob}
                    onChange={(e) =>
                      setCreateForm((s) => ({ ...s, dob: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Email (προαιρετικό)
                  </label>
                  <input
                    type="email"
                    className="w-full border rounded px-3 py-2"
                    value={createForm.email}
                    onChange={(e) =>
                      setCreateForm((s) => ({ ...s, email: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Άκυρο
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                  disabled={creating}
                >
                  {creating ? "Αποθήκευση..." : "Αποθήκευση"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  <p className="text-sm text-gray-500">
                    Ημ/νία Γέννησης:{" "}
                    {p.dob ? new Date(p.dob).toLocaleDateString() : "-"}
                  </p>
                  {p.email && (
                    <p className="text-sm text-gray-500">{p.email}</p>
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
