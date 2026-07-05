// tRPC client simulator for simple laundry dashboard

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "staff";
  avatar: string;
  password?: string;
}

interface Service {
  id: string;
  categoryId: string;
  category: string;
  name: string;
  price: number;
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  staffId: string | null;
  status: "pending" | "started" | "completed";
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  notes: string;
  vehicleType: string;
  price: number;
}

interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}

interface DbData {
  users: User[];
  services: Service[];
  orders: Order[];
  logs: ActivityLog[];
  categories: { id: string; name: string }[];
  vehicles: { id: string; name: string }[];
}

const isLocalMode = (): boolean => {
  if (typeof window === "undefined") return false;
  const localDbValue = localStorage.getItem("use_local_db");
  if (localDbValue === "true") return true;
  if (localDbValue === "false") return false;

  // Auto-detect static hosting environments like Vercel, GitHub Pages, etc.
  const hostname = window.location.hostname;
  const isCloudRun = hostname.endsWith(".run.app");
  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1" || hostname.startsWith("192.168.");

  // If we are on Vercel, GitHub Pages, or any non-CloudRun/non-localhost environment,
  // default to NoSQL Local storage so everything works flawlessly with no setup or "Failed to fetch" errors.
  if (!isCloudRun && !isLocalhost) {
    return true;
  }

  // Fallback to checking if there is any API URL configured in environment
  const customUrl = localStorage.getItem("custom_api_url") || (import.meta as any).env?.VITE_API_URL;
  return !customUrl;
};

const seedLocalDb = () => {
  const defaultDb: DbData = {
    users: [
      {
        id: "usr_admin",
        name: "გიორგი ადმინისტრატორი",
        email: "giorgi.admin@laundry.ge",
        role: "admin",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=giorgi",
        password: "admin",
      },
      {
        id: "usr_manager",
        name: "ნინო მენეჯერი",
        email: "nino.manager@laundry.ge",
        role: "manager",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=nino",
        password: "123",
      },
      {
        id: "usr_dato",
        name: "დათო პერსონალი",
        email: "dato@laundry.ge",
        role: "staff",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=dato",
        password: "123",
      },
      {
        id: "usr_luka",
        name: "ლუკა პერსონალი",
        email: "luka@laundry.ge",
        role: "staff",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=luka",
        password: "123",
      },
      {
        id: "usr_ana",
        name: "ანა პერსონალი",
        email: "ana@laundry.ge",
        role: "staff",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=ana",
        password: "123",
      }
    ],
    services: [
      { id: "srv_car_suv", categoryId: "car", category: "car", name: "SUV რეცხვა", price: 35 },
      { id: "srv_car_sedan", categoryId: "car", category: "car", name: "სედანის რეცხვა", price: 25 },
      { id: "srv_dry_std", categoryId: "dry", category: "dry", name: "სტანდარტული ქიმწმენდა", price: 40 },
      { id: "srv_dry_prem", categoryId: "dry", category: "dry", name: "პრემიუმ ქიმწმენდა", price: 75 },
      { id: "srv_carpet_prof", categoryId: "carpet", category: "carpet", name: "პროფესიონალური ხალიჩის წმენდა", price: 50 },
    ],
    orders: [],
    logs: [
      {
        id: "log_init",
        userId: "usr_admin",
        userName: "გიორგი ადმინისტრატორი",
        action: "ლოკალური NoSQL ბაზა ინიციალიზებულია",
        timestamp: new Date().toISOString()
      }
    ],
    categories: [
      { id: "car", name: "მანქანის რეცხვა" },
      { id: "dry", name: "ქიმწმენდა" },
      { id: "carpet", name: "ხალიჩის რეცხვა" },
    ],
    vehicles: [
      { id: "Sedan", name: "სედანი" },
      { id: "SUV", name: "ჯიპი" },
      { id: "None", name: "არასპეციფიცირებული" },
    ]
  };

  // Pre-seed some completed and active orders so that graphs look spectacular on first load
  const names = ["გიორგი მ.", "მარიამ ბ.", "ლუკა ქ.", "ნინო ს.", "ლაშა კ.", "ანა ჯ.", "დავით ტ.", "სალომე ხ."];
  const phones = ["555112233", "599445566", "577998877", "551223344", "593887766", "555667788", "599112233", "577334455"];
  const serviceIds = ["srv_car_suv", "srv_car_sedan", "srv_dry_std", "srv_dry_prem", "srv_carpet_prof"];
  const staffIds = ["usr_dato", "usr_luka", "usr_ana"];
  const vehicleTypes = ["SUV", "Sedan", "None", "SUV", "None"];

  for (let i = 0; i < 18; i++) {
    const srvId = serviceIds[i % serviceIds.length];
    const srv = defaultDb.services.find(s => s.id === srvId)!;
    const isCompleted = i < 12;
    const isStarted = i === 12 || i === 13 || i === 14;
    const status = isCompleted ? "completed" : isStarted ? "started" : "pending";

    const d = new Date();
    // Spread completed dates over the last 6 days for rich analytics charts
    d.setDate(d.getDate() - (i % 6));
    d.setHours(9 + (i % 9), 10 + (i * 7) % 45, 0);

    const createdAt = new Date(d.getTime() - 4000000).toISOString();
    const startedAt = isCompleted || isStarted ? new Date(d.getTime() - 2000000).toISOString() : null;
    const completedAt = isCompleted ? d.toISOString() : null;

    defaultDb.orders.push({
      id: `ORD-${1000 + i + 1}`,
      customerName: names[i % names.length],
      customerPhone: phones[i % phones.length],
      serviceId: srvId,
      staffId: status !== "pending" ? staffIds[i % staffIds.length] : null,
      status,
      createdAt,
      startedAt,
      completedAt,
      notes: i % 4 === 0 ? "სასწრაფო რეცხვა" : "",
      vehicleType: vehicleTypes[i % vehicleTypes.length],
      price: srv.price
    });
  }

  localStorage.setItem("laundry_local_db", JSON.stringify(defaultDb));
};

