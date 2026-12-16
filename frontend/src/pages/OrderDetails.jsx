import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrder, getOrderQrBlob, getOrderTokenHtml, markOrderCollected } from "../services/api";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let objectUrl;
    async function load() {
      try {
        const o = await getOrder(id);
        setOrder(o);
        const blob = await getOrderQrBlob(id);
        objectUrl = URL.createObjectURL(blob);
        setQrUrl(objectUrl);
      } catch (e) {
        setError(e.message);
      }
    }
    load();
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  async function onDownloadQr() {
    if (!qrUrl) return;
    const a = document.createElement("a");
    a.href = qrUrl;
    a.download = `${order.order_number}-qr.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function onPrintToken() {
    try {
      const html = await getOrderTokenHtml(id);
      const w = window.open("", "_blank", "width=460,height=640");
      if (!w) {
        setError("Popup blocked — allow popups for this site.");
        return;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
    } catch (e) {
      setError(e.message);
    }
  }

  async function onMarkCollected() {
    setBusy(true);
    setError("");
    try {
      const updated = await markOrderCollected(id);
      setOrder(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!order) return <p className="text-slate-600">Loading...</p>;

  const isCollected = Boolean(order.collected_at);

  return (
    <div>
      <Link to="/orders" className="text-blue-600 hover:underline text-sm">
        ← Back to Orders
      </Link>
      <div className="flex items-center justify-between mt-2 max-w-3xl">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-800">Order {order.order_number}</h1>
          {isCollected && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
              Collected
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            to={`/orders/${order.id}/edit`}
            className="border px-3 py-1.5 rounded text-sm"
          >
            Edit Order
          </Link>
          <button onClick={onDownloadQr} className="border px-3 py-1.5 rounded text-sm">
            Download QR
          </button>
          <button
            onClick={onPrintToken}
            className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm"
          >
            Print Token
          </button>
          {!isCollected && (
            <button
              onClick={onMarkCollected}
              disabled={busy}
              className="bg-green-600 text-white px-3 py-1.5 rounded text-sm disabled:opacity-50"
            >
              {busy ? "Saving..." : "Mark Collected"}
            </button>
          )}
        </div>
      </div>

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
        {isCollected && (
          <p className="text-green-700 mt-1">
            <b>Collected at:</b> {new Date(order.collected_at).toLocaleString()}
          </p>
        )}
      </div>

      <div className="bg-white border rounded p-4 mt-4 max-w-3xl flex gap-6">
        <div>
          <h2 className="font-medium mb-2">QR Code</h2>
          {qrUrl ? (
            <img src={qrUrl} alt="Order QR" width={160} height={160} />
          ) : (
            <p className="text-slate-500 text-sm">Generating...</p>
          )}
          <p className="text-xs text-slate-500 mt-1 font-mono">{order.order_number}</p>
        </div>

        <div className="flex-1">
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
    </div>
  );
}