// Griot Server - Last updated: 2026-03-15
import express, { Request, Response, NextFunction } from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import fs from "fs";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Database with error handling
let db: Database.Database;
try {
  db = new Database("griot_v2.db");
  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT,
      lastName TEXT,
      phoneNumber TEXT,
      academicLevel TEXT,
      academicSeries TEXT,
      planId TEXT,
      planName TEXT,
      amountPaid TEXT,
      transactionId TEXT,
      reportData TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Try to add amountPaid column if it doesn't exist (migration for existing DBs)
  try {
    db.prepare("ALTER TABLE reports ADD COLUMN amountPaid TEXT").run();
  } catch (e) {
    // Column might already exist
  }
  console.log("Database initialized successfully");
} catch (dbError) {
  console.error("Database initialization failed:", dbError);
  db = new Database(":memory:");
  console.warn("Using in-memory database as fallback");
}

async function startServer() {
  try {
    const app = express();
    const PORT = 3000;

    // Trust proxy for express-rate-limit (running behind Cloud Run/App Engine)
    app.set('trust proxy', 1);

    // --- SECURITY MIDDLEWARES ---
    
    // 1. Helmet: Sets various security headers (XSS, CSP, HSTS, etc.)
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          "img-src": ["'self'", "data:", "https://picsum.photos", "https://images.unsplash.com", "https://*.run.app"],
          "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Needed for Vite/React
          "frame-ancestors": ["'self'", "https://ai.studio", "https://*.google.com"], // Allow AI Studio iframe
        },
      },
      crossOriginEmbedderPolicy: false,
      frameguard: false, // Disable X-Frame-Options to allow iframe rendering in AI Studio
    }));

    // 2. CORS: Restrict access to trusted origins
    app.use(cors({
      origin: process.env.NODE_ENV === 'production' ? false : true, // In dev, allow all. In prod, strict.
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }));

    // 3. Rate Limiting: Prevent brute force and DoS
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per window
      message: "Trop de requêtes effectuées depuis cette adresse IP. Veuillez réessayer plus tard.",
      standardHeaders: true,
      legacyHeaders: false,
    });
    app.use("/api/", limiter);

    // 4. JSON Body Size Limit: Prevent large payload attacks
    app.use(express.json({ limit: '10kb' }));

    // --- LOGGING ---
    app.use((req: Request, res: Response, next: NextFunction) => {
      const start = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
      });
      next();
    });

    // --- API ROUTES ---
    
    app.get("/api/health", (req, res) => {
      res.json({ 
        status: "ok", 
        timestamp: new Date().toISOString(),
        database: db.name === ':memory:' ? 'memory' : 'file'
      });
    });

    // Get all reports (Restored)
    app.get("/api/reports", (req, res) => {
      try {
        const reports = db.prepare("SELECT * FROM reports ORDER BY createdAt DESC").all();
        res.json(reports.map(r => ({
          ...r,
          reportData: JSON.parse(r.reportData as string)
        })));
      } catch (error) {
        console.error("Error fetching reports:", error);
        res.status(500).json({ error: "Erreur lors de la récupération des rapports" });
      }
    });

    // Seed route (Temporary for testing)
    app.get("/api/seed", (req, res) => {
      try {
        const check = db.prepare("SELECT COUNT(*) as count FROM reports").get() as { count: number };
        if (check.count >= 3) {
          return res.json({ message: "La base contient déjà des données", count: check.count });
        }

        const seedData = [
          { firstName: "Koffi", lastName: "Kouadio", phoneNumber: "0708091011", academicLevel: "Terminale", academicSeries: "D", planId: "premium", planName: "Pass Premium", amountPaid: "2 500 FCFA", transactionId: "WAVE_123456", reportData: { summary: "Profil scientifique" } },
          { firstName: "Awa", lastName: "Traoré", phoneNumber: "0102030405", academicLevel: "Première", academicSeries: "A1", planId: "standard", planName: "Pass Standard", amountPaid: "1 000 FCFA", transactionId: "WAVE_789012", reportData: { summary: "Profil littéraire" } },
          { firstName: "Moussa", lastName: "Diallo", phoneNumber: "0506070809", academicLevel: "Bachelier", academicSeries: "C", planId: "consultation", planName: "Pass Consultation", amountPaid: "10 000 FCFA", transactionId: "WAVE_345678", reportData: { summary: "Profil ingénieur" } }
        ];

        const stmt = db.prepare(`
          INSERT INTO reports (firstName, lastName, phoneNumber, academicLevel, academicSeries, planId, planName, amountPaid, transactionId, reportData)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        seedData.forEach(data => {
          stmt.run(data.firstName, data.lastName, data.phoneNumber, data.academicLevel, data.academicSeries, data.planId, data.planName, data.amountPaid, data.transactionId, JSON.stringify(data.reportData));
        });

        res.json({ message: "3 inscrits ajoutés avec succès", count: 3 });
      } catch (error) {
        console.error("Seed error:", error);
        res.status(500).json({ error: "Erreur lors de l'ajout des données" });
      }
    });

    // Delete a report
    app.delete("/api/reports/:id", (req, res) => {
      try {
        const { id } = req.params;
        db.prepare("DELETE FROM reports WHERE id = ?").run(id);
        res.json({ message: "Élève supprimé du registre" });
      } catch (error) {
        console.error("Delete error:", error);
        res.status(500).json({ error: "Erreur lors de la suppression" });
      }
    });

    // Save a new orientation report with strict validation
    app.post("/api/reports", (req, res) => {
      try {
        const { firstName, lastName, phoneNumber, academicLevel, academicSeries, planId, planName, amountPaid, transactionId, reportData } = req.body;
        
        // Strict Input Validation & Sanitization
        if (!firstName || typeof firstName !== 'string' || firstName.length > 50) return res.status(400).json({ error: "Prénom invalide" });
        if (!lastName || typeof lastName !== 'string' || lastName.length > 50) return res.status(400).json({ error: "Nom invalide" });
        if (phoneNumber && (typeof phoneNumber !== 'string' || phoneNumber.length > 20)) return res.status(400).json({ error: "Numéro de téléphone invalide" });
        if (!reportData || typeof reportData !== 'object') return res.status(400).json({ error: "Données du rapport invalides" });

        // Prepared statements automatically prevent SQL Injection
        const stmt = db.prepare(`
          INSERT INTO reports (firstName, lastName, phoneNumber, academicLevel, academicSeries, planId, planName, amountPaid, transactionId, reportData)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
          firstName.trim(), 
          lastName.trim(), 
          phoneNumber ? phoneNumber.trim() : (reportData.answers?.phoneNumber || null), 
          academicLevel, 
          academicSeries,
          planId || null,
          planName || null,
          amountPaid || null,
          transactionId || null,
          JSON.stringify(reportData)
        );
        
        res.status(201).json({ id: result.lastInsertRowid, message: "Rapport sauvegardé en toute sécurité" });
      } catch (error) {
        console.error("Security/DB Error:", error);
        res.status(500).json({ error: "Erreur interne du serveur" });
      }
    });

    // --- VITE / STATIC FILES ---

    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(__dirname, "dist");
      if (!fs.existsSync(distPath)) {
        console.error(`Production build directory not found at ${distPath}`);
      }
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        const indexPath = path.join(distPath, "index.html");
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          res.status(404).send("Application non trouvée.");
        }
      });
    }

    // Global error handler (prevents leaking stack traces)
    app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      console.error("Critical Error:", err.message);
      res.status(500).json({ error: "Une erreur critique est survenue." });
    });

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server sécurisé sur http://localhost:${PORT}`);
    });

    const shutdown = () => {
      server.close(() => {
        db.close();
        process.exit(0);
      });
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    console.error("Failed to start secure server:", error);
    process.exit(1);
  }
}

startServer();
