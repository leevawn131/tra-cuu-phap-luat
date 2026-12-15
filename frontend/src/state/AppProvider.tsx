import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AppContext } from "./context";
import type { AppCtx, AppData } from "./context";
import { PLANS, TRIAL_DAYS } from "../config/plans";
import type { PlanId } from "../config/plans";
import { sampleContracts } from "../data/contracts";
import { addDays, daysUntil, todayISO } from "../lib/format";
import { api } from "../api";
import { DEMO, getRefreshToken } from "../api/client";
import type { ServerUserLike } from "./context";

const KEY = "vnelaw-demo-v1";

const initial = (): AppData => ({
  user: null,
  planId: "free",
  planExpires: null,
  trialUsed: false,
  usage: { date: todayISO(), count: 0 },
  contracts: DEMO ? sampleContracts : [],
  readAlerts: [],
  consultations: [],
  lawyerProfile: null,
  reminders: { days: [7, 1], email: false },
  legalContext: null,
  chat: [],
  team: [],
});

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = { ...initial(), ...(JSON.parse(raw) as Partial<AppData>) };
      if (!Array.isArray(d.reminders?.days)) d.reminders = { days: [7, 1], email: !!d.reminders?.email }; // dữ liệu cũ
      // Phiên cũ chỉ lưu trên máy (đăng nhập mô phỏng) mà không có phiên máy chủ: đăng xuất, bắt đăng nhập thật.
      if (!DEMO && d.user && !getRefreshToken()) return { ...d, user: null, planId: "free", planExpires: null, chat: [], contracts: [] };
      return d;
    }
  } catch {
    /* bỏ qua, dùng dữ liệu mặc định */
  }
  return initial();
}

function fromServer(s: AppData, u: ServerUserLike): AppData {
  return {
    ...s,
    user: { name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified, aiConsent: u.aiConsent },
    planId: u.plan, planExpires: u.planExpires, trialUsed: u.trialUsed,
    reminders: { days: u.settings?.reminderDays ?? s.reminders.days, email: u.settings?.emailNotify ?? s.reminders.email },
  };
}

export default function AppProvider({ children }: { children: ReactNode }) {
  const [d, setD] = useState<AppData>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch {
      /* bộ nhớ đầy hoặc bị chặn */
    }
  }, [d]);

  // Khôi phục phiên đăng nhập thật khi mở lại trang; đăng xuất khi phiên hết hạn hẳn
  useEffect(() => {
    const expired = () => setD((s) => ({ ...s, user: null }));
    window.addEventListener("vnelaw:session-expired", expired);
    if (!DEMO && getRefreshToken()) {
      api.me()
        .then(async (u) => {
          setD((s) => fromServer(s, u));
          const list = await api.listContracts();
          if (list) setD((s) => ({ ...s, contracts: list }));
        })
        .catch(() => undefined);
    }
    return () => window.removeEventListener("vnelaw:session-expired", expired);
  }, []);

  const patch = useCallback((p: Partial<AppData>) => setD((s) => ({ ...s, ...p })), []);

  const value = useMemo<AppCtx>(() => {
    const expired = d.planExpires !== null && daysUntil(d.planExpires) < 0;
    const plan: PlanId = expired ? "free" : d.planId;
    const limit = PLANS[plan].dailyQuestions;
    const used = d.usage.date === todayISO() ? d.usage.count : 0;
    return {
      ...d,
      plan,
      limit,
      questionsLeft: Math.max(0, limit - used),
      login: (user, server) => patch(server ? { user, planId: server.plan, planExpires: server.planExpires, trialUsed: server.trialUsed || d.trialUsed } : { user }),
      logout: () => {
        void api.logout();
        patch({ user: null, planId: "free", planExpires: null });
      },
      applyServerUser: (u) => setD((s) => fromServer(s, u)),
      subscribe: (planId, term) => {
        patch({ planId, planExpires: addDays(todayISO(), term === "year" ? 365 : 30) });
        api.pushSubscribe(planId, term);
      },
      startTrial: (extraDays = 0) => {
        if (d.trialUsed) return false;
        patch({ planId: "premium", planExpires: addDays(todayISO(), TRIAL_DAYS + extraDays), trialUsed: true });
        api.pushTrial(extraDays);
        return true;
      },
      consumeQuestion: () => {
        if (limit - used <= 0) return false;
        setD((s) => ({ ...s, usage: { date: todayISO(), count: (s.usage.date === todayISO() ? s.usage.count : 0) + 1 } }));
        return true;
      },
      syncUsage: (used) => setD((s) => ({ ...s, usage: { date: todayISO(), count: used } })),
      addContract: (c) => {
        setD((s) => ({ ...s, contracts: [c, ...s.contracts] }));
        api.pushContract(c);
      },
      updateContract: (id, p) => {
        setD((s) => ({ ...s, contracts: s.contracts.map((c) => (c.id === id ? { ...c, ...p } : c)) }));
        api.pushUpdateContract(id, p);
      },
      setContracts: (contracts) => patch({ contracts }),
      addMember: (m) => setD((s) => (s.team.some((x) => x.email === m.email) ? s : { ...s, team: [...s.team, m] })),
      removeMember: (email) => setD((s) => ({ ...s, team: s.team.filter((x) => x.email !== email) })),
      removeContract: (id) => {
        setD((s) => ({ ...s, contracts: s.contracts.filter((c) => c.id !== id) }));
        api.pushRemoveContract(id);
      },
      markAlertRead: (id) => setD((s) => (s.readAlerts.includes(id) ? s : { ...s, readAlerts: [...s.readAlerts, id] })),
      addConsultation: (c) => {
        setD((s) => ({ ...s, consultations: [c, ...s.consultations] }));
        api.pushConsultation(c);
      },
      addMessage: (id, m) => {
        if (m.from === "user") api.pushMessage(id, m);
        setD((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, messages: [...c.messages, m], status: m.from === "lawyer" ? "Đã trả lời" : c.status } : c)) }));
      },
      toggleSaved: (id) => setD((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, saved: !c.saved } : c)) })),
      setConsultStatus: (id, status) => setD((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, status } : c)) })),
      saveLawyerProfile: (lawyerProfile) => {
        patch({ lawyerProfile });
        api.pushLawyerProfile(lawyerProfile);
      },
      patchLawyerProfile: (p) => {
        if (p.promo && !d.lawyerProfile?.promo) api.pushPromo();
        setD((s) => (s.lawyerProfile ? { ...s, lawyerProfile: { ...s.lawyerProfile, ...p } } : s));
      },
      setReminders: (reminders) => {
        patch({ reminders });
        if (!DEMO && d.user) void api.saveSettings(reminders.days, reminders.email).catch(() => undefined);
      },
      setLegalContext: (legalContext) => patch({ legalContext }),
      setChat: (updater) => setD((s) => ({ ...s, chat: updater(s.chat) })),
      resetDemo: () => setD(initial()),
    };
  }, [d, patch]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
