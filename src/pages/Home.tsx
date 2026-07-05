import React, { useState } from "react";
import { trpc } from "../lib/trpc";
import { KeyRound, Shield, Briefcase, UserCheck, AlertCircle, Lock, Mail, Settings, Globe, Check, Database, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface HomeProps {
  onLoginSuccess: (user: any) => void;
}

export default function Home({ onLoginSuccess }: HomeProps) {
  const [activeTab, setActiveTab] = useState<"credentials" | "quick">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showApiSettings, setShowApiSettings] = useState(false);
  const [apiOverrideUrl, setApiOverrideUrl] = useState(() => {
    return localStorage.getItem("custom_api_url") || "";
  });
  const [dbMode, setDbMode] = useState(() => {
    return localStorage.getItem("use_local_db") || "true";
  });

  const handleDbModeChange = (mode: string) => {
    localStorage.setItem("use_local_db", mode);
    setDbMode(mode);
    window.location.reload();
  };

  const handleResetDb = () => {
    if (window.confirm("ნამდვილად გსურთ ლოკალური NoSQL ბაზის რეზეტი? ყველა შექმნილი შეკვეთა და ცვლილება წაიშლება და აღდგება საწყისი დემო მონაცემები.")) {
      localStorage.removeItem("laundry_local_db");
      localStorage.removeItem("laundry_token");
      window.location.reload();
    }
  };

  const handleSaveApiUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiOverrideUrl.trim()) {
      localStorage.setItem("custom_api_url", apiOverrideUrl.trim());
      localStorage.setItem("use_local_db", "false"); // Automatically try to use cloud mode when setting custom URL
    } else {
      localStorage.removeItem("custom_api_url");
    }
    window.location.reload();
  };

  // Quick login choices
  const demoUsers = [
    { id: "usr_admin", name: "გიორგი ადმინისტრატორი", email: "giorgi.admin@laundry.ge", pass: "admin", label: "ადმინისტრატორი", desc: "სრული წვდომა, ანალიტიკა და მართვა", icon: Shield },
    { id: "usr_manager", name: "ნინო მენეჯერი", email: "nino.manager@laundry.ge", pass: "123", label: "მენეჯერი", desc: "შეკვეთების შექმნა, დანიშვნა და პერსონალი", icon: Briefcase },
    { id: "usr_dato", name: "დათო პერსონალი", email: "dato@laundry.ge", pass: "123", label: "ოპერატორი (დათო)", desc: "საკუთარი შეკვეთების ტრეკინგი და შესრულება", icon: UserCheck },
  ];

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("გთხოვთ შეავსოთ ყველა ველი");
      return;
    }
    setLoading("credentials");
    setError(null);
    try {
      const user = await trpc.auth.login.mutate({ email, password });
      localStorage.setItem("laundry_token", user.id);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || "ავტორიზაცია ვერ მოხერხდა. შეამოწმეთ ელ-ფოსტა და პაროლი.");
    } finally {
      setLoading(null);
    }
  };

  const handleQuickLogin = async (userId: string) => {
    setLoading(userId);
    setError(null);
    try {
      const user = await trpc.auth.login.mutate({ userId });
      localStorage.setItem("laundry_token", user.id);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || "სისტემაში შესვლა ვერ მოხერხდა");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] px-4 py-12 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-[#002B5B]" />
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#002B5B]/5 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#002B5B]/5 blur-3xl" />

      <div className="w-full max-w-lg" id="login_container">
        {/* Logo and Brand Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-tr from-[#002B5B] to-[#0d569f] text-white rounded-3xl shadow-xl mb-4 border-2 border-white/20 select-none"
          >
            <span className="text-4xl font-serif font-extrabold tracking-tight">ძ</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-3xl font-serif font-bold text-[#002B5B] tracking-tight"
          >
            Dzmakacunebi
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-xs text-slate-500 uppercase tracking-widest mt-1.5 font-bold"
          >
            მარტივი სამრეცხაო დაშბორდი • Business Suite
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white border border-slate-200/80 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
            <button
              onClick={() => {
                setActiveTab("credentials");
                setError(null);
              }}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === "credentials"
                  ? "bg-white text-[#002B5B] shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              🔐 ავტორიზაცია
            </button>
            <button
              onClick={() => {
                setActiveTab("quick");
                setError(null);
              }}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === "quick"
                  ? "bg-white text-[#002B5B] shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              ⚡ სწრაფი შესვლა
            </button>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {activeTab === "credentials" ? (
              /* Credential Form Layout */
              <form onSubmit={handleCredentialsLogin} className="space-y-5" id="credentials_form">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    ელ-ფოსტა
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="giorgi.admin@laundry.ge"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 focus:border-[#002B5B] focus:ring-2 focus:ring-[#002B5B]/10 rounded-xl text-slate-800 placeholder-slate-400 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    პაროლი
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 focus:border-[#002B5B] focus:ring-2 focus:ring-[#002B5B]/10 rounded-xl text-slate-800 placeholder-slate-400 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading === "credentials"}
                  className="w-full py-3.5 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white font-semibold rounded-xl transition-all shadow-md active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                >
                  {loading === "credentials" ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>მიმდინარეობს ავტორიზაცია...</span>
                    </>
                  ) : (
                    <span>შესვლა</span>
                  )}
                </button>

                <div className="text-[11px] text-slate-400 text-center leading-relaxed">
                  ნაგულისხმევი მომხმარებლები: <br />
                  ადმინი: <strong className="text-slate-500">giorgi.admin@laundry.ge</strong> (პაროლი: <strong className="text-slate-500">admin</strong>)<br />
                  მენეჯერი: <strong className="text-slate-500">nino.manager@laundry.ge</strong> (პაროლი: <strong className="text-slate-500">123</strong>)
                </div>
              </form>
            ) : (
              /* Quick demo bypass panel */
              <div className="space-y-3.5" id="quick_login_panel">
                {demoUsers.map((user) => {
                  const IconComp = user.icon;
                  const isUserLoading = loading === user.id;

                  return (
                    <button
                      key={user.id}
                      onClick={() => handleQuickLogin(user.id)}
                      disabled={!!loading}
                      className="w-full text-left p-4 rounded-xl border border-slate-150 bg-slate-50 hover:bg-slate-100/80 transition-all duration-200 flex items-center justify-between group disabled:opacity-50"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 group-hover:scale-105 transition-transform">
                          <IconComp className="w-4 h-4 text-[#002B5B]" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-800 uppercase tracking-wide">{user.label}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{user.desc}</div>
                        </div>
                      </div>

                      {isUserLoading ? (
                        <svg className="animate-spin h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        <span className="text-[10px] font-bold text-[#002B5B] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                          შესვლა ➔
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* API Connection settings override */}
          <div className="border-t border-slate-100 bg-slate-50/50 px-8 py-4 flex flex-col gap-2 rounded-b-2xl">
            <button
              type="button"
              onClick={() => setShowApiSettings(!showApiSettings)}
              className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider hover:text-[#002B5B] transition-colors w-full outline-none"
            >
              <span className="flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" />
                კავშირის პარამეტრები (API URL)
              </span>
              <span className="text-[10px] lowercase text-slate-400 font-medium">
                {showApiSettings ? "დამალვა" : "ჩვენება"}
              </span>
            </button>

            {showApiSettings && (
              <div className="space-y-4 mt-2 pt-2 border-t border-slate-100">
                {/* Database mode selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">მონაცემთა ბაზის რეჟიმი</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleDbModeChange("true")}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                        dbMode === "true"
                          ? "bg-[#002B5B] text-white border-[#002B5B] shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      NoSQL ლოკალური (უფასო)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDbModeChange("false")}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                        dbMode === "false"
                          ? "bg-[#002B5B] text-white border-[#002B5B] shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      ონლაინ სერვერი (Cloud)
                    </button>
                  </div>
                </div>

                {dbMode === "true" ? (
                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg space-y-2">
                    <p className="text-[11px] text-blue-700 leading-normal">
                      აქტიურია <strong>Offline-First NoSQL</strong> რეჟიმი. მონაცემები ინახება თქვენს ბრაუზერში (localStorage-ში). ეს რეჟიმი 100%-ით უფასოა და იდეალურია სატესტოდ GitHub/Vercel-ზე გასაშვებად.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetDb}
                      className="flex items-center gap-1 text-[10px] font-bold text-red-600 hover:text-red-700 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3 animate-spin hover:animate-none" />
                      ლოკალური ბაზის გასუფთავება / რეზეტი
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSaveApiUrl} className="space-y-3">
                    <p className="text-[11px] text-slate-500 leading-normal">
                      მიუთითეთ სერვერის API ბმული (მონაცემთა სინქრონიზაციისთვის):
                    </p>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                          <Globe className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="url"
                          placeholder="https://ais-pre-...run.app"
                          value={apiOverrideUrl}
                          onChange={(e) => setApiOverrideUrl(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 focus:border-[#002B5B] focus:ring-1 focus:ring-[#002B5B]/10 rounded-lg text-xs outline-none transition-all"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-3 py-2 bg-[#002B5B] hover:bg-[#002B5B]/90 text-white font-semibold rounded-lg text-xs transition-all shadow-sm active:scale-[0.98] flex items-center gap-1 shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        შენახვა
                      </button>
                    </div>
                    {localStorage.getItem("custom_api_url") && (
                      <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        აქტიურია: <code className="bg-emerald-50 px-1 py-0.5 rounded text-emerald-700 break-all">{localStorage.getItem("custom_api_url")}</code>
                      </div>
                    )}
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Footer info */}
        <div className="text-center mt-8 text-[11px] text-slate-400 uppercase tracking-widest font-bold">
          Dzmakacunebi &copy; 2026 • Business Suite
        </div>
      </div>
    </div>
  );
}
