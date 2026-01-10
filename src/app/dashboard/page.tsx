
"use client";
import {
  Users,
  Pill,
  FileText,
  ShoppingCart,
  AlertTriangle,
  PackageX,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDrugs: 0,
    activePrescriptions: 0,
    todaysSales: 0,
  });
  const [lowStock, setLowStock] = useState([]);
  const [outOfStock, setOutOfStock] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          patientsRes,
          drugsRes,
          prescriptionsRes,
          transactionsRes,
          lowStockRes,
          outStockRes,
        ] = await Promise.all([
          fetch("/api/patients"),
          fetch("/api/drugs"),
          fetch("/api/prescriptions"),
          fetch("/api/transactions"),
          fetch("/api/inventory/low-stock"),
          fetch("/api/inventory/out-of-stock"),
        ]);

        const patients = await patientsRes.json();
        const drugs = await drugsRes.json();
        const prescriptions = await prescriptionsRes.json();
        const transactions = await transactionsRes.json();
        const lowStockData = await lowStockRes.json();
        const outStockData = await outStockRes.json();

        const today = new Date().toISOString().slice(0, 10);
        const todaysSales = transactions.filter(
          (t: any) => t.date.slice(0, 10) === today
        ).length;
        const activePrescriptions = prescriptions.filter(
          (p: any) => new Date(p.exp_date) > new Date()
        ).length;

        setStats({
          totalPatients: patients.length,
          totalDrugs: drugs.length,
          activePrescriptions,
          todaysSales,
        });

        setLowStock(lowStockData);
        setOutOfStock(outStockData);
        setRecentTransactions(transactions.slice(0, 3));
        setRecentPrescriptions(prescriptions.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-gray-500 mb-8">Επισκόπηση του συστήματος</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Σύνολο Ασθενών
            </p>
            <Users className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.totalPatients}</p>
          <p className="text-sm text-gray-400">
            Καταχωρημένοι στο σύστημα
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Σύνολο Φαρμάκων
            </p>
            <Pill className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.totalDrugs}</p>
          <p className="text-sm text-gray-400">Διαθέσιμα προϊόντα</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Ενεργές Συνταγές
            </p>
            <FileText className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold mt-2">
            {stats.activePrescriptions}
          </p>
          <p className="text-sm text-gray-400">Μη ληγμένες συνταγές</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Συναλλαγές Σήμερα
            </p>
            <ShoppingCart className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.todaysSales}</p>
          <p className="text-sm text-gray-400">Ολοκληρωμένες πωλήσεις</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-yellow-500" />
            Χαμηλό Απόθεμα
            </h2>
            <Link
              href="/dashboard/inventory"
              className="text-sm text-blue-600 hover:underline"
            >
              Προβολή όλων
            </Link>
          </div>
          <ul>
            {lowStock.slice(0, 3).map((drug: any, index: number) => {
              const name =
                drug.name ??
                drug.drug_name ??
                drug.drugName ??
                drug.DrugName ??
                "Άγνωστο";
              const stockRaw =
                (drug as any).stock ??
                (drug as any).quantity ??
                (drug as any).total ??
                (drug as any).count ??
                0;
              const stock = Number(stockRaw);
              const displayStock = Number.isFinite(stock)
                ? stock
                : stockRaw ?? "-";

              return (
                <li
                  key={index}
                  className="flex justify-between py-2 border-b"
                >
                  <span>{name}</span>
                  <span
                    className={`font-semibold ${
                      stock <= 0 ? "text-red-500" : ""
                    }`}
                  >
                    {displayStock} μονάδες
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center">
              <PackageX className="w-6 h-6 mr-2 text-red-500" />
              Φάρμακα Out of Stock
            </h2>
            <Link
              href="/dashboard/inventory"
              className="text-sm text-blue-600 hover:underline"
            >
              Προβολή όλων
            </Link>
          </div>
          {outOfStock.length === 0 && (
            <p className="text-gray-500">Δεν υπάρχουν φάρμακα.</p>
          )}
          <ul>
            {outOfStock.slice(0, 3).map((d: any, index: number) => {
              const name =
                d.name ?? d.drug_name ?? d.drugName ?? d.DrugName ?? "Άγνωστο";
              return (
                <li
                  key={index}
                  className="flex justify-between py-2 border-b"
                >
                  <span>{name}</span>
                  <span className="font-semibold text-red-500">0 μονάδες</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Πρόσφατες Συναλλαγές</h2>
            <Link
              href="/dashboard/transactions"
              className="text-sm text-blue-600 hover:underline"
            >
              Προβολή όλων
            </Link>
          </div>
          <ul>
            {recentTransactions.slice(0, 3).map((transaction: any, index: number) => (
              <li
                key={index}
                className="flex justify-between py-3 border-b"
              >
                <div>
                  <p className="font-semibold">
                    {transaction?.patient?.name ?? "Άγνωστος"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(transaction.date).toLocaleDateString()} •{" "}
                    {transaction.payment_method}
                  </p>
                </div>
                <p className="font-semibold text-green-600">
                  {
                    (() => {
                      const raw =
                        (transaction as any).total_price ??
                        (transaction as any).total ??
                        (transaction as any).amount ??
                        (transaction as any).sum ??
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
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Πρόσφατες Συνταγές</h2>
            <Link
              href="/dashboard/prescriptions"
              className="text-sm text-blue-600 hover:underline"
            >
              Προβολή όλων
            </Link>
          </div>
          <ul>
            {recentPrescriptions.map((p: any, index: number) => (
              <li
                key={index}
                className="flex justify-between items-center py-3 border-b"
              >
                <div>
                  <p className="font-semibold">{p.patient.name}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(p.pr_date).toLocaleDateString()} • Λήγει:{" "}
                    {new Date(p.exp_date).toLocaleDateString()}
                  </p>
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

export default DashboardPage;