const readLocalDb = (): DbData => {
  if (typeof window === "undefined") {
    return { users: [], services: [], orders: [], logs: [], categories: [], vehicles: [] };
  }
  let raw = localStorage.getItem("laundry_local_db");
  if (!raw) {
    seedLocalDb();
    raw = localStorage.getItem("laundry_local_db")!;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    seedLocalDb();
    return JSON.parse(localStorage.getItem("laundry_local_db")!);
  }
};

const writeLocalDb = (data: DbData) => {
  localStorage.setItem("laundry_local_db", JSON.stringify(data));
};

const localLogActivity = (userId: string, action: string) => {
  const db = readLocalDb();
  const user = db.users.find(u => u.id === userId);
  const newLog: ActivityLog = {
    id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 100),
    userId,
    userName: user ? user.name : "სისტემა",
    action,
    timestamp: new Date().toISOString()
  };
  db.logs.unshift(newLog);
  writeLocalDb(db);
};

const getLocalAnalyticsByDays = (orders: any[], days: number) => {
  const result: { label: string; orders: number; revenue: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateString = d.toISOString().split("T")[0];
    const label = `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")}`;
    const matched = orders.filter((o) => o.completedAt && o.completedAt.startsWith(dateString));
    const revenue = matched.reduce((sum, o) => sum + o.price, 0);
    result.push({ label, orders: matched.length, revenue });
  }
  return result;
};

const getLocalAnalyticsByWeeks = (orders: any[], weeks: number) => {
  const result: { label: string; orders: number; revenue: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date();
    start.setDate(start.getDate() - (i + 1) * 7);
    const end = new Date();
    end.setDate(end.getDate() - i * 7);
    const label = i === 0 ? "მიმდინარე კვირა" : `${i} კვ. წინ`;
    const matched = orders.filter((o) => {
      if (!o.completedAt) return false;
      const d = new Date(o.completedAt);
      return d >= start && d < end;
    });
    const revenue = matched.reduce((sum, o) => sum + o.price, 0);
    result.push({ label, orders: matched.length, revenue });
  }
  return result;
};

