import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  getCustomers,
  createCustomer,
  getClothingItems,
  getServices,
  getServiceRates,
  createOrder,
  updateOrder,
  getOrder,
} from "../services/api";

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function plusDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CreateOrder() {
  const navigate = useNavigate();
  const { id: editId } = useParams();
  const isEdit = Boolean(editId);
  const [searchParams] = useSearchParams();
  const presetCustomerId = searchParams.get("customer_id");

  const [customers, setCustomers] = useState([]);
  const [custQuery, setCustQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [rates, setRates] = useState([]);
  const [clothingItems, setClothingItems] = useState([]);

  const [orderDate, setOrderDate] = useState(today());
  const [deliveryDate, setDeliveryDate] = useState(plusDays(2));
  const [error, setError] = useState("");
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", address: "" });

  useEffect(() => {
    async function init() {
      try {
        const [ci, sv, rt] = await Promise.all([
          getClothingItems(),
          getServices(),
          getServiceRates(),
        ]);
        setClothingItems(ci);
        setServices(sv);
        setRates(rt);

        if (isEdit) {
          const o = await getOrder(editId);
          setOrderDate(o.order_date);
          setDeliveryDate(o.expected_delivery_date);
          setSelectedCustomer({
            id: o.customer_id,
            name: o.customer_name,
            phone: o.customer_phone,
          });
          // Rebuild item rows: map clothing_item_id + qty + service_ids
          setItems(
            o.items.map((it) => ({
              clothing_item_id: it.clothing_item_id,
              quantity: it.quantity,
              service_ids: it.services.map((s) => s.service_id),
            }))
          );
        } else {
          setItems([{ clothing_item_id: ci[0]?.id || "", quantity: 1, service_ids: [] }]);
          const cs = await getCustomers("");
          setCustomers(cs);
          if (presetCustomerId) {
            const found = cs.find((c) => String(c.id) === String(presetCustomerId));
            if (found) setSelectedCustomer(found);
          }
        }
      } catch (e) {
        setError(e.message);
      }
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function searchCustomers(e) {
    e.preventDefault();
    try {
      setCustomers(await getCustomers(custQuery));
    } catch (err) {
      setError(err.message);
    }
  }

  function rateFor(itemId, serviceId) {
    return rates.find((r) => r.clothing_item_id === itemId && r.service_id === serviceId);
  }

  function lineTotal(row) {
    let sum = 0;
    for (const sid of row.service_ids) {
      const r = rateFor(row.clothing_item_id, sid);
      if (r) sum += Number(r.rate) * Number(row.quantity || 0);
    }
    return sum;
  }

  const grandTotal = useMemo(
    () => items.reduce((s, r) => s + lineTotal(r), 0),
    [items, rates]
  );

  function updateRow(idx, patch) {
    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function toggleService(idx, sid) {
    const row = items[idx];
    const has = row.service_ids.includes(sid);
    updateRow(idx, {
      service_ids: has ? row.service_ids.filter((x) => x !== sid) : [...row.service_ids, sid],
    });
  }

  function addRow() {
    setItems([
      ...items,
      { clothing_item_id: clothingItems[0]?.id || "", quantity: 1, service_ids: [] },
    ]);
  }

  function removeRow(idx) {
    setItems(items.filter((_, i) => i !== idx));
  }

  async function onAddCustomer(e) {
    e.preventDefault();
    setError("");
    try {
      const c = await createCustomer(newCustomer);
      setSelectedCustomer(c);
      setCustomers([c, ...customers]);
      setShowAddCustomer(false);
      setNewCustomer({ name: "", phone: "", address: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!selectedCustomer) {
      setError("Please select a customer");
      return;
    }
    if (items.length === 0) {
      setError("Add at least one item");
      return;
    }
    for (const row of items) {
      if (
        !row.clothing_item_id ||
        !row.quantity ||
        row.quantity <= 0 ||
        row.service_ids.length === 0
      ) {
        setError("Each row needs a clothing item, positive quantity, and at least one service");
        return;
      }
    }

    try {
      if (isEdit) {
        await updateOrder(editId, {
          expected_delivery_date: deliveryDate,
          items: items.map((r) => ({
            clothing_item_id: Number(r.clothing_item_id),
            quantity: Number(r.quantity),
            service_ids: r.service_ids,
          })),
        });
        navigate(`/orders/${editId}`);
      } else {
        const payload = {
          customer_id: selectedCustomer.id,
          order_date: orderDate,
          expected_delivery_date: deliveryDate,
          items: items.map((r) => ({
            clothing_item_id: Number(r.clothing_item_id),
            quantity: Number(r.quantity),
            service_ids: r.service_ids,
          })),
        };
        const created = await createOrder(payload);
        navigate(`/orders/${created.id}`);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">
        {isEdit ? "Edit Order" : "Create Order"}
      </h1>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <div className="bg-white border rounded p-4 mb-4 max-w-3xl">
        <h2 className="font-medium mb-2">1. Select Customer</h2>
        {isEdit ? (
          <div className="text-sm">
            <p>
              <b>{selectedCustomer?.name}</b> — {selectedCustomer?.phone}
            </p>
          </div>
        ) : selectedCustomer ? (
          <div className="text-sm">
            <p>
              <b>{selectedCustomer.name}</b> — {selectedCustomer.phone}
            </p>
            <button
              onClick={() => setSelectedCustomer(null)}
              className="text-blue-600 text-xs hover:underline"
            >
              Change customer
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={searchCustomers} className="flex gap-2 mb-2">
              <input
                value={custQuery}
                onChange={(e) => setCustQuery(e.target.value)}
                placeholder="Search by name or phone"
                className="border rounded px-2 py-1 text-sm w-64"
              />
              <button className="border px-3 rounded text-sm">Search</button>
              <button
                type="button"
                onClick={() => setShowAddCustomer(true)}
                className="text-sm text-blue-600 hover:underline ml-2"
              >
                + New Customer
              </button>
            </form>
            <div className="border rounded max-h-40 overflow-y-auto">
              {customers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCustomer(c)}
                  className="w-full text-left px-3 py-1.5 text-sm hover:bg-slate-50 border-b last:border-b-0"
                >
                  {c.name} — {c.phone}
                </button>
              ))}
              {customers.length === 0 && (
                <p className="px-3 py-2 text-sm text-slate-500">No matching customers.</p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="bg-white border rounded p-4 mb-4 max-w-3xl">
        <h2 className="font-medium mb-2">2. Order Details</h2>
        <div className="flex gap-4 text-sm">
          <div>
            <label className="block mb-1">Order Date</label>
            <input
              type="date"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              disabled={isEdit}
              className="border rounded px-2 py-1 disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="block mb-1">Expected Delivery</label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="border rounded px-2 py-1"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border rounded p-4 mb-4 max-w-3xl">
        <h2 className="font-medium mb-2">3. Clothing Items</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-600">
            <tr>
              <th className="py-1">Item</th>
              <th className="py-1 w-20">Qty</th>
              <th className="py-1">Services (rate)</th>
              <th className="py-1 w-24 text-right">Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, idx) => (
              <tr key={idx} className="border-t">
                <td className="py-2 pr-2">
                  <select
                    value={row.clothing_item_id}
                    onChange={(e) =>
                      updateRow(idx, {
                        clothing_item_id: Number(e.target.value),
                        service_ids: [],
                      })
                    }
                    className="border rounded px-2 py-1 w-full"
                  >
                    <option value="">-- select --</option>
                    {clothingItems.map((ci) => (
                      <option key={ci.id} value={ci.id}>
                        {ci.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min={1}
                    value={row.quantity}
                    onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })}
                    className="border rounded px-2 py-1 w-16"
                  />
                </td>
                <td className="py-2 pr-2">
                  <div className="flex flex-wrap gap-2">
                    {services.map((s) => {
                      const r = row.clothing_item_id ? rateFor(row.clothing_item_id, s.id) : null;
                      return (
                        <label key={s.id} className="flex items-center gap-1 text-xs">
                          <input
                            type="checkbox"
                            checked={row.service_ids.includes(s.id)}
                            onChange={() => toggleService(idx, s.id)}
                            disabled={!r}
                          />
                          {s.name}
                          {r ? ` (₹${Number(r.rate).toFixed(0)})` : " (N/A)"}
                        </label>
                      );
                    })}
                  </div>
                </td>
                <td className="py-2 text-right">₹{lineTotal(row).toFixed(2)}</td>
                <td className="py-2 pl-2">
                  {items.length > 1 && (
                    <button
                      onClick={() => removeRow(idx)}
                      className="text-red-600 text-xs hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          onClick={addRow}
          className="mt-2 text-sm text-blue-600 hover:underline"
        >
          + Add another item
        </button>
      </div>

      <div className="bg-white border rounded p-4 max-w-3xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-medium">4. Review &amp; Save</h2>
          <div className="text-lg font-semibold">Total: ₹{grandTotal.toFixed(2)}</div>
        </div>
        <button
          onClick={onSubmit}
          className="bg-slate-800 text-white px-4 py-2 rounded text-sm"
        >
          {isEdit ? "Save Changes" : "Create Order"}
        </button>
      </div>

      {showAddCustomer && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <form onSubmit={onAddCustomer} className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-lg font-semibold mb-4">Add New Customer</h2>
            <label className="block text-sm mb-1">Name *</label>
            <input
              required
              className="w-full border rounded px-2 py-1 mb-3"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            />
            <label className="block text-sm mb-1">Phone *</label>
            <input
              required
              className="w-full border rounded px-2 py-1 mb-3"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            />
            <label className="block text-sm mb-1">Address</label>
            <textarea
              className="w-full border rounded px-2 py-1 mb-3"
              rows={2}
              value={newCustomer.address}
              onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCustomer(false)}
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