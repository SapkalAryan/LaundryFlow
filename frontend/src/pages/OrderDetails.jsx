import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrder } from "../services/api";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrder(id)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!order) return <p className="text-slate-600">Loading...</p>;

  return (
    <div>
      <Link to="/orders" className="text-blue-600 hover:underline text-sm">
        ← Back to Orders
      </Link>
      <h1 className="text-xl font-semibold text-slate-800 mt-2">
        Order {order.order_number}
      </h1>

      <div className="bg-white border rounded p-4 mt-4 max-w-3xl text-sm">
        <p>
          <b>Customer:</b> {order.customer_name} — {order.customer_phone}
        </p>
        <p className="mt-1">
          <b>Order Date:</b> {order.order_date}
        </p>
        <p>
          <b>Expected Delivery:</b> {order.expected_delivery_date}
        </p>
      </div>

      <div className="bg-white border rounded p-4 mt-4 max-w-3xl">
        <h2 className="font-medium mb-2">Items</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-600">
            <tr>
              <th className="py-1">Item</th>
              <th className="py-1">Qty</th>
              <th className="py-1">Service</th>
              <th className="py-1">Rate</th>
              <th className="py-1 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <React.Fragment key={it.id}>
                {it.services.map((s, i) => (
                  <tr key={`${it.id}-${s.id}`} className="border-t">
                    {i === 0 ? (
                      <>
                        <td className="py-1" rowSpan={it.services.length}>{it.clothing_item_name}</td>
                        <td className="py-1" rowSpan={it.services.length}>{it.quantity}</td>
                      </>
                    ) : null}
                    <td className="py-1">{s.service_name_snapshot}</td>
                    <td className="py-1">₹{Number(s.unit_rate).toFixed(2)}</td>
                    <td className="py-1 text-right">₹{Number(s.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        <div className="text-right mt-3 font-semibold">
          Total: ₹{Number(order.total_amount).toFixed(2)}
        </div>
      </div>
    </div>
  );
}