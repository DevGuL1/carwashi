import React, { useEffect, useState } from "react";
import { trpc } from "../lib/trpc";
import {
  ShoppingBag, CheckCircle, RefreshCw, LogOut, Play, Check, Clock, AlertCircle, Sparkles
} from "lucide-react";

interface StaffDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function StaffDashboard({ user, onLogout }: StaffDashboardProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom alert modal state
  const [alertModal, setAlertModal] = useState<{
    message: string;
    title?: string;
  } | null>(null);

  const showAlert = (message: string, title?: string) => {
    setAlertModal({ message, title });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [oList, sList] = await Promise.all([
        trpc.orders.list.query(),
        trpc.services.list.query()
      ]);
      setOrders(oList);
      setServices(sList);
    } catch (err: any) {
      setError(err.message || "შეკვეთების ჩატვირთვა ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartOrder = async (orderId: string) => {
    try {
      setActionLoading(true);
      await trpc.orders.updateStatus.mutate({ orderId, status: "started" });
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "სამუშაოს დაწყება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      setActionLoading(true);
      await trpc.orders.complete.mutate({ orderId });
      await fetchData();
    } catch (err: any) {
      showAlert(err.message || "სამუშაოს დასრულება ვერ მოხერხდა", "შეცდომა");
    } finally {
      setActionLoading(false);
    }
  };

  // Calculations: operators see only their assigned tickets
  const myAssignedOrders = orders.filter(o => o.staffId === user.id);
  const activeOrders = myAssignedOrders.filter(o => o.status !== "completed");
  const completedOrders = myAssignedOrders.filter(o => o.status === "completed");
  const totalGELGenerated = completedOrders.reduce((sum, o) => sum + o.price, 0);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending": return <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-50 text-amber-700 border border-amber-200">გადმოცემული</span>;
      case "started": return <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">მუშავდება</span>;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9]">
        <div className="text-center space-y-4">
          <RefreshCw className="w-10 h-10 animate-spin text-[#002B5B] mx-auto" />
          <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">მიმდინარეობს სამუშაო პანელის ჩატვირთვა...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] pb-24 text-[#1E293B]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#002B5B] to-[#0d569f] text-white rounded-xl flex items-center justify-center font-serif font-extrabold text-xl shadow-md border border-white/10 select-none">
              ძ
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-[#002B5B] tracking-tight">Dzmakacunebi</h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-0.5">პერსონალის გარემო • Staff Suite</p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
            <div className="flex items-center gap-2.5 text-right">
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-10 h-10 rounded-full border border-slate-200 bg-white"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="text-sm font-semibold text-slate-800">{user.name}</div>
                <div className="text-[10px] text-[#002B5B] font-bold uppercase tracking-wider">ოპერატორი</div>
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

      <main className="max-w-5xl mx-auto px-6 mt-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Hello Banner & Personal Stats */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#002B5B]">გამარჯობა, {user.name.split(" ")[0]}! 👋</h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">თქვენთვის ამჟამად გამოყოფილია {activeOrders.length} აქტიური შეკვეთა.</p>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex gap-4 sm:gap-8">
            <div className="text-center md:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">სამუშაო რიგში</span>
              <span className="text-2xl font-bold font-serif text-amber-600">{activeOrders.length}</span>
            </div>
            <div className="w-px bg-slate-200 self-stretch" />
            <div className="text-center md:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">შესრულებული</span>
              <span className="text-2xl font-bold font-serif text-emerald-600">{completedOrders.length}</span>
            </div>
            <div className="w-px bg-slate-200 self-stretch" />
            <div className="text-center md:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">გამომუშავებული</span>
              <span className="text-2xl font-bold font-serif text-[#002B5B]">{totalGELGenerated.toFixed(1)} ₾</span>
            </div>
          </div>
        </div>

        {/* Two Columns: Active Queue vs Work History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Work Queue - Left 2 cols */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif font-bold text-lg text-[#002B5B] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#002B5B]" />
              <span>აქტიური დავალებების რიგი</span>
            </h3>

            <div className="space-y-4">
              {activeOrders.map((ord) => {
                const srv = services.find(s => s.id === ord.serviceId);

                return (
                  <div key={ord.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-300 transition-all">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-500 bg-slate-100 rounded">#{ord.id}</span>
                          <h4 className="font-bold text-sm text-slate-800">{ord.customerName}</h4>
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5 font-bold uppercase tracking-wider">{srv ? srv.name : "სერვისი"}</p>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-base font-extrabold text-[#002B5B] block">₾{ord.price}</span>
                        <div className="mt-1">{getStatusLabel(ord.status)}</div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 border-t border-b border-slate-100 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        {ord.vehicleType !== "None" && (
                          <div className="font-bold text-slate-700">🚘 ავტომობილი: {ord.vehicleType}</div>
                        )}
                        {ord.notes && (
                          <div className="text-xs italic text-slate-400 mt-1">📝 „{ord.notes}“</div>
                        )}
                      </div>
                      <div className="space-y-0.5 text-right sm:text-left">
                        <div className="text-[10px]">მიღებულია: {new Date(ord.createdAt).toLocaleString("ka-GE")}</div>
                        {ord.startedAt && (
                          <div className="text-[10px] text-[#002B5B] font-bold">დაიწყო: {new Date(ord.startedAt).toLocaleString("ka-GE")}</div>
                        )}
                      </div>
                    </div>

                    {/* Operational Actions */}
                    <div className="flex justify-end gap-2.5 pt-1">
                      {ord.status === "pending" && (
                        <button
                          onClick={() => handleStartOrder(ord.id)}
                          disabled={actionLoading}
                          className="w-full sm:w-auto py-2 px-5 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors active:scale-95 disabled:opacity-50"
                        >
                          <Play className="w-4.5 h-4.5 fill-white" />
                          <span>მუშაობის დაწყება</span>
                        </button>
                      )}

                      {ord.status === "started" && (
                        <button
                          onClick={() => handleCompleteOrder(ord.id)}
                          disabled={actionLoading}
                          className="w-full sm:w-auto py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors active:scale-95 disabled:opacity-50"
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>დასრულებულად მონიშვნა</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {activeOrders.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-600 space-y-2">
                  <CheckCircle className="w-8 h-8 mx-auto text-emerald-600" />
                  <p className="font-bold font-serif text-[#002B5B] text-lg">ყველა დავალება შესრულებულია!</p>
                  <p className="text-xs text-slate-500 font-semibold">თქვენს სამუშაო რიგში ამჟამად ახალი დავალებები არ არის.</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed History - Right Col */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-lg text-[#002B5B] flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <span>შესრულებულების ისტორია</span>
            </h3>

            <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
              {completedOrders.map((ord) => {
                const srv = services.find(s => s.id === ord.serviceId);

                return (
                  <div key={ord.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-xs space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold text-slate-500 bg-slate-100 rounded">#{ord.id}</span>
                      <span className="px-2 py-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 rounded">შესრულდა</span>
                    </div>

                    <div>
                      <div className="font-bold text-slate-800 text-xs">{ord.customerName}</div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-1">{srv ? srv.name : "სერვისი"}</div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                      <span>გამომუშავდა: <strong className="text-[#002B5B]">₾{ord.price}</strong></span>
                      <span>
                        {ord.completedAt ? new Date(ord.completedAt).toLocaleDateString("ka-GE") : ""}
                      </span>
                    </div>
                  </div>
                );
              })}

              {completedOrders.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 text-xs">
                  ისტორია ჯერჯერობით ცარიელია.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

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
