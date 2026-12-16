import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../services/api";

export default function Orders() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  async function load(query = q) {
    try {
      setList(await getOrders(query));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load("");
  }, []);

  function onSearch(e) {
    e.preventDefault();
    load(q);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Orders</h1>
        <Link to="/orders/new" className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm">
          + New Order
        </Link>
      </div>

      <form onSubmit={onSearch} className="mb-4 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by order ID, customer, or phone"
          className="border rounded px-3 py-1.5 text-sm w-80"
        />
        <button className="border px-3 py-1.5 rounded text-sm">Search</button>
      </form>

      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <table className="w-full bg-white border rounded text-sm">
        <thead className="bg-slate-100 text-left">
          <tr>
            <th className="px-3 py-2">Order ID</th>
            <th className="px-3 py-2">Customer</th>
            <th className="px-3 py-2">Phone</th>
            <th className="px-3 py-2">Order Date</th>
            <th className="px-3 py-2">Delivery</th>
            <th className="px-3 py-2 text-right">Total</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.id} className="border-t">
              <td className="px-3 py-2 font-mono">
                {o.order_number}
                {o.collected_at && (
                  <span className="ml-2 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                    Collected
                  </span>
                )}
              </td>
              <td className="px-3 py-2">{o.customer_name}</td>
              <td className="px-3 py-2">{o.customer_phone}</td>
              <td className="px-3 py-2">{o.order_date}</td>
              <td className="px-3 py-2">{o.expected_delivery_date}</td>
              <td className="px-3 py-2 text-right">₹{Number(o.total_amount).toFixed(2)}</td>
              <td className="px-3 py-2 text-right">
                <Link to={`/orders/${o.id}`} className="text-blue-600 hover:underline">
                  View
                </Link>
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr>
              <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                No orders yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}