import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AppContext } from "../shared/state/context";
import type { AppCtx, AppData } from "../shared/state/context";
import { PLANS, TRIAL_DAYS } from "../shared/config/plans";
import type { PlanId } from "../shared/config/plans";
import { sampleContracts } from "../shared/data/contracts";
import { addDays, daysUntil, todayISO } from "../shared/lib/format";

const KEY = "vnelaw-demo-v1";

const initial = (): AppData => ({
  user: null, planId: "free", planExpires: null, trialUsed: false, usage: { date: todayISO(), count: 0 },
  contracts: sampleContracts, readAlerts: [], consultations: [], lawyerProfile: null,
  reminders: { days: [7, 1], email: false }, legalContext: null, chat: [], team: [],
});

/** Trạng thái ứng dụng, lưu bằng AsyncStorage. Chỉ hiển thị giao diện sau khi đã đọc xong bộ nhớ. */
export default function AppProvider({ children }: { children: ReactNode }) {
  const [d, setD] = useState<AppData | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const d = raw ? { ...initial(), ...(JSON.parse(raw) as Partial<AppData>) } : initial();
        if (!Array.isArray(d.reminders?.days)) d.reminders = { days: [7, 1], email: !!d.reminders?.email }; // dữ liệu cũ
        setD(d);
      })
      .catch(() => setD(initial()));
  }, []);
  useEffect(() => {
    if (d) AsyncStorage.setItem(KEY, JSON.stringify(d)).catch(() => undefined);
  }, [d]);

  const patch = useCallback((p: Partial<AppData>) => setD((s) => (s ? { ...s, ...p } : s)), []);

  const value = useMemo<AppCtx | null>(() => {
    if (!d) return null;
    const expired = d.planExpires !== null && daysUntil(d.planExpires) < 0;
    const plan: PlanId = expired ? "free" : d.planId;
    const limit = PLANS[plan].dailyQuestions;
    const used = d.usage.date === todayISO() ? d.usage.count : 0;
    const up = (fn: (s: AppData) => AppData) => setD((s) => (s ? fn(s) : s));
    return {
      ...d, plan, limit, questionsLeft: Math.max(0, limit - used),
      login: (user, server) => patch(server ? { user, planId: server.plan, planExpires: server.planExpires, trialUsed: server.trialUsed || d.trialUsed } : { user }),
      logout: () => patch({ user: null }),
      subscribe: (planId, term) => patch({ planId, planExpires: addDays(todayISO(), term === "year" ? 365 : 30) }),
      startTrial: (extra = 0) => {
        if (d.trialUsed) return false;
        patch({ planId: "premium", planExpires: addDays(todayISO(), TRIAL_DAYS + extra), trialUsed: true });
        return true;
      },
      consumeQuestion: () => {
        if (limit - used <= 0) return false;
        up((s) => ({ ...s, usage: { date: todayISO(), count: (s.usage.date === todayISO() ? s.usage.count : 0) + 1 } }));
        return true;
      },
      syncUsage: (u) => up((s) => ({ ...s, usage: { date: todayISO(), count: u } })),
      addContract: (c) => up((s) => ({ ...s, contracts: [c, ...s.contracts] })),
      updateContract: (id, p) => up((s) => ({ ...s, contracts: s.contracts.map((c) => (c.id === id ? { ...c, ...p } : c)) })),
      setContracts: (contracts) => patch({ contracts }),
      addMember: (m) => up((s) => (s.team.some((x) => x.email === m.email) ? s : { ...s, team: [...s.team, m] })),
      removeMember: (email) => up((s) => ({ ...s, team: s.team.filter((x) => x.email !== email) })),
      removeContract: (id) => up((s) => ({ ...s, contracts: s.contracts.filter((c) => c.id !== id) })),
      markAlertRead: (id) => up((s) => (s.readAlerts.includes(id) ? s : { ...s, readAlerts: [...s.readAlerts, id] })),
      addConsultation: (c) => up((s) => ({ ...s, consultations: [c, ...s.consultations] })),
      addMessage: (id, m) => up((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, messages: [...c.messages, m], status: m.from === "lawyer" ? "Đã trả lời" : c.status } : c)) })),
      toggleSaved: (id) => up((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, saved: !c.saved } : c)) })),
      setConsultStatus: (id, status) => up((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, status } : c)) })),
      saveLawyerProfile: (lawyerProfile) => patch({ lawyerProfile }),
      patchLawyerProfile: (p) => up((s) => (s.lawyerProfile ? { ...s, lawyerProfile: { ...s.lawyerProfile, ...p } } : s)),
      setReminders: (reminders) => patch({ reminders }),
      setLegalContext: (legalContext) => patch({ legalContext }),
      setChat: (updater) => up((s) => ({ ...s, chat: updater(s.chat) })),
      resetDemo: () => setD(initial()),
    };
  }, [d, patch]);

  if (!value) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
