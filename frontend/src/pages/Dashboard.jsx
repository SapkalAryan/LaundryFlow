import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getDashboardSummary,
  getExpectedTodayDeliveries,
  getUpcomingDeliveries,
  getOverdueDeliveries,
  getRecentOrders,
} from "../services/api";

function Card({ label, value, accent }) {
  const accentClass =
    accent === "red"
      ? "border-red-300 bg-red-50"
      : accent === "amber"
      ? "border-amber-300 bg-amber-50"
      : accent === "blue"
      ? "border-blue-300 bg-blue-50"
      : "border-slate-200 bg-white";
  return (
    <div className={`border rounded p-4 ${accentClass}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-2xl font-semibold text-slate-800 mt-1">{value}</div>
    </div>
  );
}

function DeliveryTable({ rows, emptyText, rowClass, showCollected }) {
  if (rows.length === 0) {
    return <p className="text-sm text-slate-500">{emptyText}</p>;
  }
  return (
    <table className="w-full text-sm bg-white border rounded">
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
        {rows.map((o) => (
          <tr key={o.id} className={`border-t ${rowClass || ""}`}>
            <td className="px-3 py-2 font-mono">
              {o.order_number}
              {showCollected && o.collected_at && (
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
      </tbody>
    </table>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [expectedToday, setExpectedToday] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [s, et, u, ov, r] = await Promise.all([
        getDashboardSummary(),
        getExpectedTodayDeliveries(),
        getUpcomingDeliveries(),
        getOverdueDeliveries(),
        getRecentOrders(),
      ]);
      setSummary(s);
      setExpectedToday(et);
      setUpcoming(u);
      setOverdue(ov);
      setRecent(r);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!summary) return <p className="text-slate-600">Loading...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>
        <div className="flex gap-2">
          <Link to="/orders/new" className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm">
            + New Order
          </Link>
          <button onClick={load} className="border px-3 py-1.5 rounded text-sm">
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <Card label="Total Customers" value={summary.total_customers} />
        <Card label="Total Orders" value={summary.total_orders} />
        <Card label="Orders Today" value={summary.orders_today} />
        <Card label="Expected Today" value={summary.expected_today} accent="blue" />
        <Card label="Overdue" value={summary.overdue} accent="red" />
        <Card label="Tomorrow" value={summary.upcoming} accent="amber" />
      </div>

      <div className="mb-6">
        <h2 className="font-medium text-blue-700 mb-2">Expected Today</h2>
        <DeliveryTable
          rows={expectedToday}
          emptyText="No deliveries expected today."
          rowClass="bg-blue-50"
        />
      </div>

      <div className="mb-6">
        <h2 className="font-medium text-red-700 mb-2">Overdue Deliveries</h2>
        <DeliveryTable
          rows={overdue}
          emptyText="No overdue deliveries."
          rowClass="bg-red-50"
        />
      </div>

      <div className="mb-6">
        <h2 className="font-medium text-amber-700 mb-2">Tomorrow's Deliveries</h2>
        <DeliveryTable
          rows={upcoming}
          emptyText="No deliveries expected tomorrow."
          rowClass="bg-amber-50"
        />
      </div>

      <div>
        <h2 className="font-medium text-slate-700 mb-2">Recent Orders</h2>
        <DeliveryTable rows={recent} emptyText="No orders yet." showCollected />
      </div>
    </div>
  );
}