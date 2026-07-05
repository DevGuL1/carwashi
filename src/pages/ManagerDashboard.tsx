import React, { useEffect, useState } from "react";
import { trpc } from "../lib/trpc";
import {
  ShoppingBag, Users, Plus, FileText, ClipboardList, Trash2,
  UserPlus, LogOut, CheckCircle, RefreshCw, Car, Phone, HelpCircle,
  Layers, Settings, Shield, Lock, Tag, DollarSign
} from "lucide-react";
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

interface ManagerDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function ManagerDashboard({ user, onLogout }: ManagerDashboardProps) {
  // Database States
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);

  // View control: "orders" or "database"
  const [currentView, setCurrentView] = useState<"orders" | "database">("orders");

  // Search/Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Analytics
  const [categoryData, setCategoryData] = useState<any[]>([]);

  // Modals / Forms
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);

  // New Order Form State
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [vehicleType, setVehicleType] = useState("None");
  const [orderNotes, setOrderNotes] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  // New Staff State
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");

  // New Category State
  const [newCatId, setNewCatId] = useState("");
  const [newCatName, setNewCatName] = useState("");

  // New Vehicle State
  const [newVehId, setNewVehId] = useState("");
  const [newVehName, setNewVehName] = useState("");

  // New Service State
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

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [uList, oList, sList, catList, vehList, catData] = await Promise.all([
        trpc.users.list.query(),
        trpc.orders.list.query(),
        trpc.services.list.query(),
        trpc.categories.list.query(),
        trpc.vehicles.list.query(),
        trpc.analytics.byCategory.query()
      ]);
      setUsers(uList);
      setOrders(oList);
      setServices(sList);
      setCategories(catList);
      setVehicles(vehList);
      setCategoryData(catData);
    } catch (err: any) {
      setError(err.message || "მონაცემების ჩატვირთვა ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone || !selectedServiceId) return;

    try {
      setActionLoading(true);
      const selectedService = services.find(s => s.id === selectedServiceId);
      const finalPrice = customPrice !== "" ? Number(customPrice) : (selectedService ? selectedService.price : 0);

      await trpc.orders.create.mutate({
        customerName: custName,
        customerPhone: custPhone,
        serviceId: selectedServiceId,
        staffId: assigneeId || null,
        notes: orderNotes,
        vehicleType,
        price: finalPrice
      } as any);

      // Clear Form & Close
      setCustName("");
      setCustPhone("");
      setSelectedServiceId("");
      setVehicleType("None");
      setOrderNotes("");
      setAssigneeId("");
      setCustomPrice("");
      setShowAddOrderModal(false);

      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "შეკვეთის შექმნა ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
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

  // Database additions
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
        role: "staff",
        password: newStaffPassword
      });
      setNewStaffName("");
      setNewStaffEmail("");
      setNewStaffPassword("");
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "ოპერატორის დამატება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    showConfirm("დარწმუნებული ხართ, რომ გსურთ ამ მომხმარებლის წაშლა?", async () => {
      try {
        setActionLoading(true);
        await trpc.users.delete.mutate(id);
        await fetchData();
      } catch (err: any) {
        showAlert(err.message || "წაშლა ვერ მოხერხდა", "შეცდომა");
      } finally {
        setActionLoading(false);
      }
    });
  };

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

  const handleServiceChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const service = services.find(s => s.id === serviceId);
    if (service) {
      setCustomPrice(service.price.toString());
      if (service.categoryId === "car") {
        setVehicleType("Sedan");
      } else {
        setVehicleType("None");
      }
    } else {
      setCustomPrice("");
      setVehicleType("None");
    }
  };

  // Filter staff users
  const staffMembers = users.filter(u => u.role === "staff");

  // KPI Calculations
  const activeOrdersCount = orders.filter(o => o.status === "started" || o.status === "pending").length;
  const unassignedCount = orders.filter(o => !o.staffId && o.status !== "completed").length;
  const completedTodayCount = orders.filter(o => {
    if (o.status !== "completed" || !o.completedAt) return false;
    const completedDate = new Date(o.completedAt).toDateString();
    const today = new Date().toDateString();
    return completedDate === today;
  }).length;

  // Filtered orders list
  const filteredOrders = orders.filter(o => {
    const service = services.find(s => s.id === o.serviceId);
    const serviceName = service ? service.name : "";

    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search) ||
      serviceName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "all" || o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">მიღებული</span>;
      case "started":
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">მიმდინარე</span>;
      case "completed":
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">დასრულებული</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9]">
        <div className="text-center space-y-4">
          <RefreshCw className="w-10 h-10 animate-spin text-[#002B5B] mx-auto" />
          <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">მიმდინარეობს მენეჯერ დაშბორდის ინიციალიზაცია...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] pb-24 text-[#1E293B]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#002B5B] to-[#0d569f] text-white rounded-xl flex items-center justify-center font-serif font-extrabold text-xl shadow-md border border-white/10 select-none">
              ძ
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-[#002B5B] tracking-tight">Dzmakacunebi</h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-0.5">მენეჯერის მართვის პანელი • Manager Suite</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            {/* View switcher tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setCurrentView("orders")}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  currentView === "orders" ? "bg-white text-[#002B5B] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📋 შეკვეთები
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
                <div className="text-[10px] text-brand-800 font-bold uppercase tracking-wider">მენეჯერი</div>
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

        {currentView === "orders" ? (
          <>
            {/* KPI statistics cards row */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {/* Quick Action Button Card */}
              <div className="bg-[#002B5B] rounded-2xl p-6 text-white flex flex-col justify-between shadow-md min-h-[160px]">
                <div>
                  <h3 className="font-serif font-bold text-lg">ახალი შეკვეთა</h3>
                  <p className="text-xs text-slate-200 mt-1 font-light">სერვისის, კლიენტისა და შემსრულებლის სწრაფი რეგისტრაცია.</p>
                </div>
                <button
                  onClick={() => setShowAddOrderModal(true)}
                  className="mt-4 w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-[#002B5B] font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>შეკვეთის გაფორმება</span>
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">აქტიური პროცესები</span>
                  <h3 className="text-3xl font-bold font-serif text-[#002B5B]">{activeOrdersCount}</h3>
                  <p className="text-xs text-blue-700 mt-1 font-semibold">ოპერატორების მუშაობაში</p>
                </div>
                <div className="p-3 bg-blue-50 text-blue-800 rounded-xl">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">განუსაზღვრელი</span>
                  <h3 className="text-3xl font-bold font-serif text-amber-600">{unassignedCount}</h3>
                  <p className="text-xs text-amber-600 mt-1 font-semibold">საჭიროებს პერსონალს</p>
                </div>
                <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
                  <HelpCircle className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">დღეს დასრულდა</span>
                  <h3 className="text-3xl font-bold font-serif text-emerald-600">{completedTodayCount}</h3>
                  <p className="text-xs text-emerald-600 mt-1 font-semibold">✓ დღევანდელი ნორმა</p>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Analytics & Team Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Work category statistics */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="text-base font-serif font-bold text-[#002B5B] border-b border-slate-100 pb-3">განყოფილებების დატვირთვა</h3>
                <div className="h-60 w-full">
                  {categoryData.length === 0 ? (
                    <div className="text-sm text-slate-400 flex items-center justify-center h-full">მონაცემები არ მოიძებნა</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} fontWeight="bold" />
                        <YAxis stroke="#94A3B8" fontSize={11} fontWeight="bold" />
                        <Tooltip formatter={(value) => `${value} ₾`} />
                        <Bar dataKey="value" name="შემოსავალი (₾)" fill="#002B5B" radius={[6, 6, 0, 0]} barSize={28}>
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? "#002B5B" : index === 1 ? "#003F88" : "#D97706"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Active Operators View */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-serif font-bold text-base text-[#002B5B]">ოპერატორები</h3>
                  <button
                    onClick={() => {
                      setCurrentView("database");
                    }}
                    className="flex items-center gap-1 py-1 px-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-[10px] font-bold rounded-lg text-[#002B5B] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ახალი</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {staffMembers.map((staff) => {
                    const assignedCount = orders.filter(o => o.staffId === staff.id && o.status !== "completed").length;

                    return (
                      <div key={staff.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={staff.avatar}
                            alt={staff.name}
                            className="w-8.5 h-8.5 rounded-full border border-slate-200 bg-white"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="text-xs font-bold text-slate-800">{staff.name}</div>
                            <div className="text-[10px] text-slate-500">{staff.email}</div>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                          assignedCount > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {assignedCount > 0 ? `${assignedCount} აქტიური` : "თავისუფალი"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Master Active Orders Queue */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
                <h3 className="font-serif font-bold text-lg text-[#002B5B]">აქტიური შეკვეთების ჟურნალი</h3>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="ძებნა (კლიენტი, ID)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] bg-slate-50 w-44 font-medium"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] bg-slate-50 text-slate-600 font-semibold"
                  >
                    <option value="all">ყველა სტატუსი</option>
                    <option value="pending">მიღებული</option>
                    <option value="started">მიმდინარე</option>
                    <option value="completed">დასრულებული</option>
                  </select>
                </div>
              </div>

              {/* Orders list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOrders.map((ord) => {
                  const srv = services.find(s => s.id === ord.serviceId);
                  const assigned = users.find(u => u.id === ord.staffId);

                  return (
                    <div key={ord.id} className="p-4 border border-slate-200 hover:border-slate-300 rounded-2xl bg-white space-y-3 shadow-sm transition-all">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-500 bg-slate-100 rounded">#{ord.id}</span>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(ord.status)}
                          <button
                            onClick={() => handleDeleteOrder(ord.id)}
                            disabled={actionLoading}
                            className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-slate-50 transition-colors disabled:opacity-50"
                            title="შეკვეთის წაშლა"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-slate-800">{ord.customerName}</h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 font-medium">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{ord.customerPhone}</span>
                        </div>
                      </div>

                      <div className="text-xs border-t border-b border-slate-100 py-2 space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">სერვისი:</span>
                          <span className="font-bold text-slate-700">{srv ? srv.name : "უცნობი"}</span>
                        </div>
                        {ord.vehicleType !== "None" && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">ტიპი:</span>
                            <span className="font-bold text-[#002B5B] flex items-center gap-1">
                              <Car className="w-3.5 h-3.5" /> {ord.vehicleType}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">ფასი:</span>
                          <span className="font-bold text-slate-900">₾{ord.price}</span>
                        </div>
                        {ord.notes && (
                          <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded-lg">„{ord.notes}“</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 font-bold">მიმაგრება:</span>
                          <select
                            value={ord.staffId || ""}
                            onChange={(e) => handleAssignStaff(ord.id, e.target.value || null)}
                            disabled={actionLoading}
                            className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] text-slate-700 bg-slate-50 font-semibold"
                          >
                            <option value="">-- აირჩიეთ --</option>
                            {staffMembers.map(u => (
                              <option key={u.id} value={u.id}>{u.name}</option>
                            ))}
                          </select>
                        </div>
                        
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {new Date(ord.createdAt).toLocaleDateString("ka-GE")}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <div className="md:col-span-2 text-center py-12 text-slate-400 font-bold">აქტიური შეკვეთები არ მოიძებნა</div>
                )}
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
                  <span className="text-xs text-slate-400 font-bold">{staffMembers.length} პერსონალი</span>
                </div>

                {/* Inline form to add staff */}
                <form onSubmit={handleAddStaff} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3.5">
                  <div className="text-[11px] font-bold text-[#002B5B] uppercase tracking-wider">ახალი პერსონალის დამატება:</div>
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
                  <div className="flex gap-3">
                    <input
                      type="text"
                      required
                      placeholder="პაროლი"
                      value={newStaffPassword}
                      onChange={(e) => setNewStaffPassword(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] rounded-lg text-xs outline-none flex-1 font-mono"
                    />
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="py-2 px-4 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white font-bold rounded-lg text-xs transition-colors shadow disabled:opacity-50"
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
                        {u.id !== user.id && u.role !== "admin" && (
                          <button
                            onClick={() => handleDeleteUser(u.id)}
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

              {/* Section 3: Categories & Vehicle Types Administration */}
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

              {/* Section 4: Vehicle Types / Sizes Administration */}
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

      {/* New Order Modal Dialog */}
      {showAddOrderModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-lg font-serif font-bold text-[#002B5B]">ახალი შეკვეთის გაფორმება</h3>
              <p className="text-xs text-slate-500 mt-1">შეიყვანეთ კლიენტისა და მომსახურების დეტალები.</p>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">კლიენტის სახელი</label>
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="მაგ: გიორგი ბერიძე"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">მობილური</label>
                  <input
                    type="text"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="მაგ: 599 12 34 56"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">სასურველი სერვისი</label>
                  <select
                    required
                    value={selectedServiceId}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] bg-white text-slate-700 font-semibold"
                  >
                    <option value="">-- აირჩიეთ სერვისი --</option>
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.name} — ({srv.price} ₾)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ტარიფი (₾)</label>
                  <input
                    type="number"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    placeholder="ნაგულისხმევი ტარიფი"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] font-bold text-[#002B5B]"
                  />
                </div>
              </div>

              {/* Vehicle Type select populated dynamically */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ავტომობილის ტიპი</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] bg-white text-slate-700 font-semibold"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">დაავალეთ პერსონალს</label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] bg-white text-slate-700 font-semibold"
                >
                  <option value="">-- მოგვიანებით მიმაგრება --</option>
                  {staffMembers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">კლიენტის შენიშვნა</label>
                <textarea
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="მაგ: დამატებითი ქიმწმენდა სალონის უკანა ნაწილში..."
                  rows={2}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#002B5B] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddOrderModal(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2.5 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  შექმნა
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
