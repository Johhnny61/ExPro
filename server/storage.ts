import { 
  type User, 
  type InsertUser,
  type Onboarding,
  type InsertOnboarding,
  type Participant,
  type InsertParticipant,
  type Ticket,
  type InsertTicket,
  type Event,
  type InsertEvent
} from "@shared/schema";
import { db } from "./db";
import { users, onboardingData, participants, tickets, events } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStatus(id: string, status: string): Promise<void>;
  updateUserPassword(id: string, password: string): Promise<void>;
  getAllUsers(): Promise<User[]>;
  
  createOnboarding(data: InsertOnboarding): Promise<Onboarding>;
  getOnboardingByUserId(userId: string): Promise<Onboarding | undefined>;
  updateOnboarding(id: string, data: Partial<InsertOnboarding>): Promise<void>;
  
  createParticipant(data: InsertParticipant): Promise<Participant>;
  getParticipantsByOnboardingId(onboardingId: string): Promise<Participant[]>;
  
  createTicket(data: InsertTicket): Promise<Ticket>;
  getTicketByUserId(userId: string): Promise<Ticket | undefined>;
  getTicketByQrCode(qrCode: string): Promise<Ticket | undefined>;
  updateTicketScanned(id: string, scannedBy: string): Promise<void>;
  
  createEvent(data: InsertEvent): Promise<Event>;
  getActiveEvent(): Promise<Event | undefined>;
  getAllEvents(): Promise<Event[]>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserStatus(id: string, status: string): Promise<void> {
    await db.update(users).set({ status }).where(eq(users.id, id));
  }

  async updateUserPassword(id: string, password: string): Promise<void> {
    await db.update(users).set({ password }).where(eq(users.id, id));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async createOnboarding(data: InsertOnboarding): Promise<Onboarding> {
    const result = await db.insert(onboardingData).values(data).returning();
    return result[0];
  }

  async getOnboardingByUserId(userId: string): Promise<Onboarding | undefined> {
    const result = await db.select().from(onboardingData).where(eq(onboardingData.userId, userId)).limit(1);
    return result[0];
  }

  async updateOnboarding(id: string, data: Partial<InsertOnboarding>): Promise<void> {
    await db.update(onboardingData).set(data).where(eq(onboardingData.id, id));
  }

  async createParticipant(data: InsertParticipant): Promise<Participant> {
    const result = await db.insert(participants).values(data).returning();
    return result[0];
  }

  async getParticipantsByOnboardingId(onboardingId: string): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.onboardingId, onboardingId));
  }

  async createTicket(data: InsertTicket): Promise<Ticket> {
    const result = await db.insert(tickets).values(data).returning();
    return result[0];
  }

  async getTicketByUserId(userId: string): Promise<Ticket | undefined> {
    const result = await db.select().from(tickets).where(eq(tickets.userId, userId)).limit(1);
    return result[0];
  }

  async getTicketByQrCode(qrCode: string): Promise<Ticket | undefined> {
    const result = await db.select().from(tickets).where(eq(tickets.qrCode, qrCode)).limit(1);
    return result[0];
  }

  async updateTicketScanned(id: string, scannedBy: string): Promise<void> {
    await db.update(tickets).set({
      isScanned: true,
      scannedAt: new Date(),
      scannedBy
    }).where(eq(tickets.id, id));
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const result = await db.insert(events).values(data).returning();
    return result[0];
  }

  async getActiveEvent(): Promise<Event | undefined> {
    const result = await db.select().from(events)
      .where(eq(events.isActive, true))
      .orderBy(desc(events.startDate))
      .limit(1);
    return result[0];
  }

  async getAllEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(desc(events.startDate));
  }
}

export const storage = new DbStorage();
