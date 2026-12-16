import { useEffect, useState } from "react";
import {
  getClothingItems,
  getServices,
  getServiceRates,
  createClothingItem,
  updateClothingItem,
  updateServiceRate,
} from "../services/api";

export default function Pricing() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [rates, setRates] = useState([]);
  const [showInactive, setShowInactive] = useState(false);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState({}); // key: `${itemId}-${serviceId}` -> value

  async function load() {
    try {
      const [it, sv, rt] = await Promise.all([
        getClothingItems(showInactive),
        getServices(),
        getServiceRates(),
      ]);
      setItems(it);
      setServices(sv);
      setRates(rt);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showInactive]);

  function rateFor(itemId, serviceId) {
    const r = rates.find((x) => x.clothing_item_id === itemId && x.service_id === serviceId);
    return r;
  }

  async function onAddItem(e) {
    e.preventDefault();
    setError("");
    try {
      await createClothingItem({ name: newName });
      setNewName("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function onToggleActive(item) {
    await updateClothingItem(item.id, { is_active: !item.is_active });
    load();
  }

  async function onSaveRate(rateId, value) {
    setError("");
    try {
      await updateServiceRate(rateId, value);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Service &amp; Pricing</h1>

      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <form onSubmit={onAddItem} className="mb-4 flex gap-2 items-center">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New clothing item (e.g. Jacket)"
          className="border rounded px-3 py-1.5 text-sm w-64"
          required
        />
        <button className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm">
          + Add Clothing Item
        </button>
        <label className="ml-4 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="mr-1"
          />
          Show inactive
        </label>
      </form>

      <div className="bg-white border rounded overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="px-3 py-2">Clothing Item</th>
              {services.map((s) => (
                <th key={s.id} className="px-3 py-2">
                  {s.name} (₹)
                </th>
              ))}
              <th className="px-3 py-2">Active</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t">
                <td className="px-3 py-2 font-medium">{item.name}</td>
                {services.map((s) => {
                  const r = rateFor(item.id, s.id);
                  const key = `${item.id}-${s.id}`;
                  return (
                    <td key={s.id} className="px-3 py-2">
                      {r ? (
                        <div className="flex gap-1 items-center">
                          <input
                            type="number"
                            step="0.01"
                            className="border rounded px-1 py-0.5 w-20"
                            value={editing[key] ?? r.rate}
                            onChange={(e) =>
                              setEditing({ ...editing, [key]: e.target.value })
                            }
                          />
                          {editing[key] !== undefined && editing[key] !== String(r.rate) && (
                            <button
                              onClick={() => {
                                onSaveRate(r.id, editing[key]);
                                setEditing((p) => {
                                  const n = { ...p };
                                  delete n[key];
                                  return n;
                                });
                              }}
                              className="text-xs bg-slate-800 text-white px-2 py-0.5 rounded"
                            >
                              Save
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="px-3 py-2">
                  <button
                    onClick={() => onToggleActive(item)}
                    className={`text-xs px-2 py-0.5 rounded ${
                      item.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {item.is_active ? "Active" : "Inactive"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}