const getLocalAnalyticsByMonths = (orders: any[], monthsCount: number) => {
  const result: { label: string; orders: number; revenue: number }[] = [];
  const georgianMonths = ["იან", "ფებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    const label = `${georgianMonths[monthIndex]} ${year}`;
    const matched = orders.filter((o) => {
      if (!o.completedAt) return false;
      const completedDate = new Date(o.completedAt);
      return completedDate.getFullYear() === year && completedDate.getMonth() === monthIndex;
    });
    const revenue = matched.reduce((sum, o) => sum + o.price, 0);
    result.push({ label, orders: matched.length, revenue });
  }
  return result;
};

const getBaseUrl = () => {
  if (typeof window === "undefined") return "";
  const envApiUrl = (import.meta as any).env?.VITE_API_URL;
  if (envApiUrl) {
    return envApiUrl.replace(/\/$/, "");
  }
  return "";
};

const getHeaders = () => {
  const token = localStorage.getItem("laundry_token") || "";
  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : "",
  };
};

async function apiCall(url: string, method = "GET", data?: any) {
  const baseUrl = getBaseUrl();
  const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;
  const response = await fetch(fullUrl, {
    method,
    headers: getHeaders(),
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || "მოხდა შეცდომა კავშირისას");
  }
  return response.json();
}

