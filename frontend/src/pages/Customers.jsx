import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCustomers, createCustomer } from "../services/api";

export default function Customers() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [error, setError] = useState("");

  async function load(query = q) {
    try {
      setList(await getCustomers(query));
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

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await createCustomer(form);
      setForm({ name: "", phone: "", address: "" });
      setShowModal(false);
      load(q);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Customers</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm"
        >
          + Add Customer
        </button>
      </div>

      <form onSubmit={onSearch} className="mb-4 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or phone"
          className="border rounded px-3 py-1.5 text-sm w-64"
        />
        <button className="border px-3 py-1.5 rounded text-sm">Search</button>
      </form>

      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <table className="w-full bg-white border rounded text-sm">
        <thead className="bg-slate-100 text-left">
          <tr>
            <th className="px-3 py-2">Name</th>
            <th className="px-3 py-2">Phone</th>
            <th className="px-3 py-2">Address</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {list.map((c) => (
            <tr key={c.id} className="border-t">
              <td className="px-3 py-2">{c.name}</td>
              <td className="px-3 py-2">{c.phone}</td>
              <td className="px-3 py-2 text-slate-500">{c.address || "—"}</td>
              <td className="px-3 py-2 text-right">
                <Link to={`/customers/${c.id}`} className="text-blue-600 hover:underline">
                  View / Edit
                </Link>
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr>
              <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                No customers yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <form onSubmit={onSubmit} className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-lg font-semibold mb-4">Add Customer</h2>
            <label className="block text-sm mb-1">Name *</label>
            <input
              required
              className="w-full border rounded px-2 py-1 mb-3"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <label className="block text-sm mb-1">Phone *</label>
            <input
              required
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
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="border px-3 py-1.5 rounded text-sm"
              >
                Cancel
              </button>
              <button className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}