
"use client";

import { useEffect, useMemo, useState } from "react";

type OrderItem = {
  drug?: { name?: string };
  quantity?: number | string;
  price?: number | string;
};

type Order = {
  order_id: number;
  date: string;
  supplier?: { name?: string };
  ordercontainsdrug?: OrderItem[];
};

const formatCurrency = (value: number) =>
  value.toLocaleString("el-GR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  });

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders");
        if (!res.ok) throw new Error("Αποτυχία φόρτωσης παραγγελιών");
        const data = await res.json();
        setOrders(data);
      } catch (err: any) {
        setError(err?.message ?? "Κάτι πήγε στραβά");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const rows = useMemo(() => {
    return orders.map((o) => {
      const total = (o.ordercontainsdrug ?? []).reduce((sum, item) => {
        const qty = Number(item.quantity ?? 0);
        const price = Number(item.price ?? 0);
        if (!Number.isFinite(qty) || !Number.isFinite(price)) return sum;
        return sum + qty * price;
      }, 0);

      const itemsCount = (o.ordercontainsdrug ?? []).reduce((sum, item) => {
        const qty = Number(item.quantity ?? 0);
        return Number.isFinite(qty) ? sum + qty : sum;
      }, 0);

      return {
        id: o.order_id,
        supplier: o.supplier?.name ?? "Άγνωστος προμηθευτής",
        date: new Date(o.date).toLocaleDateString(),
        itemsCount,
        total,
        items: o.ordercontainsdrug ?? [],
      };
    });
  }, [orders]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Παραγγελίες</h1>

      <div className="bg-white p-6 rounded-lg shadow">
        {loading && <p>Φόρτωση παραγγελιών...</p>}
        {error && !loading && (
          <p className="text-red-600">Αποτυχία φόρτωσης: {error}</p>
        )}

        {!loading && !error && rows.length === 0 && (
          <p className="text-gray-500">Δεν βρέθηκαν παραγγελίες.</p>
        )}

        {!loading && !error && rows.length > 0 && (
          <div className="space-y-4">
            {rows.map((row) => (
              <div
                key={row.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex flex-wrap justify-between gap-2 mb-2">
                  <div>
                    <p className="text-sm text-gray-500">Παραγγελία</p>
                    <p className="font-semibold">#{row.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Προμηθευτής</p>
                    <p className="font-semibold">{row.supplier}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ημερομηνία</p>
                    <p className="font-semibold">{row.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Σύνολο</p>
                    <p className="font-semibold">{formatCurrency(row.total)}</p>
                    <p className="text-xs text-gray-500">
                      {row.itemsCount} τεμ.
                    </p>
                  </div>
                </div>

                {row.items.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      Προϊόντα
                    </p>
                    <div className="divide-y">
                      {row.items.map((item, idx) => {
                        const qty = Number(item.quantity ?? 0);
                        const price = Number(item.price ?? 0);
                        const lineTotal =
                          Number.isFinite(qty) && Number.isFinite(price)
                            ? qty * price
                            : undefined;
                        return (
                          <div
                            key={`${row.id}-${idx}-${item.drug?.name ?? "drug"}`}
                            className="flex justify-between py-2 text-sm"
                          >
                            <div className="text-gray-700">
                              {item.drug?.name ?? "Άγνωστο"}
                            </div>
                            <div className="text-gray-600">
                              {Number.isFinite(qty) ? qty : "-"} × {" "}
                              {Number.isFinite(price)
                                ? formatCurrency(price)
                                : "-"}
                              {" "}
                              {lineTotal !== undefined &&
                                `= ${formatCurrency(lineTotal)}`}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
