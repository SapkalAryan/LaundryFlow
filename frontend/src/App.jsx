import { useEffect, useState } from "react";
import { getHealth } from "./services/api";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    getHealth()
      .then((d) => setStatus(d.db ? "Backend connected ✅" : "Backend up, DB down ❌"))
      .catch(() => setStatus("Backend unreachable ❌"));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-800">LaundryFlow</h1>
        <p className="mt-2 text-slate-600">{status}</p>
      </div>
    </div>
  );
}