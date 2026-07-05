import React, { useEffect, useState } from "react";
import { trpc } from "./lib/trpc";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import { RefreshCw, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auto login check if token exists
  const checkSession = async () => {
    const token = localStorage.getItem("laundry_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const user = await trpc.auth.me.query();
      setCurrentUser(user);
    } catch (err: any) {
      console.warn("Session expired or invalid:", err);
      localStorage.removeItem("laundry_token");
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    try {
      await trpc.auth.logout.mutate();
    } catch (err) {
      console.error("Logout request error:", err);
    } finally {
      localStorage.removeItem("laundry_token");
      setCurrentUser(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafb]">
        <div className="text-center space-y-4">
          <RefreshCw className="w-10 h-10 animate-spin text-brand-800 mx-auto" />
          <p className="text-sm text-gray-500 font-light">მიმდინარეობს სესიის შემოწმება...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafb] text-gray-800" id="app_root">
      <AnimatePresence mode="wait">
        {!currentUser ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Home onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {currentUser.role === "admin" && (
              <AdminDashboard user={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === "manager" && (
              <ManagerDashboard user={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === "staff" && (
              <StaffDashboard user={currentUser} onLogout={handleLogout} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
