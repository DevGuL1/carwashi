import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import { createServer as createViteServer } from "vite";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "laundry_db.json");

// Define TypeScript interfaces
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
  category?: string; // for compatibility with laundry_db.json
  categoryId: string; // მანქანა, ქიმწმენდა, ხალიჩა და სხვა
  name: string;
  price: number;
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  staffId: string | null;
  status: "pending" | "started" | "completed"; // მიღებული, დაწყებული, დასრულებული
  createdAt: string; // ISO string UTC
  startedAt: string | null;
  completedAt: string | null;
  notes: string;
  vehicleType: string; // SUV, Sedan, Large, Small და ა.შ.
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
  categories?: { id: string; name: string }[];
  vehicles?: { id: string; name: string }[];
}

// Database helper functions (sync reading/writing is extremely fast and safe for single-file JSON)
function readDb(): DbData {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw) as DbData;
      
      // Ensure all arrays exist
      if (!parsed.users) parsed.users = [];
      if (!parsed.services) parsed.services = [];
      if (!parsed.orders) parsed.orders = [];
      if (!parsed.logs) parsed.logs = [];
      
      // Normalize services (ensure categoryId maps to category and vice-versa)
      parsed.services = parsed.services.map((s: any) => ({
        ...s,
        categoryId: s.categoryId || s.category || "car",
        category: s.category || s.categoryId || "car",
      }));
      
      // Seed default categories if not present
      if (!parsed.categories) {
        parsed.categories = [
          { id: "car", name: "მანქანის რეცხვა" },
          { id: "dry", name: "ქიმწმენდა" },
          { id: "carpet", name: "ხალიჩის რეცხვა" },
        ];
      }
      
      // Seed default vehicles if not present
      if (!parsed.vehicles) {
        parsed.vehicles = [
          { id: "Sedan", name: "სედანი" },
          { id: "SUV", name: "ჯიპი" },
          { id: "None", name: "არასპეციფიცირებული" },
        ];
      }
      
      // Ensure default users exist in db
      const defaultUsers: User[] = [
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
      ];
      
      for (const du of defaultUsers) {
        if (!parsed.users.some((u: any) => u.id === du.id)) {
          parsed.users.push(du);
        }
      }
      
      return parsed;
    }
  } catch (error) {
    console.error("Error reading JSON database:", error);
  }
  
  // Return fallback default state if file doesn't exist or is corrupted
  return {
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
    logs: [],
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
}

