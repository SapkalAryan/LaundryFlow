import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCustomer, updateCustomer, getCustomerOrders } from "../services/api";

export default function CustomerDetails() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const c = await getCustomer(id);
      setCustomer(c);
      setForm({ name: c.name, phone: c.phone, address: c.address || "" });
      setOrders(await getCustomerOrders(id));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onSave(e) {
    e.preventDefault();
    setError("");
    try {
      const updated = await updateCustomer(id, form);
      setCustomer(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!customer) {
    return <div className="text-slate-600">{error || "Loading..."}</div>;
  }

  return (
    <div>
      <div className="mb-4">
        <Link to="/customers" className="text-blue-600 hover:underline text-sm">
          ← Back to Customers
        </Link>
      </div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">{customer.name}</h1>

      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <div className="bg-white border rounded p-4 mb-6 max-w-md">
        {editing ? (
          <form onSubmit={onSave}>
            <label className="block text-sm mb-1">Name</label>
            <input
              className="w-full border rounded px-2 py-1 mb-3"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <label className="block text-sm mb-1">Phone</label>
            <input
              className="w-full border rounded px-2 py-1 mb-3"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <label className="block text-sm mb-1">Address</label>
            <textarea
              className="w-full border rounded px-2 py-1 mb-3"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <div className="flex gap-2">
              <button className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm">Save</button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="border px-3 py-1.5 rounded text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="text-sm text-slate-700">
              <span className="font-medium">Phone:</span> {customer.phone}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              <span className="font-medium">Address:</span> {customer.address || "—"}
            </p>
            <button
              onClick={() => setEditing(true)}
              className="mt-3 border px-3 py-1.5 rounded text-sm"
            >
              Edit
            </button>
          </>
        )}
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-2">Order History</h2>
      {orders.length === 0 ? (
        <p className="text-slate-600 text-sm">No orders yet (order history arrives in Phase 4/5).</p>
      ) : (
        <ul className="text-sm list-disc pl-5">
          {orders.map((o) => (
            <li key={o.id}>{o.order_number}</li>
          ))}
        </ul>
      )}
    </div>
  );
}