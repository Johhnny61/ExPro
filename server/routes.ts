import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { storage } from "./storage";
import { crypto } from "./auth";
import { insertUserSchema, insertOnboardingSchema, insertParticipantSchema } from "@shared/schema";
import { z } from "zod";

function isAuthenticated(req: Request, res: Response, next: Function) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Требуется авторизация" });
}

function isAdmin(req: Request, res: Response, next: Function) {
  if (req.isAuthenticated() && (req.user?.role === "admin" || req.user?.role === "super_admin")) {
    return next();
  }
  res.status(403).json({ message: "Доступ запрещён" });
}

function isSuperAdmin(req: Request, res: Response, next: Function) {
  if (req.isAuthenticated() && req.user?.role === "super_admin") {
    return next();
  }
  res.status(403).json({ message: "Доступ запрещён: требуется роль супер админа" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.post("/api/register", async (req, res, next) => {
    try {
      const registerSchema = z.object({
        email: z.string().email("Неверный формат email"),
        password: z.string().min(6, "Пароль должен содержать минимум 6 символов"),
        fullName: z.string().min(2, "Имя должно содержать минимум 2 символа"),
        phone: z.string().optional(),
        role: z.enum(["guest", "vip-guest", "exhibitor", "vip-exhibitor", "client", "vip-client", "speaker", "volunteer", "admin", "super_admin", "forum"], {
          errorMap: () => ({ message: "Неверная роль" })
        })
      });

      const result = registerSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных", 
          errors: result.error.errors.map(e => e.message) 
        });
      }
      const parsed = result.data;
      
      const existingUser = await storage.getUserByEmail(parsed.email);
      if (existingUser) {
        return res.status(400).json({ message: "Пользователь с таким email уже существует" });
      }

      const hashedPassword = await crypto.hash(parsed.password);
      
      const user = await storage.createUser({
        email: parsed.email,
        password: hashedPassword,
        fullName: parsed.fullName,
        phone: parsed.phone || null,
        role: parsed.role,
        status: "pending"
      });

      await storage.createOnboarding({
        userId: user.id,
        currentStep: 1
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ 
          message: "Регистрация успешна", 
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            status: user.status
          }
        });
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/login", (req, res, next) => {
    const loginSchema = z.object({
      email: z.string().email("Неверный формат email"),
      password: z.string().min(1, "Пароль обязателен")
    });

    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ 
        message: "Ошибка валидации данных",
        errors: result.error.errors.map(e => e.message)
      });
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Ошибка авторизации" });
      }
      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ 
          message: "Вход выполнен",
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            status: user.status
          }
        });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res) => {
    req.logout(() => {
      res.json({ message: "Выход выполнен" });
    });
  });

  app.get("/api/user", isAuthenticated, async (req, res) => {
    res.json({ 
      user: {
        id: req.user!.id,
        email: req.user!.email,
        fullName: req.user!.fullName,
        role: req.user!.role,
        status: req.user!.status
      }
    });
  });

  app.get("/api/onboarding", isAuthenticated, async (req, res) => {
    try {
      const onboarding = await storage.getOnboardingByUserId(req.user!.id);
      if (!onboarding) {
        return res.status(404).json({ message: "Данные онбординга не найдены" });
      }

      const participants = await storage.getParticipantsByOnboardingId(onboarding.id);

      res.json({ onboarding, participants });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/onboarding", isAuthenticated, async (req, res) => {
    try {
      const updateSchema = z.object({
        currentStep: z.number().int().min(1).max(3).optional(),
        entityType: z.string().optional(),
        companyName: z.string().optional(),
        inn: z.string().optional(),
        address: z.string().optional(),
        participantCount: z.number().int().min(1).optional(),
        paymentType: z.enum(['full', 'prepayment']).optional(),
        prepaymentAmount: z.number().int().min(1).nullable().optional(),
        paymentQrCode: z.string().optional(),
        paymentReceiptUrl: z.string().optional(),
        notes: z.string().optional(),
        completed: z.boolean().optional(),
        submitForApproval: z.boolean().optional()
      });

      const result = updateSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных",
          errors: result.error.errors.map(e => e.message)
        });
      }
      const parsed = result.data;

      const onboarding = await storage.getOnboardingByUserId(req.user!.id);
      if (!onboarding) {
        return res.status(404).json({ message: "Данные онбординга не найдены" });
      }

      const updateData: any = {};
      const fields = ['currentStep', 'entityType', 'companyName', 'inn', 'address', 'participantCount', 'paymentType', 'prepaymentAmount', 'paymentQrCode', 'paymentReceiptUrl', 'notes'];
      
      fields.forEach(field => {
        if ((parsed as any)[field] !== undefined) {
          updateData[field] = (parsed as any)[field];
        }
      });

      if (parsed.submitForApproval) {
        await storage.updateUserStatus(req.user!.id, "pending_approval");
      }

      if (parsed.currentStep === 3 && parsed.completed) {
        updateData.completedAt = new Date();
        
        const existingTicket = await storage.getTicketByUserId(req.user!.id);
        if (!existingTicket) {
          const qrCode = `${req.user!.id}-${Date.now()}`;
          await storage.createTicket({
            userId: req.user!.id,
            qrCode,
            isScanned: false
          });
        }
      }

      await storage.updateOnboarding(onboarding.id, updateData);

      const updatedOnboarding = await storage.getOnboardingByUserId(req.user!.id);
      res.json({ message: "Данные обновлены", onboarding: updatedOnboarding });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/participants", isAuthenticated, async (req, res) => {
    try {
      const participantSchema = z.object({
        fullName: z.string().min(2, "Имя должно содержать минимум 2 символа"),
        email: z.string().email("Неверный формат email"),
        phone: z.string().optional(),
        position: z.string().optional()
      });

      const result = participantSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных",
          errors: result.error.errors.map(e => e.message)
        });
      }
      const parsed = result.data;

      const onboarding = await storage.getOnboardingByUserId(req.user!.id);
      if (!onboarding) {
        return res.status(404).json({ message: "Данные онбординга не найдены" });
      }

      const participant = await storage.createParticipant({
        onboardingId: onboarding.id,
        fullName: parsed.fullName,
        email: parsed.email,
        phone: parsed.phone || null,
        position: parsed.position || null
      });

      res.json({ message: "Участник добавлен", participant });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithOnboarding = await Promise.all(
        users.map(async (user) => {
          const onboarding = await storage.getOnboardingByUserId(user.id);
          return {
            ...user,
            onboarding
          };
        })
      );
      res.json({ users: usersWithOnboarding });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/users/:id/status", isAdmin, async (req, res) => {
    try {
      const statusSchema = z.object({
        status: z.enum(["pending", "pending_approval", "approved", "rejected"], {
          errorMap: () => ({ message: "Неверный статус" })
        })
      });

      const result = statusSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных",
          errors: result.error.errors.map(e => e.message)
        });
      }
      const parsed = result.data;
      const { id } = req.params;

      await storage.updateUserStatus(id, parsed.status);

      res.json({ message: "Статус обновлён" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/ticket", isAuthenticated, async (req, res) => {
    try {
      const ticket = await storage.getTicketByUserId(req.user!.id);
      
      if (!ticket) {
        return res.status(404).json({ message: "Билет не найден" });
      }

      res.json({ ticket });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events/active", async (req, res) => {
    try {
      const event = await storage.getActiveEvent();
      res.json({ event });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/volunteer/ticket/:qrCode", isAuthenticated, async (req, res) => {
    try {
      if (req.user!.role !== "volunteer" && req.user!.role !== "admin" && req.user!.role !== "super_admin") {
        return res.status(403).json({ message: "Доступ запрещён" });
      }

      const { qrCode } = req.params;
      const ticket = await storage.getTicketByQrCode(qrCode);

      if (!ticket) {
        return res.status(404).json({ message: "Билет не найден" });
      }

      const user = await storage.getUser(ticket.userId);

      res.json({ 
        ticket, 
        user: user ? {
          fullName: user.fullName,
          email: user.email,
          role: user.role
        } : null
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/volunteer/scan/:ticketId", isAuthenticated, async (req, res) => {
    try {
      if (req.user!.role !== "volunteer" && req.user!.role !== "admin" && req.user!.role !== "super_admin") {
        return res.status(403).json({ message: "Доступ запрещён" });
      }

      const { ticketId } = req.params;
      await storage.updateTicketScanned(ticketId, req.user!.id);

      res.json({ message: "Билет отсканирован" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events", isAdmin, async (req, res) => {
    try {
      let events;
      if (req.user!.role === "super_admin") {
        events = await storage.getAllEvents();
      } else {
        events = await storage.getAdminEvents(req.user!.id);
      }
      res.json({ events });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const event = await storage.getEvent(id);
      
      if (!event) {
        return res.status(404).json({ message: "Мероприятие не найдено" });
      }

      if (req.user!.role !== "super_admin") {
        const adminEvents = await storage.getAdminEvents(req.user!.id);
        const hasAccess = adminEvents.some(e => e.id === id);
        if (!hasAccess) {
          return res.status(403).json({ message: "Доступ к этому мероприятию запрещён" });
        }
      }

      res.json({ event });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/events", isSuperAdmin, async (req, res) => {
    try {
      const eventSchema = z.object({
        name: z.string().min(3, "Название должно содержать минимум 3 символа"),
        description: z.string().optional(),
        startDate: z.string(),
        endDate: z.string(),
        location: z.string().min(3, "Место проведения должно содержать минимум 3 символа"),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional()
      });

      const result = eventSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных",
          errors: result.error.errors.map(e => e.message)
        });
      }
      const parsed = result.data;

      const event = await storage.createEvent({
        name: parsed.name,
        description: parsed.description || null,
        startDate: new Date(parsed.startDate),
        endDate: new Date(parsed.endDate),
        location: parsed.location,
        logoUrl: parsed.logoUrl || null,
        primaryColor: parsed.primaryColor || null,
        secondaryColor: parsed.secondaryColor || null,
        isActive: true
      });

      res.json({ message: "Мероприятие создано", event });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/events/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const event = await storage.getEvent(id);
      
      if (!event) {
        return res.status(404).json({ message: "Мероприятие не найдено" });
      }

      if (req.user!.role !== "super_admin") {
        const adminEvents = await storage.getAdminEvents(req.user!.id);
        const hasAccess = adminEvents.some(e => e.id === id);
        if (!hasAccess) {
          return res.status(403).json({ message: "Доступ к этому мероприятию запрещён" });
        }
      }

      const eventSchema = z.object({
        name: z.string().min(3).optional(),
        description: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        location: z.string().min(3).optional(),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        isActive: z.boolean().optional()
      });

      const result = eventSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Ошибка валидации данных",
          errors: result.error.errors.map(e => e.message)
        });
      }
      const parsed = result.data;

      const updateData: any = {};
      if (parsed.name) updateData.name = parsed.name;
      if (parsed.description !== undefined) updateData.description = parsed.description;
      if (parsed.startDate) updateData.startDate = new Date(parsed.startDate);
      if (parsed.endDate) updateData.endDate = new Date(parsed.endDate);
      if (parsed.location) updateData.location = parsed.location;
      if (parsed.logoUrl !== undefined) updateData.logoUrl = parsed.logoUrl;
      if (parsed.primaryColor !== undefined) updateData.primaryColor = parsed.primaryColor;
      if (parsed.secondaryColor !== undefined) updateData.secondaryColor = parsed.secondaryColor;
      if (parsed.isActive !== undefined) updateData.isActive = parsed.isActive;

      await storage.updateEvent(id, updateData);
      const updatedEvent = await storage.getEvent(id);

      res.json({ message: "Мероприятие обновлено", event: updatedEvent });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/events/:id", isSuperAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteEvent(id);
      res.json({ message: "Мероприятие удалено" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/events/:id/admins", isSuperAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { adminId } = req.body;

      if (!adminId) {
        return res.status(400).json({ message: "adminId обязателен" });
      }

      const admin = await storage.getUser(adminId);
      if (!admin || admin.role !== "admin") {
        return res.status(400).json({ message: "Пользователь не найден или не является админом" });
      }

      await storage.createAdminEvent({ adminId, eventId: id });
      res.json({ message: "Админ добавлен к мероприятию" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/events/:id/admins/:adminId", isSuperAdmin, async (req, res) => {
    try {
      const { id, adminId } = req.params;
      await storage.deleteAdminEvent(adminId, id);
      res.json({ message: "Админ удалён с мероприятия" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events/:id/users", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      if (req.user!.role !== "super_admin") {
        const adminEvents = await storage.getAdminEvents(req.user!.id);
        const hasAccess = adminEvents.some(e => e.id === id);
        if (!hasAccess) {
          return res.status(403).json({ message: "Доступ к этому мероприятию запрещён" });
        }
      }

      const users = await storage.getUsersByEventId(id);
      res.json({ users });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/users/:id/event", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { eventId } = req.body;

      if (eventId) {
        const event = await storage.getEvent(eventId);
        if (!event) {
          return res.status(404).json({ message: "Мероприятие не найдено" });
        }

        if (req.user!.role !== "super_admin") {
          const adminEvents = await storage.getAdminEvents(req.user!.id);
          const hasAccess = adminEvents.some(e => e.id === eventId);
          if (!hasAccess) {
            return res.status(403).json({ message: "Доступ к этому мероприятию запрещён" });
          }
        }
      }

      await storage.updateUserEvent(id, eventId || null);
      res.json({ message: "Пользователь привязан к мероприятию" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
