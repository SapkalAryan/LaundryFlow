import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Layout({ children }) {
  const { manager, signOut } = useAuth();
  const navigate = useNavigate();

  function onLogout() {
    signOut();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-800">LaundryFlow</span>
          <nav className="flex gap-4 text-sm">
            <Link className="hover:text-slate-900 text-slate-600" to="/dashboard">Dashboard</Link>
            <Link className="hover:text-slate-900 text-slate-600" to="/customers">Customers</Link>
            <Link className="hover:text-slate-900 text-slate-600" to="/pricing">Pricing</Link>
            <Link className="hover:text-slate-900 text-slate-600" to="/orders">Orders</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600">{manager?.username}</span>
          <button onClick={onLogout} className="text-red-600 hover:underline">Logout</button>
        </div>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}