import { create } from "zustand";
import type { FilterState, CaseType, QcAudit } from "@/data/types";
import { defaultAuditCaseIds } from "@/data/mock";

interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  content: string;
}

interface QcState {
  filter: FilterState;
  auditCaseIds: string[];
  audits: Record<string, QcAudit>;
  toasts: ToastMessage[];
  setClinicIds: (ids: string[]) => void;
  setDoctorIds: (ids: string[]) => void;
  setCaseTypes: (types: CaseType[]) => void;
  setDateRange: (r: [string, string] | null) => void;
  resetFilter: () => void;
  toggleAuditCase: (caseId: string) => void;
  addAuditCase: (caseId: string) => void;
  removeAuditCase: (caseId: string) => void;
  setAudit: (caseId: string, data: Partial<QcAudit>) => void;
  pushToast: (type: ToastMessage["type"], content: string) => void;
  removeToast: (id: string) => void;
}

const STORAGE_KEY = "qc-audit-state-v1";

const loadPersisted = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_e) {
    // ignore
  }
  return null;
};

const persisted = loadPersisted();

const initialFilter: FilterState = {
  clinicIds: [],
  doctorIds: [],
  caseTypes: [],
  dateRange: null,
};

export const useQcStore = create<QcState>((set, get) => {
  const persist = (state: Partial<QcState>) => {
    try {
      const snapshot = {
        auditCaseIds: state.auditCaseIds ?? get().auditCaseIds,
        audits: state.audits ?? get().audits,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (_e) {
      // ignore
    }
  };

  return {
    filter: initialFilter,
    auditCaseIds: persisted?.auditCaseIds ?? defaultAuditCaseIds,
    audits: persisted?.audits ?? {},
    toasts: [],

    setClinicIds: (ids) => set({ filter: { ...get().filter, clinicIds: ids, doctorIds: [] } }),
    setDoctorIds: (ids) => set({ filter: { ...get().filter, doctorIds: ids } }),
    setCaseTypes: (types) => set({ filter: { ...get().filter, caseTypes: types } }),
    setDateRange: (dateRange) => set({ filter: { ...get().filter, dateRange } }),
    resetFilter: () => set({ filter: initialFilter }),

    toggleAuditCase: (caseId) => {
      const current = get().auditCaseIds;
      const next = current.includes(caseId)
        ? current.filter((i) => i !== caseId)
        : [...current, caseId];
      const patch = { auditCaseIds: next };
      persist(patch);
      set(patch);
    },
    addAuditCase: (caseId) => {
      const current = get().auditCaseIds;
      if (current.includes(caseId)) return;
      const patch = { auditCaseIds: [...current, caseId] };
      persist(patch);
      set(patch);
    },
    removeAuditCase: (caseId) => {
      const patch = { auditCaseIds: get().auditCaseIds.filter((i) => i !== caseId) };
      persist(patch);
      set(patch);
    },
    setAudit: (caseId, data) => {
      const current = get().audits;
      const existing = current[caseId] ?? {
        id: `audit-${caseId}`,
        caseId,
        severity: 2 as const,
        opinion: "",
        addedToList: get().auditCaseIds.includes(caseId),
        createdAt: new Date().toISOString(),
      };
      const patch = { audits: { ...current, [caseId]: { ...existing, ...data } } };
      persist(patch);
      set(patch);
    },

    pushToast: (type, content) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      set({ toasts: [...get().toasts, { id, type, content }] });
      setTimeout(() => get().removeToast(id), 2800);
    },
    removeToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  };
});
