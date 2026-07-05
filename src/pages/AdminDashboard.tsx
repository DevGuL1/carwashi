import React, { useEffect, useState } from "react";
import { trpc } from "../lib/trpc";
import {
  Users, TrendingUp, ShoppingBag, Plus, Trash2, Calendar,
  Activity, UserPlus, LogOut, CheckCircle2, RefreshCw, Layers,
  Car, Search, Eye, Shield, Settings, Tag, Lock, DollarSign
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  // Database States
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  // View control: "analytics" or "database"
  const [currentView, setCurrentView] = useState<"analytics" | "database">("analytics");

  // UI Control States
  const [timeRange, setTimeRange] = useState<"daily" | "weekly" | "monthly" | "quarterly" | "biannual" | "yearly">("monthly");
  const [chartData, setChartData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [vehicleData, setVehicleData] = useState<any[]>([]);
  const [staffPerformance, setStaffPerformance] = useState<any[]>([]);

  // Search & Filter States
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Add Staff State
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<"admin" | "manager" | "staff">("staff");

  // Add Category State
  const [newCatId, setNewCatId] = useState("");
  const [newCatName, setNewCatName] = useState("");

  // Add Vehicle State
  const [newVehId, setNewVehId] = useState("");
  const [newVehName, setNewVehName] = useState("");

  // Add Service State
  const [newSrvName, setNewSrvName] = useState("");
  const [newSrvCatId, setNewSrvCatId] = useState("");
  const [newSrvPrice, setNewSrvPrice] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom modals states
  const [confirmModal, setConfirmModal] = useState<{
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [alertModal, setAlertModal] = useState<{
    message: string;
    title?: string;
  } | null>(null);

  const showConfirm = (message: string, onConfirm: () => void) => {
    setConfirmModal({ message, onConfirm });
  };

  const showAlert = (message: string, title?: string) => {
    setAlertModal({ message, title });
  };

  // Fetch all primary database values
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [uList, oList, sList, catList, vehList, lList] = await Promise.all([
        trpc.users.list.query(),
        trpc.orders.list.query(),
        trpc.services.list.query(),
        trpc.categories.list.query(),
        trpc.vehicles.list.query(),
        trpc.logs.list.query()
      ]);
      setUsers(uList);
      setOrders(oList);
      setServices(sList);
      setCategories(catList);
      setVehicles(vehList);
      setLogs(lList);
    } catch (err: any) {
      setError(err.message || "მონაცემების ჩატვირთვა ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  // Fetch analytics specifically based on selected range
  const fetchAnalytics = async () => {
    try {
      let data: any[] = [];
      if (timeRange === "daily") {
        data = await trpc.analytics.daily.query();
      } else if (timeRange === "weekly") {
        data = await trpc.analytics.weekly.query();
      } else if (timeRange === "monthly") {
        data = await trpc.analytics.monthly.query();
      } else if (timeRange === "quarterly") {
        data = await trpc.analytics.quarterly.query();
      } else if (timeRange === "biannual") {
        data = await trpc.analytics.biannual.query();
      } else if (timeRange === "yearly") {
        data = await trpc.analytics.yearly.query();
      }
      setChartData(data);

      const [catData, vehData, stfStats] = await Promise.all([
        trpc.analytics.byCategory.query(),
        trpc.analytics.byVehicleType.query(),
        trpc.analytics.byStaff.query()
      ]);
      setCategoryData(catData);
      setVehicleData(vehData);
      setStaffPerformance(stfStats);
    } catch (err) {
      console.error("ანალიტიკის ჩატვირთვის შეცდომა", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange, orders]);

  // Actions
  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName || !newStaffEmail || !newStaffPassword) {
      showAlert("გთხოვთ შეავსოთ ყველა ველი", "ყურადღება");
      return;
    }
    try {
      setActionLoading(true);
      await trpc.users.create.mutate({
        name: newStaffName,
        email: newStaffEmail,
        role: newStaffRole,
        password: newStaffPassword
      });
      // Reset
      setNewStaffName("");
      setNewStaffEmail("");
      setNewStaffPassword("");
      setNewStaffRole("staff");
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "მომხმარებლის დამატება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ თანამშრომლის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.users.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message || "თანამშრომლის წაშლა ვერ მოხერხდა", "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

  const handleAssignStaff = async (orderId: string, staffId: string | null) => {
    try {
      setActionLoading(true);
      await trpc.orders.assign.mutate({ orderId, staffId: staffId || null });
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "პერსონალის მიმაგრება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: "pending" | "started" | "completed") => {
    try {
      setActionLoading(true);
      await trpc.orders.updateStatus.mutate({ orderId, status });
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "სტატუსის განახლება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  // Database modifiers
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatId || !newCatName) return;
    try {
      setActionLoading(true);
      await trpc.categories.create.mutate({ id: newCatId, name: newCatName });
      setNewCatId("");
      setNewCatName("");
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "კატეგორიის დამატება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ კატეგორიის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.categories.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message, "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehId || !newVehName) return;
    try {
      setActionLoading(true);
      await trpc.vehicles.create.mutate({ id: newVehId, name: newVehName });
      setNewVehId("");
      setNewVehName("");
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "ტიპის დამატება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ ავტომობილის ტიპის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.vehicles.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message, "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvName || !newSrvCatId || !newSrvPrice) return;
    try {
      setActionLoading(true);
      await trpc.services.create.mutate({
        name: newSrvName,
        categoryId: newSrvCatId,
        price: Number(newSrvPrice)
      });
      setNewSrvName("");
      setNewSrvCatId("");
      setNewSrvPrice("");
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "სერვისის დამატება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ სერვისის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.services.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message, "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

  const handleDeleteOrder = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ შეკვეთის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.orders.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message || "შეკვეთის წაშლა ვერ მოხერხდა", "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

  // Calculations for KPI
  const completedOrders = orders.filter(o => o.status === "completed");
  const activeOrders = orders.filter(o => o.status === "started" || o.status === "pending");
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.price, 0);
  const totalStaff = users.filter(u => u.role === "staff").length;

  // Filtered orders list
  const filteredOrders = orders.filter(o => {
    const service = services.find(s => s.id === o.serviceId);
    const serviceName = service ? service.name : "";
    const serviceCategory = service ? service.categoryId : "";

    const matchesSearch = 
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerPhone.includes(orderSearch) ||
      serviceName.toLowerCase().includes(orderSearch.toLowerCase());

    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || serviceCategory === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">მიღებული</span>;
      case "started":
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">მიმდინარე</span>;
      case "completed":
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">დასრულებული</span>;
      default:
        return null;
    }
  };

  // Pie colors
  const COLORS = ["#002B5B", "#003F88", "#10b981", "#f59e0b", "#6366f1"];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9]">
        <div className="text-center space-y-4">
          <RefreshCw className="w-10 h-10 animate-spin text-[#002B5B] mx-auto" />
          <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">მიმდინარეობს ადმინ დაშბორდის ინიციალიზაცია...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] pb-24 text-[#1E293B]">
      {/* Upper Brand Ribbon */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#002B5B] to-[#0d569f] text-white rounded-xl flex items-center justify-center font-serif font-extrabold text-xl shadow-md border border-white/10 select-none">
              ძ
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-[#002B5B] tracking-tight">Dzmakacunebi</h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-0.5">ადმინისტრატორის პორტალი • System Admin</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            {/* View selector tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setCurrentView("analytics")}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  currentView === "analytics" ? "bg-white text-[#002B5B] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📊 ანალიტიკა
              </button>
              <button
                onClick={() => setCurrentView("database")}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  currentView === "database" ? "bg-white text-[#002B5B] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                ⚙️ მონაცემების მართვა
              </button>
            </div>

            <div className="flex items-center gap-3 text-right">
              <img
                src={user.avatar || "https://api.dicebear.com/7.x/adventurer/svg"}
                alt="Avatar"
                className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50"
                referrerPolicy="no-referrer"
              />
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-slate-800">{user.name}</div>
                <div className="text-[10px] text-red-600 font-bold uppercase tracking-wider">ადმინისტრატორი</div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-all text-xs font-semibold flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>გამოსვლა</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {currentView === "analytics" ? (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi_grid">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">ჯამური შემოსავალი</span>
                  <h3 className="text-2xl font-bold font-serif text-[#002B5B]">{totalRevenue.toFixed(1)} ₾</h3>
                  <p className="text-xs text-emerald-600 mt-1 font-semibold">✓ დასრულებული შეკვეთებიდან</p>
                </div>
                <div className="p-3 bg-blue-50 text-[#002B5B] rounded-xl">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">შესრულებული</span>
                  <h3 className="text-2xl font-bold font-serif text-[#002B5B]">{completedOrders.length}</h3>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">რეცხვა და ქიმწმენდა</p>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">აქტიური პროცესები</span>
                  <h3 className="text-2xl font-bold font-serif text-amber-600">{activeOrders.length}</h3>
                  <p className="text-xs text-amber-600 mt-1 font-semibold">● რიგში ან მუშავდება</p>
                </div>
                <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">პერსონალი</span>
                  <h3 className="text-2xl font-bold font-serif text-[#002B5B]">{totalStaff}</h3>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">აქტიური ოპერატორი</p>
                </div>
                <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Analytics Section with range selector */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="flex items-center gap-2.5">
                  <Activity className="w-5 h-5 text-[#002B5B]" />
                  <h2 className="text-base font-serif font-bold text-[#002B5B]">გაყიდვებისა და შეკვეთების ანალიტიკა</h2>
                </div>

                {/* Time range selector tabs */}
                <div className="flex flex-wrap gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200" id="time_range_tabs">
                  {[
                    { id: "daily", label: "დღიური (7დ)" },
                    { id: "weekly", label: "კვირეული (4კვ)" },
                    { id: "monthly", label: "6 თვე" },
                    { id: "quarterly", label: "კვარტალური (3თ)" },
                    { id: "biannual", label: "6 თვე (ალტ)" },
                    { id: "yearly", label: "წლიური (12თ)" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setTimeRange(tab.id as any)}
                      className={`py-1 px-2.5 text-[11px] font-bold rounded transition-all ${
                        timeRange === tab.id
                          ? "bg-[#002B5B] text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Charts Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Trend chart */}
                <div className="lg:col-span-2 space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">ფინანსური და შეკვეთების დინამიკა</h4>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#002B5B" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#002B5B" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} fontWeight="bold" />
                        <YAxis stroke="#94A3B8" fontSize={11} fontWeight="bold" />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1' }} />
                        <Legend />
                        <Area name="შემოსავალი (₾)" type="monotone" dataKey="revenue" stroke="#002B5B" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                        <Area name="შეკვეთები" type="monotone" dataKey="orders" stroke="#10B981" strokeWidth={2.5} fillOpacity={0} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Category & Vehicle distributions */}
                <div className="space-y-4">
                  <div className="border border-slate-100 bg-slate-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <Layers className="w-4 h-4 text-[#002B5B]" />
                      <span>განყოფილების წილი შემოსავალში</span>
                    </div>
                    <div className="h-44 w-full flex items-center justify-center">
                      {categoryData.length === 0 ? (
                        <div className="text-xs text-slate-400 font-bold">მონაცემები არ არის</div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value} ₾`} />
                            <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  {/* Vehicle Type */}
                  <div className="border border-slate-100 bg-slate-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <Car className="w-4 h-4 text-[#002B5B]" />
                      <span>რეცხვის ტიპები (SUV vs სედანი)</span>
                    </div>
                    <div className="h-40 w-full">
                      {vehicleData.length === 0 ? (
                        <div className="text-xs text-slate-400 font-bold flex items-center justify-center h-full">ავტო რეცხვის მონაცემები არ არის</div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={vehicleData} layout="vertical" margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                            <XAxis type="number" stroke="#94A3B8" fontSize={10} />
                            <YAxis dataKey="label" type="category" stroke="#94A3B8" fontSize={11} width={60} />
                            <Tooltip formatter={(value) => `${value} ₾`} />
                            <Bar dataKey="value" name="შემოსავალი" fill="#003F88" radius={[0, 4, 4, 0]} barSize={14}>
                              {vehicleData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? "#002B5B" : "#003F88"} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Staff Efficiency Ranking */}
              <div className="border-t border-slate-100 pt-6 space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">პერსონალის პროდუქტიულობა (შესრულებული სამუშაო)</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm text-slate-500">
                    <thead className="bg-slate-50 text-xs text-slate-700 uppercase">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-slate-600">თანამშრომელი</th>
                        <th className="px-6 py-3 font-semibold text-slate-600 text-center">შესრულებული შეკვეთები</th>
                        <th className="px-6 py-3 font-semibold text-slate-600 text-right">გენერირებული შემოსავალი</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {staffPerformance.map((stf, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-900">{stf.name}</td>
                          <td className="px-6 py-4 text-center text-slate-700 font-medium">{stf.ordersCount} შეკვეთა</td>
                          <td className="px-6 py-4 text-right text-[#002B5B] font-bold">{stf.revenue.toFixed(1)} ₾</td>
                        </tr>
                      ))}
                      {staffPerformance.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-6 py-4 text-center text-slate-400 font-bold">ინფორმაცია არ მოიძებნა</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Content Tabs: Staff & Orders Control */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Staff Manager - Left Col */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 h-fit">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#002B5B]" />
                    <h3 className="font-serif font-bold text-base text-[#002B5B]">პერსონალი</h3>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentView("database");
                    }}
                    className="p-1.5 bg-[#002B5B] hover:bg-[#003F88] text-white rounded shadow-sm transition-colors"
                    title="პერსონალის მართვა"
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>

                {/* Staff list */}
                <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                  {users.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar || "https://api.dicebear.com/7.x/adventurer/svg"}
                          alt={u.name}
                          className="w-10 h-10 rounded-full border border-slate-200 bg-white"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-800">{u.name}</div>
                          <div className="text-[10px] text-slate-500">{u.email}</div>
                          <span className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold rounded uppercase ${
                            u.role === "admin" ? "bg-red-100 text-red-800" :
                            u.role === "manager" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                          }`}>
                            {u.role === "admin" ? "ადმინი" : u.role === "manager" ? "მენეჯერი" : "ოპერატორი"}
                          </span>
                        </div>
                      </div>

                      {u.id !== user.id && (
                        <button
                          onClick={() => handleDeleteStaff(u.id)}
                          disabled={actionLoading}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                          title="წაშლა"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Orders Controller - Right 2 Cols */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
                  <h3 className="font-serif font-bold text-base text-[#002B5B]">ყველა შეკვეთის რეესტრი</h3>
                  
                  {/* Filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="ძებნა (ID, სახელი...)"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand-800 bg-slate-50 w-44 font-medium"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand-800 bg-slate-50 text-slate-600 font-semibold"
                    >
                      <option value="all">ყველა სტატუსი</option>
                      <option value="pending">მიღებული</option>
                      <option value="started">მიმდინარე</option>
                      <option value="completed">დასრულებული</option>
                    </select>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand-800 bg-slate-50 text-slate-600 font-semibold"
                    >
                      <option value="all">ყველა კატეგორია</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Orders list */}
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {filteredOrders.map((ord) => {
                    const srv = services.find(s => s.id === ord.serviceId);
                    const assigned = users.find(u => u.id === ord.staffId);

                    return (
                      <div key={ord.id} className="p-4 border border-slate-200 rounded-2xl hover:border-slate-300 shadow-sm transition-all bg-white space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-500 bg-slate-100 rounded">#{ord.id}</span>
                            <h4 className="font-bold text-sm text-slate-800">{ord.customerName}</h4>
                            <span className="text-xs text-slate-500 font-medium">({ord.customerPhone})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">₾{ord.price}</span>
                            {getStatusBadge(ord.status)}
                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              disabled={actionLoading}
                              className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 ml-1"
                              title="შეკვეთის წაშლა"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-500 border-t border-b border-slate-100 py-2.5">
                          <div>
                            <div className="font-bold text-slate-700">სერვისი: <span className="text-slate-900">{srv ? srv.name : "უცნობი"}</span></div>
                            {ord.vehicleType !== "None" && (
                              <div className="text-[11px] text-[#002B5B] font-bold mt-1">🚘 ავტომობილი: {ord.vehicleType}</div>
                            )}
                            {ord.notes && <div className="text-xs italic text-slate-500 mt-1.5 bg-slate-50 p-1.5 rounded">📝 „{ord.notes}“</div>}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold uppercase text-[9px] text-slate-400">პერსონალი:</span>
                              <span className="font-bold text-slate-800">{assigned ? assigned.name : "დაუნიშნავი"}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-semibold">
                              შექმნილია: {new Date(ord.createdAt).toLocaleString("ka-GE")}
                            </div>
                            {ord.completedAt && (
                              <div className="text-[10px] text-emerald-600 font-bold">
                                დასრულდა: {new Date(ord.completedAt).toLocaleString("ka-GE")}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Admin control actions on each ticket */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          {/* Assign staff dropdown */}
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-400 font-bold">დანიშვნა:</span>
                            <select
                              value={ord.staffId || ""}
                              onChange={(e) => handleAssignStaff(ord.id, e.target.value || null)}
                              disabled={actionLoading}
                              className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand-800 text-slate-700 bg-slate-50 font-semibold"
                            >
                              <option value="">-- აირჩიეთ ოპერატორი --</option>
                              {users
                                .filter(u => u.role === "staff")
                                .map(u => (
                                  <option key={u.id} value={u.id}>{u.name}</option>
                                ))
                              }
                            </select>
                          </div>

                          {/* Status override buttons */}
                          <div className="flex items-center gap-1">
                            {ord.status !== "pending" && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, "pending")}
                                disabled={actionLoading}
                                className="py-1 px-2 border border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100 text-[10px] font-bold rounded"
                              >
                                რიგში
                              </button>
                            )}
                            {ord.status !== "started" && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, "started")}
                                disabled={actionLoading}
                                className="py-1 px-2 border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 text-[10px] font-bold rounded"
                              >
                                დაწყება
                              </button>
                            )}
                            {ord.status !== "completed" && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, "completed")}
                                disabled={actionLoading}
                                className="py-1 px-2 border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold rounded"
                              >
                                დასრულება
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredOrders.length === 0 && (
                    <div className="text-center py-12 text-slate-400 font-bold">შესაბამისი შეკვეთა ვერ მოიძებნა</div>
                  )}
                </div>
              </div>
            </div>

            {/* Activity Logs Section */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Activity className="w-5 h-5 text-[#002B5B]" />
                <h3 className="font-serif font-bold text-base text-[#002B5B]">სისტემური აქტივობების ჟურნალი</h3>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-2 font-mono text-[11px]">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between p-2 border border-slate-100 rounded bg-slate-50">
                    <div className="flex gap-2 text-slate-700">
                      <span className="text-slate-400 font-bold">[{new Date(log.timestamp).toLocaleTimeString("ka-GE")}]</span>
                      <span className="font-bold text-slate-900">{log.userName}:</span>
                      <span>{log.action}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold">{new Date(log.timestamp).toLocaleDateString("ka-GE")}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Bento Database Editor Tab */
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
              <Settings className="w-5 h-5 text-[#002B5B]" />
              <h2 className="text-lg font-serif font-bold text-[#002B5B]">სამრეცხაო მონაცემთა ბაზა (Bento Database Editor)</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Section 1: Staff Members & Password Administration */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#002B5B]" />
                    <h3 className="font-bold text-sm text-[#002B5B] uppercase tracking-wide">ოპერატორების მართვა (user:pass)</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-bold">{users.length} მომხმარებელი</span>
                </div>

                {/* Inline form to add staff */}
                <form onSubmit={handleAddStaff} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3.5">
                  <div className="text-[11px] font-bold text-[#002B5B] uppercase tracking-wider">ახალი მომხმარებლის დამატება:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="თანამშრომლის სახელი"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full"
                    />
                    <input
                      type="email"
                      required
                      placeholder="ელ-ფოსტა (Username)"
                      value={newStaffEmail}
                      onChange={(e) => setNewStaffEmail(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="პაროლი"
                      value={newStaffPassword}
                      onChange={(e) => setNewStaffPassword(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full font-mono"
                    />
                    <select
                      value={newStaffRole}
                      onChange={(e) => setNewStaffRole(e.target.value as any)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full font-semibold text-slate-700"
                    >
                      <option value="staff">ოპერატორი (პერსონალი)</option>
                      <option value="manager">მენეჯერი</option>
                      <option value="admin">ადმინისტრატორი</option>
                    </select>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="py-2 px-6 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white font-bold rounded-lg text-xs transition-colors shadow disabled:opacity-50"
                    >
                      რეგისტრაცია
                    </button>
                  </div>
                </form>

                {/* Staff List with delete button & passwords preview */}
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {users.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-8.5 h-8.5 rounded-full border border-slate-200 bg-white"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-800">{u.name}</div>
                          <div className="text-[10px] text-slate-500">{u.email}</div>
                          <div className="text-[10px] text-amber-600 font-mono mt-0.5">პაროლი: {u.password || "123"}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded">
                          {u.role === "admin" ? "ადმინი" : u.role === "manager" ? "მენეჯერი" : "ოპერატორი"}
                        </span>
                        {u.id !== user.id && (
                          <button
                            onClick={() => handleDeleteStaff(u.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: Services List & Addition */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Tag className="w-5 h-5 text-[#002B5B]" />
                    <h3 className="font-bold text-sm text-[#002B5B] uppercase tracking-wide">აქტიური სერვისების მენიუ</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-bold">{services.length} სერვისი</span>
                </div>

                {/* Inline form to add service */}
                <form onSubmit={handleAddService} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                  <div className="text-[11px] font-bold text-[#002B5B] uppercase tracking-wider">ახალი სერვისის შემოტანა:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="სერვისის სახელი (მაგ: პატარა რეცხვა)"
                      value={newSrvName}
                      onChange={(e) => setNewSrvName(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full"
                    />
                    <select
                      required
                      value={newSrvCatId}
                      onChange={(e) => setNewSrvCatId(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full font-semibold text-slate-700"
                    >
                      <option value="">-- აირჩიეთ კატეგორია --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-xs text-slate-400 font-bold">₾</span>
                      <input
                        type="number"
                        required
                        placeholder="სერვისის ტარიფი"
                        value={newSrvPrice}
                        onChange={(e) => setNewSrvPrice(e.target.value)}
                        className="pl-6 pr-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none w-full"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="py-2 px-4 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white font-bold rounded-lg text-xs transition-colors shadow disabled:opacity-50"
                    >
                      დამატება
                    </button>
                  </div>
                </form>

                {/* Services Grid */}
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {services.map((srv) => {
                    const cat = categories.find(c => c.id === srv.categoryId);
                    return (
                      <div key={srv.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
                        <div>
                          <div className="text-xs font-bold text-slate-800">{srv.name}</div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">კატეგორია: {cat ? cat.name : srv.categoryId}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-[#002B5B]">{srv.price} ₾</span>
                          <button
                            onClick={() => handleDeleteService(srv.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Categories Administration */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="w-5 h-5 text-[#002B5B]" />
                  <h3 className="font-bold text-sm text-[#002B5B] uppercase tracking-wide">სამრეცხაო კატეგორიები</h3>
                </div>

                <form onSubmit={handleAddCategory} className="flex gap-2 p-3 bg-slate-50 rounded-xl border border-slate-150">
                  <input
                    type="text"
                    required
                    placeholder="კატეგორიის ID (მაგ: car)"
                    value={newCatId}
                    onChange={(e) => setNewCatId(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none w-1/3"
                  />
                  <input
                    type="text"
                    required
                    placeholder="სახელი (მაგ: მანქანის რეცხვა)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none flex-1"
                  />
                  <button type="submit" className="px-3 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white text-xs font-bold rounded-lg transition-colors">
                    +
                  </button>
                </form>

                <div className="space-y-2 max-h-[180px] overflow-y-auto">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-2.5 border border-slate-100 rounded-lg bg-slate-50/50">
                      <div className="text-xs font-bold text-slate-700">
                        {c.name} <span className="text-[10px] text-slate-400 font-mono">({c.id})</span>
                      </div>
                      <button onClick={() => handleDeleteCategory(c.id)} className="p-1 text-slate-400 hover:text-red-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Vehicle Types Administration */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Car className="w-5 h-5 text-[#002B5B]" />
                  <h3 className="font-bold text-sm text-[#002B5B] uppercase tracking-wide">ავტომობილის ტიპები & ზომები</h3>
                </div>

                <form onSubmit={handleAddVehicle} className="flex gap-2 p-3 bg-slate-50 rounded-xl border border-slate-150">
                  <input
                    type="text"
                    required
                    placeholder="ტიპის ID (მაგ: SUV)"
                    value={newVehId}
                    onChange={(e) => setNewVehId(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none w-1/3"
                  />
                  <input
                    type="text"
                    required
                    placeholder="სახელი (მაგ: დიდი ჯიპი)"
                    value={newVehName}
                    onChange={(e) => setNewVehName(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none flex-1"
                  />
                  <button type="submit" className="px-3 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white text-xs font-bold rounded-lg transition-colors">
                    +
                  </button>
                </form>

                <div className="space-y-2 max-h-[180px] overflow-y-auto">
                  {vehicles.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-2.5 border border-slate-100 rounded-lg bg-slate-50/50">
                      <div className="text-xs font-bold text-slate-700">
                        {v.name} <span className="text-[10px] text-slate-400 font-mono">({v.id})</span>
                      </div>
                      {v.id !== "None" && (
                        <button onClick={() => handleDeleteVehicle(v.id)} className="p-1 text-slate-400 hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </main>

      {/* Custom Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <h3 className="font-serif font-bold text-slate-900 text-base">ნამდვილად გსურთ წაშლა?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{confirmModal.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg text-xs font-semibold transition-colors"
              >
                გაუქმება
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
              >
                წაშლა
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Alert Modal */}
      {alertModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <h3 className="font-serif font-bold text-slate-900 text-base">{alertModal.title || "შეტყობინება"}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{alertModal.message}</p>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAlertModal(null)}
                className="px-5 py-1.5 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
              >
                კარგი
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