function writeDb(data: DbData) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing JSON database:", error);
  }
}

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Log activity helper
  async function logActivity(userId: string, action: string) {
    const data = readDb();
    const user = data.users.find((u) => u.id === userId);
    const newLog: ActivityLog = {
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 100),
      userId,
      userName: user ? user.name : "სისტემა",
      action,
      timestamp: new Date().toISOString(),
    };
    data.logs.unshift(newLog); // Unshift so that newest are first
    writeDb(data);
  }

  // --- API Authentication Endpoint ---
  app.get("/api/auth/me", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Unauthorized. No token provided." });
    }
    const userId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const user = data.users.find((u) => u.id === userId);
      if (!user) {
        return res.status(401).json({ error: "Invalid user session." });
      }
      res.json(user);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { userId, email, password } = req.body;
    try {
      const data = readDb();
      let user;
      if (userId) {
        user = data.users.find((u) => u.id === userId);
      } else if (email) {
        user = data.users.find((u) => u.email === email && u.password === password);
      }

      if (!user) {
        return res.status(401).json({ error: "მომხმარებლის სახელი ან პაროლი არასწორია" });
      }

      await logActivity(user.id, "სისტემაში შესვლა");
      res.json(user);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const userId = authHeader.replace("Bearer ", "");
      await logActivity(userId, "სისტემიდან გამოსვლა");
    }
    res.json({ success: true });
  });

  // --- Users Endpoints ---
  app.get("/api/users/list", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const userId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === userId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია (მხოლოდ ადმინს/მენეჯერს)" });
      }
      res.json(data.users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/users/create", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { name, email, role, password } = req.body;
      if (!name || !email || !role) {
        return res.status(400).json({ error: "გთხოვთ შეავსოთ ყველა ველი" });
      }

      const existing = data.users.find((u) => u.email === email);
      if (existing) {
        return res.status(400).json({ error: "ელ-ფოსტა უკვე დაკავებულია" });
      }

      const id = "usr_" + name.toLowerCase().replace(/\s+/g, "_") + "_" + Math.floor(Math.random() * 1000);
      const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;
      const userPassword = password || "123";

      const newUser: User = {
        id,
        name,
        email,
        role,
        avatar,
        password: userPassword,
      };

      data.users.push(newUser);
      writeDb(data);

      await logActivity(callerId, `ახალი მომხმარებელი დაემატა: ${name} (${role === "admin" ? "ადმინი" : role === "manager" ? "მენეჯერი" : "ოპერატორი"})`);
      res.json(newUser);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const targetId = req.params.id;
      if (targetId === callerId) {
        return res.status(400).json({ error: "საკუთარი თავის წაშლა შეუძლებელია" });
      }

      const targetUser = data.users.find((u) => u.id === targetId);
      if (!targetUser) {
        return res.status(404).json({ error: "მომხმარებელი ვერ მოიძებნა" });
      }

      // Prevent managers from deleting admins
      if (caller.role === "manager" && targetUser.role === "admin") {
        return res.status(403).json({ error: "მენეჯერს არ აქვს ადმინისტრატორის წაშლის უფლება" });
      }

      data.users = data.users.filter((u) => u.id !== targetId);
      writeDb(data);

      await logActivity(callerId, `მომხმარებელი წაიშალა: ${targetUser.name}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Categories Endpoints ---
  app.get("/api/categories/list", async (req, res) => {
    try {
      const data = readDb();
      res.json(data.categories || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/categories/create", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { id, name } = req.body;
      if (!id || !name) {
        return res.status(400).json({ error: "გთხოვთ მიუთითოთ კატეგორიის ID და სახელი" });
      }

      if (!data.categories) data.categories = [];
      const existing = data.categories.find((c) => c.id === id);
      if (existing) {
        return res.status(400).json({ error: "კატეგორია ამ ID-ით უკვე არსებობს" });
      }

      data.categories.push({ id, name });
      writeDb(data);

      await logActivity(callerId, `კატეგორია დაემატა: ${name} (${id})`);
      res.json({ id, name });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const catId = req.params.id;
      if (!data.categories) data.categories = [];
      const cat = data.categories.find((c) => c.id === catId);
      if (!cat) {
        return res.status(404).json({ error: "კატეგორია ვერ მოიძებნა" });
      }

      // Check association
      const associated = data.services.find((s) => s.categoryId === catId || s.category === catId);
      if (associated) {
        return res.status(400).json({ error: "კატეგორიის წაშლა შეუძლებელია, მასზე მიბმულია სერვისები" });
      }

      data.categories = data.categories.filter((c) => c.id !== catId);
      writeDb(data);

      await logActivity(callerId, `კატეგორია წაიშალა: ${cat.name}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Vehicles (Cars) Endpoints ---
  app.get("/api/vehicles/list", async (req, res) => {
    try {
      const data = readDb();
      res.json(data.vehicles || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/vehicles/create", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { id, name } = req.body;
      if (!id || !name) {
        return res.status(400).json({ error: "გთხოვთ მიუთითოთ ავტომობილის ID და სახელი" });
      }

      if (!data.vehicles) data.vehicles = [];
      const existing = data.vehicles.find((v) => v.id === id);
      if (existing) {
        return res.status(400).json({ error: "ავტომობილის ტიპი ამ ID-ით უკვე არსებობს" });
      }

      data.vehicles.push({ id, name });
      writeDb(data);

      await logActivity(callerId, `ავტომობილის ტიპი დაემატა: ${name} (${id})`);
      res.json({ id, name });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/vehicles/:id", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const vehId = req.params.id;
      if (!data.vehicles) data.vehicles = [];
      const veh = data.vehicles.find((v) => v.id === vehId);
      if (!veh) {
        return res.status(404).json({ error: "ავტომობილის ტიპი ვერ მოიძებნა" });
      }

      // Check association
      const associated = data.orders.find((o) => o.vehicleType === vehId);
      if (associated) {
        return res.status(400).json({ error: "ავტომობილის ტიპის წაშლა შეუძლებელია, ის გამოყენებულია შეკვეთებში" });
      }

      data.vehicles = data.vehicles.filter((v) => v.id !== vehId);
      writeDb(data);

      await logActivity(callerId, `ავტომობილის ტიპი წაიშალა: ${veh.name}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Services Endpoints ---
  app.get("/api/services/list", async (req, res) => {
    try {
      const data = readDb();
      res.json(data.services);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/services/create", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { name, categoryId, price } = req.body;
      if (!name || !categoryId || price === undefined) {
        return res.status(400).json({ error: "გთხოვთ შეავსოთ ყველა ველი" });
      }

      const id = "srv_" + Date.now() + "_" + Math.floor(Math.random() * 100);
      const newService: Service = {
        id,
        categoryId,
        category: categoryId,
        name,
        price: Number(price),
      };
      
      data.services.push(newService);
      writeDb(data);

      await logActivity(callerId, `ახალი სერვისი დაემატა: ${name} (${price} ₾)`);
      res.json(newService);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const srvId = req.params.id;
      const srv = data.services.find((s) => s.id === srvId);
      if (!srv) {
        return res.status(404).json({ error: "სერვისი ვერ მოიძებნა" });
      }

      data.services = data.services.filter((s) => s.id !== srvId);
      writeDb(data);

      await logActivity(callerId, `სერვისი წაიშალა: ${srv.name}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Orders Endpoints ---
  app.get("/api/orders/list", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const userId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === userId);
      if (!caller) return res.status(401).json({ error: "Invalid user session." });

      // Sort newest first
      const sortedOrders = [...data.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      if (caller.role === "staff") {
        // Staff only sees their own assigned orders
        const filtered = sortedOrders.filter((o) => o.staffId === caller.id);
        return res.json(filtered);
      }

      // Admins and Managers see all orders
      res.json(sortedOrders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/create", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { customerName, customerPhone, serviceId, staffId, notes, vehicleType, price } = req.body;
      if (!customerName || !customerPhone || !serviceId) {
        return res.status(400).json({ error: "სახელი, ტელეფონი და სერვისი სავალდებულოა" });
      }

      const service = data.services.find((s) => s.id === serviceId);
      if (!service) {
        return res.status(404).json({ error: "სერვისი ვერ მოიძებნა" });
      }

      const id = "ORD-" + (1000 + data.orders.length + 1);
      const orderPrice = price !== undefined && price !== "" ? Number(price) : service.price;

      const newOrder: Order = {
        id,
        customerName,
        customerPhone,
        serviceId,
        staffId: staffId || null,
        status: "pending",
        createdAt: new Date().toISOString(),
        startedAt: null,
        completedAt: null,
        notes: notes || "",
        vehicleType: vehicleType || "None",
        price: orderPrice,
      };

      data.orders.push(newOrder);
      writeDb(data);

      await logActivity(callerId, `ახალი შეკვეთა შეიქმნა: ${id} (${customerName}-თვის)`);
      res.json(newOrder);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/assign", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const { orderId, staffId } = req.body;
      const orderIndex = data.orders.findIndex((o) => o.id === orderId);
      if (orderIndex === -1) {
        return res.status(404).json({ error: "შეკვეთა ვერ მოიძებნა" });
      }

      const staff = staffId ? data.users.find((u) => u.id === staffId && u.role === "staff") : null;
      data.orders[orderIndex].staffId = staffId || null;
      writeDb(data);

      const staffName = staff ? staff.name : "მოეხსნა პერსონალი";
      await logActivity(callerId, `შეკვეთა ${orderId} მიემაგრა პერსონალს: ${staffName}`);

      res.json(data.orders[orderIndex]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/updateStatus", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller) return res.status(401).json({ error: "Invalid session" });

      const { orderId, status } = req.body;
      const orderIndex = data.orders.findIndex((o) => o.id === orderId);
      if (orderIndex === -1) {
        return res.status(404).json({ error: "შეკვეთა ვერ მოიძებნა" });
      }

      const order = data.orders[orderIndex];

      // RBAC: Staff can only edit if assigned to them
      if (caller.role === "staff" && order.staffId !== caller.id) {
        return res.status(403).json({ error: "თქვენ შეგიძლიათ განაახლოთ მხოლოდ თქვენი შეკვეთების სტატუსი" });
      }

      let startedAt = order.startedAt;
      let completedAt = order.completedAt;

      if (status === "started") {
        startedAt = new Date().toISOString();
      } else if (status === "completed") {
        completedAt = new Date().toISOString();
      } else if (status === "pending") {
        startedAt = null;
        completedAt = null;
      }

      data.orders[orderIndex] = {
        ...order,
        status,
        startedAt,
        completedAt,
      };
      writeDb(data);

      await logActivity(callerId, `შეკვეთის ${orderId} სტატუსი შეიცვალა: ${status}`);
      res.json(data.orders[orderIndex]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/complete", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller) return res.status(401).json({ error: "Invalid session" });

      const { orderId } = req.body;
      const orderIndex = data.orders.findIndex((o) => o.id === orderId);
      if (orderIndex === -1) {
        return res.status(404).json({ error: "შეკვეთა ვერ მოიძებნა" });
      }

      const order = data.orders[orderIndex];

      if (caller.role === "staff" && order.staffId !== caller.id) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const completedAt = new Date().toISOString();
      data.orders[orderIndex] = {
        ...order,
        status: "completed",
        completedAt,
      };
      writeDb(data);

      await logActivity(callerId, `შეკვეთა ${orderId} დასრულებულია`);
      res.json(data.orders[orderIndex]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || (caller.role !== "admin" && caller.role !== "manager")) {
        return res.status(403).json({ error: "წვდომა უარყოფილია" });
      }

      const orderId = req.params.id;
      const order = data.orders.find((o) => o.id === orderId);
      if (!order) {
        return res.status(404).json({ error: "შეკვეთა ვერ მოიძებნა" });
      }

      data.orders = data.orders.filter((o) => o.id !== orderId);
      writeDb(data);

      await logActivity(callerId, `შეკვეთა წაიშალა: ${orderId}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Logs Endpoints ---
  app.get("/api/logs", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
    const callerId = authHeader.replace("Bearer ", "");
    try {
      const data = readDb();
      const caller = data.users.find((u) => u.id === callerId);
      if (!caller || caller.role !== "admin") {
        return res.status(403).json({ error: "მხოლოდ ადმინს აქვს ჟურნალის ნახვის უფლება" });
      }
      
      // Sort newest first
      const sortedLogs = [...data.logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      res.json(sortedLogs.slice(0, 100));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Analytics Helper Functions ---
  function getAnalyticsByDays(orders: any[], days: number) {
    const result: { label: string; orders: number; revenue: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split("T")[0]; // YYYY-MM-DD
      const label = `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")}`;

      const matched = orders.filter((o) => o.completedAt && o.completedAt.startsWith(dateString));
      const revenue = matched.reduce((sum, o) => sum + o.price, 0);
      result.push({
        label,
        orders: matched.length,
        revenue,
      });
    }
    return result;
  }

  function getAnalyticsByWeeks(orders: any[], weeks: number) {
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

      result.push({
        label,
        orders: matched.length,
        revenue,
      });
    }
    return result;
  }

  function getAnalyticsByMonths(orders: any[], monthsCount: number) {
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
      result.push({
        label,
        orders: matched.length,
        revenue,
      });
    }
    return result;
  }

  // --- Analytics Endpoints ---
  app.get("/api/analytics/daily", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByDays(completedOrders, 7));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/weekly", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByWeeks(completedOrders, 4));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/monthly", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByMonths(completedOrders, 6));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/quarterly", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByMonths(completedOrders, 3));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/biannual", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByMonths(completedOrders, 6));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/yearly", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      res.json(getAnalyticsByMonths(completedOrders, 12));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/byCategory", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt);
      const services = data.services;
      const categories = data.categories || [];

      const categoriesMap: Record<string, { label: string; value: number; count: number }> = {};
      categories.forEach((c) => {
        categoriesMap[c.id] = { label: c.name, value: 0, count: 0 };
      });

      completedOrders.forEach((o: any) => {
        const service = services.find((s: any) => s.id === o.serviceId);
        if (service) {
          const catId = service.categoryId || service.category;
          if (catId && categoriesMap[catId]) {
            categoriesMap[catId].value += o.price;
            categoriesMap[catId].count += 1;
          }
        }
      });

      res.json(Object.values(categoriesMap));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/byVehicleType", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt && o.vehicleType !== "None");
      const vehicles = data.vehicles || [];

      const vehicleMap: Record<string, { label: string; value: number; count: number }> = {};
      vehicles.forEach((v) => {
        if (v.id !== "None") {
          vehicleMap[v.id] = { label: v.name, value: 0, count: 0 };
        }
      });

      completedOrders.forEach((o: any) => {
        if (vehicleMap[o.vehicleType]) {
          vehicleMap[o.vehicleType].value += o.price;
          vehicleMap[o.vehicleType].count += 1;
        }
      });

      res.json(Object.values(vehicleMap));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/analytics/byStaff", async (req, res) => {
    try {
      const data = readDb();
      const completedOrders = data.orders.filter((o) => o.status === "completed" && o.completedAt && o.staffId);
      const staffUsers = data.users.filter((u) => u.role === "staff");

      const staffStats = staffUsers.map((u: any) => {
        const matched = completedOrders.filter((o: any) => o.staffId === u.id);
        const revenue = matched.reduce((sum: number, o: any) => sum + o.price, 0);
        return {
          name: u.name,
          ordersCount: matched.length,
          revenue,
        };
      });

      res.json(staffStats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Vite Middleware or Static Assets ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