export const trpc = {
  auth: {
    me: {
      query: async (): Promise<any> => {
        if (isLocalMode()) {
          const token = localStorage.getItem("laundry_token") || "";
          const db = readLocalDb();
          const user = db.users.find(u => u.id === token);
          if (!user) {
            throw new Error("სესია არასწორია");
          }
          return user;
        }
        return apiCall("/api/auth/me");
      }
    },
    login: {
      mutate: async (data: { userId?: string; email?: string; password?: string }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          let user;
          if (data.userId) {
            user = db.users.find(u => u.id === data.userId);
          } else if (data.email) {
            user = db.users.find(u => u.email === data.email && u.password === data.password);
          }
          if (!user) {
            throw new Error("მომხმარებლის სახელი ან პაროლი არასწორია");
          }
          localStorage.setItem("laundry_token", user.id);
          localLogActivity(user.id, "სისტემაში შესვლა");
          return user;
        }
        return apiCall("/api/auth/login", "POST", data);
      }
    },
    logout: {
      mutate: async (): Promise<any> => {
        if (isLocalMode()) {
          const token = localStorage.getItem("laundry_token") || "";
          if (token) {
            localLogActivity(token, "სისტემიდან გამოსვლა");
          }
          localStorage.removeItem("laundry_token");
          return { success: true };
        }
        return apiCall("/api/auth/logout", "POST");
      }
    }
  },
  users: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          return db.users;
        }
        return apiCall("/api/users/list");
      }
    },
    create: {
      mutate: async (data: { name: string; email: string; role: "admin" | "manager" | "staff"; password?: string }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const existing = db.users.find((u) => u.email === data.email);
          if (existing) {
            throw new Error("ელ-ფოსტა უკვე დაკავებულია");
          }
          const id = "usr_" + data.name.toLowerCase().replace(/\s+/g, "_") + "_" + Math.floor(Math.random() * 1000);
          const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(data.name)}`;
          const newUser: User = {
            id,
            name: data.name,
            email: data.email,
            role: data.role,
            avatar,
            password: data.password || "123",
          };
          db.users.push(newUser);
          writeLocalDb(db);
          localLogActivity(callerId, `ახალი მომხმარებელი დაემატა: ${data.name} (${data.role === "admin" ? "ადმინი" : data.role === "manager" ? "მენეჯერი" : "ოპერატორი"})`);
          return newUser;
        }
        return apiCall("/api/users/create", "POST", data);
      }
    },
    delete: {
      mutate: async (id: string): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          if (id === callerId) {
            throw new Error("საკუთარი თავის წაშლა შეუძლებელია");
          }
          const targetUser = db.users.find((u) => u.id === id);
          if (!targetUser) {
            throw new Error("მომხმარებელი ვერ მოიძებნა");
          }
          db.users = db.users.filter((u) => u.id !== id);
          writeLocalDb(db);
          localLogActivity(callerId, `მომხმარებელი წაიშალა: ${targetUser.name}`);
          return { success: true };
        }
        return apiCall(`/api/users/${id}`, "DELETE");
      }
    }
  },
  services: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          return db.services;
        }
        return apiCall("/api/services/list");
      }
    },
    create: {
      mutate: async (data: { name: string; categoryId: string; price: number }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const id = "srv_" + Date.now() + "_" + Math.floor(Math.random() * 100);
          const newService: Service = {
            id,
            categoryId: data.categoryId,
            category: data.categoryId,
            name: data.name,
            price: Number(data.price),
          };
          db.services.push(newService);
          writeLocalDb(db);
          localLogActivity(callerId, `ახალი სერვისი დაემატა: ${data.name} (${data.price} ₾)`);
          return newService;
        }
        return apiCall("/api/services/create", "POST", data);
      }
    },
    delete: {
      mutate: async (id: string): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const srv = db.services.find((s) => s.id === id);
          if (!srv) {
            throw new Error("სერვისი ვერ მოიძებნა");
          }
          db.services = db.services.filter((s) => s.id !== id);
          writeLocalDb(db);
          localLogActivity(callerId, `სერვისი წაიშალა: ${srv.name}`);
          return { success: true };
        }
        return apiCall(`/api/services/${id}`, "DELETE");
      }
    }
  },
  categories: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          return db.categories || [];
        }
        return apiCall("/api/categories/list");
      }
    },
    create: {
      mutate: async (data: { id: string; name: string }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          if (!db.categories) db.categories = [];
          const existing = db.categories.find((c) => c.id === data.id);
          if (existing) {
            throw new Error("კატეგორია ამ ID-ით უკვე არსებობს");
          }
          db.categories.push({ id: data.id, name: data.name });
          writeLocalDb(db);
          localLogActivity(callerId, `კატეგორია დაემატა: ${data.name} (${data.id})`);
          return { id: data.id, name: data.name };
        }
        return apiCall("/api/categories/create", "POST", data);
      }
    },
    delete: {
      mutate: async (id: string): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          if (!db.categories) db.categories = [];
          const cat = db.categories.find((c) => c.id === id);
          if (!cat) {
            throw new Error("კატეგორია ვერ მოიძებნა");
          }
          const associated = db.services.find((s) => s.categoryId === id || s.category === id);
          if (associated) {
            throw new Error("კატეგორიის წაშლა შეუძლებელია, მასზე მიბმულია სერვისები");
          }
          db.categories = db.categories.filter((c) => c.id !== id);
          writeLocalDb(db);
          localLogActivity(callerId, `კატეგორია წაიშალა: ${cat.name}`);
          return { success: true };
        }
        return apiCall(`/api/categories/${id}`, "DELETE");
      }
    }
  },
  vehicles: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          return db.vehicles || [];
        }
        return apiCall("/api/vehicles/list");
      }
    },
    create: {
      mutate: async (data: { id: string; name: string }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          if (!db.vehicles) db.vehicles = [];
          const existing = db.vehicles.find((v) => v.id === data.id);
          if (existing) {
            throw new Error("ავტომობილის ტიპი ამ ID-ით უკვე არსებობს");
          }
          db.vehicles.push({ id: data.id, name: data.name });
          writeLocalDb(db);
          localLogActivity(callerId, `ავტომობილის ტიპი დაემატა: ${data.name} (${data.id})`);
          return { id: data.id, name: data.name };
        }
        return apiCall("/api/vehicles/create", "POST", data);
      }
    },
    delete: {
      mutate: async (id: string): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          if (!db.vehicles) db.vehicles = [];
          const veh = db.vehicles.find((v) => v.id === id);
          if (!veh) {
            throw new Error("ავტომობილის ტიპი ვერ მოიძებნა");
          }
          const associated = db.orders.find((o) => o.vehicleType === id);
          if (associated) {
            throw new Error("ავტომობილის ტიპის წაშლა შეუძლებელია, ის გამოყენებულია შეკვეთებში");
          }
          db.vehicles = db.vehicles.filter((v) => v.id !== id);
          writeLocalDb(db);
          localLogActivity(callerId, `ავტომობილის ტიპი წაიშალა: ${veh.name}`);
          return { success: true };
        }
        return apiCall(`/api/vehicles/${id}`, "DELETE");
      }
    }
  },
  orders: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const caller = db.users.find(u => u.id === callerId);
          const sortedOrders = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          if (caller && caller.role === "staff") {
            return sortedOrders.filter((o) => o.staffId === caller.id);
          }
          return sortedOrders;
        }
        return apiCall("/api/orders/list");
      }
    },
    create: {
      mutate: async (data: {
        customerName: string;
        customerPhone: string;
        serviceId: string;
        staffId?: string | null;
        notes?: string;
        vehicleType?: "SUV" | "Sedan" | "None";
      }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const service = db.services.find((s) => s.id === data.serviceId);
          if (!service) {
            throw new Error("სერვისი ვერ მოიძებნა");
          }
          const id = "ORD-" + (1000 + db.orders.length + 1);
          const newOrder: Order = {
            id,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            serviceId: data.serviceId,
            staffId: data.staffId || null,
            status: "pending",
            createdAt: new Date().toISOString(),
            startedAt: null,
            completedAt: null,
            notes: data.notes || "",
            vehicleType: data.vehicleType || "None",
            price: service.price,
          };
          db.orders.push(newOrder);
          writeLocalDb(db);
          localLogActivity(callerId, `ახალი შეკვეთა შეიქმნა: ${id} (${data.customerName}-თვის)`);
          return newOrder;
        }
        return apiCall("/api/orders/create", "POST", data);
      }
    },
    assign: {
      mutate: async (data: { orderId: string; staffId: string | null }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const orderIndex = db.orders.findIndex((o) => o.id === data.orderId);
          if (orderIndex === -1) {
            throw new Error("შეკვეთა ვერ მოიძებნა");
          }
          const staff = data.staffId ? db.users.find((u) => u.id === data.staffId && u.role === "staff") : null;
          db.orders[orderIndex].staffId = data.staffId || null;
          writeLocalDb(db);
          const staffName = staff ? staff.name : "მოეხსნა პერსონალი";
          localLogActivity(callerId, `შეკვეთა ${data.orderId} მიემაგრა პერსონალს: ${staffName}`);
          return db.orders[orderIndex];
        }
        return apiCall("/api/orders/assign", "POST", data);
      }
    },
    updateStatus: {
      mutate: async (data: { orderId: string; status: "pending" | "started" | "completed" }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const orderIndex = db.orders.findIndex((o) => o.id === data.orderId);
          if (orderIndex === -1) {
            throw new Error("შეკვეთა ვერ მოიძებნა");
          }
          const order = db.orders[orderIndex];
          let startedAt = order.startedAt;
          let completedAt = order.completedAt;
          if (data.status === "started") {
            startedAt = new Date().toISOString();
          } else if (data.status === "completed") {
            completedAt = new Date().toISOString();
          } else if (data.status === "pending") {
            startedAt = null;
            completedAt = null;
          }
          db.orders[orderIndex] = {
            ...order,
            status: data.status,
            startedAt,
            completedAt,
          };
          writeLocalDb(db);
          localLogActivity(callerId, `შეკვეთის ${data.orderId} სტატუსი შეიცვალა: ${data.status}`);
          return db.orders[orderIndex];
        }
        return apiCall("/api/orders/updateStatus", "POST", data);
      }
    },
    complete: {
      mutate: async (data: { orderId: string }): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const orderIndex = db.orders.findIndex((o) => o.id === data.orderId);
          if (orderIndex === -1) {
            throw new Error("შეკვეთა ვერ მოიძებნა");
          }
          const order = db.orders[orderIndex];
          db.orders[orderIndex] = {
            ...order,
            status: "completed",
            completedAt: new Date().toISOString(),
          };
          writeLocalDb(db);
          localLogActivity(callerId, `შეკვეთა ${data.orderId} დასრულდა`);
          return db.orders[orderIndex];
        }
        return apiCall("/api/orders/complete", "POST", data);
      }
    },
    delete: {
      mutate: async (id: string): Promise<any> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const callerId = localStorage.getItem("laundry_token") || "";
          const order = db.orders.find((o) => o.id === id);
          if (!order) {
            throw new Error("შეკვეთა ვერ მოიძებნა");
          }
          db.orders = db.orders.filter((o) => o.id !== id);
          writeLocalDb(db);
          localLogActivity(callerId, `შეკვეთა წაიშალა: ${id}`);
          return { success: true };
        }
        return apiCall(`/api/orders/${id}`, "DELETE");
      }
    }
  },
  analytics: {
    daily: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByDays(completed, 7);
        }
        return apiCall("/api/analytics/daily");
      }
    },
    weekly: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByWeeks(completed, 4);
        }
        return apiCall("/api/analytics/weekly");
      }
    },
    monthly: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByMonths(completed, 6);
        }
        return apiCall("/api/analytics/monthly");
      }
    },
    quarterly: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByMonths(completed, 3);
        }
        return apiCall("/api/analytics/quarterly");
      }
    },
    biannual: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByMonths(completed, 6);
        }
        return apiCall("/api/analytics/biannual");
      }
    },
    yearly: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          return getLocalAnalyticsByMonths(completed, 12);
        }
        return apiCall("/api/analytics/yearly");
      }
    },
    byCategory: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt);
          const categories = db.categories || [];
          const map: any = {};
          categories.forEach(c => map[c.id] = { label: c.name, value: 0, count: 0 });
          completed.forEach(o => {
            const srv = db.services.find(s => s.id === o.serviceId);
            if (srv) {
              const catId = srv.categoryId || srv.category;
              if (catId && map[catId]) {
                map[catId].value += o.price;
                map[catId].count += 1;
              }
            }
          });
          return Object.values(map);
        }
        return apiCall("/api/analytics/byCategory");
      }
    },
    byVehicleType: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt && o.vehicleType !== "None");
          const vehicles = db.vehicles || [];
          const map: any = {};
          vehicles.forEach(v => {
            if (v.id !== "None") map[v.id] = { label: v.name, value: 0, count: 0 };
          });
          completed.forEach(o => {
            if (map[o.vehicleType]) {
              map[o.vehicleType].value += o.price;
              map[o.vehicleType].count += 1;
            }
          });
          return Object.values(map);
        }
        return apiCall("/api/analytics/byVehicleType");
      }
    },
    byStaff: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          const completed = db.orders.filter(o => o.status === "completed" && o.completedAt && o.staffId);
          const staff = db.users.filter(u => u.role === "staff");
          return staff.map(u => {
            const matched = completed.filter(o => o.staffId === u.id);
            return { name: u.name, ordersCount: matched.length, revenue: matched.reduce((s, o) => s + o.price, 0) };
          });
        }
        return apiCall("/api/analytics/byStaff");
      }
    }
  },
  logs: {
    list: {
      query: async (): Promise<any[]> => {
        if (isLocalMode()) {
          const db = readLocalDb();
          return db.logs.slice(0, 100);
        }
        return apiCall("/api/logs");
      }
    }
  }
};

