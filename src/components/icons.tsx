import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export const IconDashboard = (p: P) => (
  <svg {...base} {...p}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
);
export const IconUsers = (p: P) => (
  <svg {...base} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" /><path d="M16 5.2a3 3 0 0 1 0 5.6" /><path d="M17.5 20a5 5 0 0 0-3-4.6" /></svg>
);
export const IconHall = (p: P) => (
  <svg {...base} {...p}><path d="M3 21V9l9-6 9 6v12" /><path d="M3 21h18" /><rect x="9" y="13" width="6" height="8" /><path d="M7 9h.01M17 9h.01" /></svg>
);
export const IconCalendarPlus = (p: P) => (
  <svg {...base} {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9h18M8 2.5v4M16 2.5v4M12 12v6M9 15h6" /></svg>
);
export const IconTag = (p: P) => (
  <svg {...base} {...p}><path d="M20.5 13.3 12 21.8 2.2 12V3h9l9.3 9.3a1 1 0 0 1 0 1z" /><circle cx="7" cy="7" r="1.4" /></svg>
);
export const IconInvoice = (p: P) => (
  <svg {...base} {...p}><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" /><path d="M14 2v5h5M8 12h8M8 16h6M8 8h3" /></svg>
);
export const IconCash = (p: P) => (
  <svg {...base} {...p}><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 12h.01M18 12h.01" /></svg>
);
export const IconCalendar = (p: P) => (
  <svg {...base} {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9h18M8 2.5v4M16 2.5v4" /></svg>
);
export const IconExpense = (p: P) => (
  <svg {...base} {...p}><path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 7l2.5-4h13L21 7" /><path d="M12 12v5M9.5 14.5 12 12l2.5 2.5" /></svg>
);
export const IconReport = (p: P) => (
  <svg {...base} {...p}><path d="M4 21V4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v17" /><path d="M4 21h18M8 17v-5M12 17V8M16 17v-8" /></svg>
);
export const IconSearch = (p: P) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
);
export const IconPlus = (p: P) => (
  <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconTrash = (p: P) => (
  <svg {...base} {...p}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" /></svg>
);
export const IconEdit = (p: P) => (
  <svg {...base} {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
);
export const IconPrint = (p: P) => (
  <svg {...base} {...p}><path d="M6 9V3h12v6" /><rect x="4" y="9" width="16" height="8" rx="2" /><path d="M6 17h12v4H6z" /></svg>
);
export const IconClose = (p: P) => (
  <svg {...base} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>
);
export const IconAlert = (p: P) => (
  <svg {...base} {...p}><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
);
export const IconCheck = (p: P) => (
  <svg {...base} {...p}><path d="M20 6 9 17l-5-5" /></svg>
);
export const IconTrend = (p: P) => (
  <svg {...base} {...p}><path d="M3 17l6-6 4 4 7-7" /><path d="M17 8h4v4" /></svg>
);
