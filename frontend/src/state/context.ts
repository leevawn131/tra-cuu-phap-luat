import { createContext, useContext } from "react";
import type { PlanId } from "../config/plans";
import type { ChatMessage, Consultation, LawyerProfile, TeamMember, UserContract } from "../types";

export type Role = "user" | "lawyer";
export type AppUser = { name: string; email: string; role: Role; emailVerified?: boolean; aiConsent?: boolean };
export type Term = "month" | "year";
/** Nhắc trước bao nhiêu ngày (mặc định 7 và 1, người dùng cài đặt được). */
export type Reminders = { days: number[]; email: boolean };
export type LegalContext = { topic: string; summary: string };

/** Thông tin tài khoản do máy chủ trả về (dùng chung web và mobile). */
export type ServerUserLike = {
  name: string; email: string; role: Role; plan: PlanId; planExpires: string | null; trialUsed: boolean;
  emailVerified?: boolean; aiConsent?: boolean; settings?: { reminderDays?: number[]; emailNotify?: boolean };
};

export type ServerPlan = { plan: PlanId; planExpires: string | null; trialUsed: boolean };

export type AppData = {
  user: AppUser | null;
  planId: PlanId;
  planExpires: string | null;
  trialUsed: boolean;
  usage: { date: string; count: number };
  contracts: UserContract[];
  readAlerts: string[];
  consultations: Consultation[];
  lawyerProfile: LawyerProfile | null;
  reminders: Reminders;
  legalContext: LegalContext | null;
  chat: ChatMessage[];
  team: TeamMember[];
};

export type AppCtx = AppData & {
  plan: PlanId; // gói đang hiệu lực
  limit: number;
  questionsLeft: number;
  login: (u: AppUser, server?: ServerPlan) => void;
  /** Áp dụng thông tin tài khoản từ máy chủ (gói, xác thực email, đồng ý AI, cài đặt nhắc). */
  applyServerUser: (u: ServerUserLike) => void;
  logout: () => void;
  subscribe: (plan: PlanId, term: Term) => void;
  startTrial: (extraDays?: number) => boolean;
  consumeQuestion: () => boolean;
  syncUsage: (used: number) => void;
  addContract: (c: UserContract) => void;
  updateContract: (id: string, patch: Partial<UserContract>) => void;
  setContracts: (list: UserContract[]) => void;
  addMember: (m: TeamMember) => void;
  removeMember: (email: string) => void;
  removeContract: (id: string) => void;
  markAlertRead: (id: string) => void;
  addConsultation: (c: Consultation) => void;
  addMessage: (id: string, m: Consultation["messages"][number]) => void;
  toggleSaved: (id: string) => void;
  setConsultStatus: (id: string, s: Consultation["status"]) => void;
  saveLawyerProfile: (p: LawyerProfile) => void;
  patchLawyerProfile: (p: Partial<LawyerProfile>) => void;
  setReminders: (r: Reminders) => void;
  setLegalContext: (c: LegalContext | null) => void;
  setChat: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  resetDemo: () => void;
};

export const AppContext = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const v = useContext(AppContext);
  if (!v) throw new Error("useApp phải nằm trong AppProvider");
  return v;
}
