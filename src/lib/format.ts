export const fmtINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const monthKey = (iso: string) => iso.slice(0, 7); // YYYY-MM
export const isToday = (iso: string) => iso.slice(0, 10) === todayISO();
export const isThisMonth = (iso: string) => monthKey(iso) === todayISO().slice(0, 7);