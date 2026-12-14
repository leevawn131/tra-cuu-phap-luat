import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AppContext } from "./context";
import type { AppCtx, AppData } from "./context";
import { PLANS, TRIAL_DAYS } from "../config/plans";
import type { PlanId } from "../config/plans";
import { sampleContract } from "../data/contracts";
import { addDays, daysUntil, todayISO } from "../lib/format";
import { api } from "../api";
import { setToken } from "../api/client";

const KEY = "vnelaw-demo-v1";

const initial = (): AppData => ({
  user: null,
  planId: "free",
  planExpires: null,
  trialUsed: false,
  usage: { date: todayISO(), count: 0 },
  contracts: [sampleContract],
  readAlerts: [],
  consultations: [],
  lawyerProfile: null,
  reminders: { d7: true, d1: true, email: false },
  legalContext: null,
  chat: [],
});

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...(JSON.parse(raw) as Partial<AppData>) };
  } catch {
    /* bỏ qua, dùng dữ liệu mặc định */
  }
  return initial();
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
        setToken(null);
        patch({ user: null });
      },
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
        if (p.promo && !d.lawyerProfile?.promo) api.pushPromo(p.promo.id);
        setD((s) => (s.lawyerProfile ? { ...s, lawyerProfile: { ...s.lawyerProfile, ...p } } : s));
      },
      setReminders: (reminders) => patch({ reminders }),
      setLegalContext: (legalContext) => patch({ legalContext }),
      setChat: (updater) => setD((s) => ({ ...s, chat: updater(s.chat) })),
      resetDemo: () => setD(initial()),
    };
  }, [d, patch]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
