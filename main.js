/*
 * My Ramadhan – Obsidian Plugin
 * Track fasting, prayers, Quran, and extras throughout Ramadan.
 */
"use strict";

const obsidian = require("obsidian");

const VIEW_TYPE = "my-ramadhan-view";

const PRAYER_KEYS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const PRAYER_STATUSES = ["onTime", "late", "missed"];

// Default extra activities (user can customize in settings)
const DEFAULT_EXTRAS = [
  { key: "tarawih", icon: "moon" },
  { key: "tahajjud", icon: "sparkle" },
  { key: "dhikr", icon: "heart" },
];

// ─── Translations ───────────────────────────────────────
const T = {
  en: {
    appName: "My Ramadhan", daily: "Daily", calendar: "Calendar", recap: "Recap", settings: "Settings",
    fasting: "Fasting", prayers: "Prayers", quran: "Quran", extras: "Extras",
    fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha",
    onTime: "On Time", late: "Late", missed: "Missed",
    tarawih: "Tarawih", tahajjud: "Tahajjud", sadaqah: "Sadaqah (Charity)",
    dhikr: "Dhikr / Istighfar", reflection: "Daily Reflection",
    reflectionPlaceholder: "What are you grateful for today? What did you learn?",
    sadaqahPlaceholder: "What charity did you give today?",
    yes: "Yes", no: "No", fastingReason: "Reason (optional)",
    day: "Day", of: "of", juz: "Juz", quranProgress: "Quran Progress",
    weeklyRecap: "Weekly Recap", finalRecap: "End of Ramadan Report",
    week: "Week", prayerConsistency: "Prayer Consistency", fastingRate: "Fasting Rate",
    quranRead: "Quran Read", topStrengths: "Top Strengths", areasToImprove: "Areas to Improve",
    noteToFuture: "Note to Future Self",
    noteToFuturePlaceholder: "What would you tell yourself for next Ramadan?",
    saveNote: "Save Note", startDate: "Start Date", endDate: "End Date",
    language: "Language", saveDates: "Save Dates",
    daysUntil: "days until Ramadan", selectJuz: "Select completed Juz", done: "Done",
    extraActivities: "Extra Activities", bismillah: "Bismillah",
    prayersDone: "prayers on time", resetData: "Reset All Data",
    resetConfirm: "Are you sure? This will delete all your Ramadan data.",
    cancel: "Cancel", confirm: "Confirm", saved: "Saved!",
    completed: "completed", streak: "day streak",
    manageExtras: "Extra Activities", addExtra: "Add Activity", extraName: "Activity name",
    removeExtra: "Remove", defaultExtras: "Restore Defaults",
    exportData: "Export", exportNote: "Export as Note", exportJSON: "Export as JSON", exported: "Exported!",
    greetings: [
      "May Allah accept your deeds today",
      "Every good deed counts, no matter how small",
      "Be patient and steadfast in worship",
      "The best among you are those who learn the Quran and teach it",
      "Make dua, for Allah is the Most Generous",
      "Seek forgiveness, for He is the Most Merciful",
      "Feed the hungry, spread peace, and pray at night",
    ],
  },
  id: {
    appName: "Pelacak Ramadan", daily: "Harian", calendar: "Kalender", recap: "Rekap", settings: "Pengaturan",
    fasting: "Puasa", prayers: "Shalat", quran: "Al-Quran", extras: "Tambahan",
    fajr: "Subuh", dhuhr: "Dzuhur", asr: "Ashar", maghrib: "Maghrib", isha: "Isya",
    onTime: "Tepat Waktu", late: "Terlambat", missed: "Terlewat",
    tarawih: "Tarawih", tahajjud: "Tahajjud", sadaqah: "Sedekah",
    dhikr: "Dzikir / Istighfar", reflection: "Refleksi Harian",
    reflectionPlaceholder: "Apa yang kamu syukuri hari ini? Apa yang kamu pelajari?",
    sadaqahPlaceholder: "Sedekah apa yang kamu berikan hari ini?",
    yes: "Ya", no: "Tidak", fastingReason: "Alasan (opsional)",
    day: "Hari", of: "dari", juz: "Juz", quranProgress: "Progres Al-Quran",
    weeklyRecap: "Rekap Mingguan", finalRecap: "Laporan Akhir Ramadan",
    week: "Pekan", prayerConsistency: "Konsistensi Shalat", fastingRate: "Tingkat Puasa",
    quranRead: "Al-Quran Dibaca", topStrengths: "Kelebihan Utama", areasToImprove: "Area untuk Ditingkatkan",
    noteToFuture: "Catatan untuk Diri Sendiri",
    noteToFuturePlaceholder: "Apa yang akan kamu sampaikan untuk Ramadan berikutnya?",
    saveNote: "Simpan Catatan", startDate: "Tanggal Mulai", endDate: "Tanggal Selesai",
    language: "Bahasa", saveDates: "Simpan Tanggal",
    daysUntil: "hari menuju Ramadan", selectJuz: "Pilih Juz yang selesai", done: "Selesai",
    extraActivities: "Aktivitas Tambahan", bismillah: "Bismillah",
    prayersDone: "shalat tepat waktu", resetData: "Hapus Semua Data",
    resetConfirm: "Yakin? Semua data Ramadanmu akan dihapus.",
    cancel: "Batal", confirm: "Konfirmasi", saved: "Tersimpan!",
    completed: "selesai", streak: "hari berturut",
    manageExtras: "Aktivitas Tambahan", addExtra: "Tambah Aktivitas", extraName: "Nama aktivitas",
    removeExtra: "Hapus", defaultExtras: "Kembalikan Default",
    exportData: "Ekspor", exportNote: "Ekspor Catatan", exportJSON: "Ekspor JSON", exported: "Diekspor!",
    greetings: [
      "Semoga Allah menerima amalmu hari ini",
      "Setiap kebaikan dihitung, sekecil apapun",
      "Bersabarlah dan istiqamahlah dalam ibadah",
      "Sebaik-baik kalian adalah yang belajar Al-Quran dan mengajarkannya",
      "Berdoalah, karena Allah Maha Pemurah",
      "Mohonlah ampunan, karena Dia Maha Pengampun",
      "Berilah makan, sebarkan kedamaian, dan shalatlah di malam hari",
    ],
  },
  ar: {
    appName: "متتبع رمضان", daily: "يومي", calendar: "التقويم", recap: "ملخص", settings: "إعدادات",
    fasting: "الصيام", prayers: "الصلاة", quran: "القرآن", extras: "إضافات",
    fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء",
    onTime: "في الوقت", late: "متأخر", missed: "فائت",
    tarawih: "التراويح", tahajjud: "التهجد", sadaqah: "الصدقة",
    dhikr: "الذكر / الاستغفار", reflection: "تأمل يومي",
    reflectionPlaceholder: "ما الذي تشكر الله عليه اليوم؟ ماذا تعلمت؟",
    sadaqahPlaceholder: "ما الصدقة التي قدمتها اليوم؟",
    yes: "نعم", no: "لا", fastingReason: "السبب (اختياري)",
    day: "يوم", of: "من", juz: "جزء", quranProgress: "تقدم القرآن",
    weeklyRecap: "ملخص أسبوعي", finalRecap: "تقرير نهاية رمضان",
    week: "أسبوع", prayerConsistency: "انتظام الصلاة", fastingRate: "نسبة الصيام",
    quranRead: "القرآن المقروء", topStrengths: "نقاط القوة", areasToImprove: "مجالات للتحسين",
    noteToFuture: "رسالة لنفسك",
    noteToFuturePlaceholder: "ماذا ستقول لنفسك في رمضان القادم؟",
    saveNote: "حفظ الملاحظة", startDate: "تاريخ البدء", endDate: "تاريخ الانتهاء",
    language: "اللغة", saveDates: "حفظ التواريخ",
    daysUntil: "يوم حتى رمضان", selectJuz: "اختر الأجزاء المكتملة", done: "تم",
    extraActivities: "أنشطة إضافية", bismillah: "بسم الله",
    prayersDone: "صلوات في الوقت", resetData: "حذف جميع البيانات",
    resetConfirm: "هل أنت متأكد؟ سيتم حذف جميع بيانات رمضان",
    cancel: "إلغاء", confirm: "تأكيد", saved: "!تم الحفظ",
    completed: "مكتمل", streak: "أيام متتالية",
    manageExtras: "أنشطة إضافية", addExtra: "إضافة نشاط", extraName: "اسم النشاط",
    removeExtra: "حذف", defaultExtras: "استعادة الافتراضي",
    exportData: "تصدير", exportNote: "تصدير كملاحظة", exportJSON: "تصدير JSON", exported: "!تم التصدير",
    greetings: [
      "تقبل الله أعمالكم اليوم",
      "كل عمل صالح يُحسب مهما كان صغيراً",
      "اصبر واثبت على العبادة",
      "خيركم من تعلم القرآن وعلمه",
      "ادعوا الله فإنه أكرم الأكرمين",
      "استغفروا الله فإنه هو الغفور الرحيم",
      "أطعموا الطعام وانشروا السلام وصلوا بالليل",
    ],
  },
};

// ─── SVG Icons ──────────────────────────────────────────
const ICONS = {
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M18 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  circle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`,
  award: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
  trending: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 22c-4.97 0-9-2.69-9-6 0-4 4.5-7.5 4.5-11 0 4.5 4.5 4.5 4.5 9 2-2 2-4 2-6 3 2.5 4 5.5 4 8 0 3.31-2.69 6-6 6z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
};

// Mosque silhouette SVG
const MOSQUE_SVG = `<svg viewBox="0 0 320 80" fill="currentColor" style="width:200px;height:50px;color:var(--rt-accent)">
  <path d="M40 80V50c0-8 8-16 16-24 8 8 16 16 16 24v30H40zm-8 0H20V60l12-8 12 8v20H32zm56 0V60l12-8 12 8v20H88zm72 0V42c0-12 12-24 24-24s24 12 24 24v38h-48zm-8 0H80V55l12-10 12 10v25h-32zm88 0h-20V55l12-10 12 10v25h-4zm-72-60a4 4 0 01-4-4V8h-2V4h12V8h-2v8a4 4 0 01-4 4zm88 0a3 3 0 01-3-3V10h-1V7h8v3h-1v7a3 3 0 01-3 3zM56 25a3 3 0 01-3-3V15h-1v-3h8v3h-1v7a3 3 0 01-3 3zm200 55h-32V55c0-6 6-12 12-18 6 6 12 12 12 18v25zm32 0h-24V60l12-8 12 8v20zm-32 0V55c0-6 6-12 12-18 6 6 12 12 12 18v25h-24z"/>
</svg>`;

function icon(name, size = 22, color = "") {
  const style = `width:${size}px;height:${size}px;display:inline-block;vertical-align:middle;${color ? "color:" + color + ";" : ""}`;
  return `<span style="${style}">${ICONS[name] || ""}</span>`;
}

// ─── Helpers ────────────────────────────────────────────
function dateStr(d) { return d.toISOString().split("T")[0]; }
function today() { return dateStr(new Date()); }
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
function allDates(start, end) {
  const dates = []; let d = new Date(start); const e = new Date(end);
  while (d <= e) { dates.push(dateStr(d)); d.setDate(d.getDate() + 1); }
  return dates;
}
function getExtras(data) {
  return data.extras || DEFAULT_EXTRAS.map(e => ({ ...e }));
}

function emptyDay(data) {
  const base = { fasting: null, fastingReason: "", prayers: { fajr: null, dhuhr: null, asr: null, maghrib: null, isha: null }, quranJuz: [], sadaqah: "", reflection: "" };
  // Add all configured extras as false by default
  getExtras(data || {}).forEach(ex => { base[ex.key] = false; });
  return base;
}
function getDayData(days, date, data) { return Object.assign(emptyDay(data), days[date] || {}); }

// Compute daily completion score (0-1)
function dayCompletionScore(d, data) {
  const extras = getExtras(data);
  let score = 0, max = 7 + extras.length; // fasting(1) + 5prayers(5) + quran(1) + extras
  if (d.fasting === true) score += 1;
  PRAYER_KEYS.forEach(p => {
    if (d.prayers[p] === "onTime") score += 1;
    else if (d.prayers[p] === "late") score += 0.5;
  });
  if ((d.quranJuz || []).length > 0) score += 1;
  extras.forEach(ex => { if (d[ex.key]) score += 1; });
  return max > 0 ? score / max : 0;
}

// Check which categories are completed for a day
function dayCategories(d, data) {
  const extras = getExtras(data);
  const prayersDone = PRAYER_KEYS.filter(p => d.prayers[p]).length;
  const cats = {
    fasting: d.fasting === true,
    prayers: prayersDone === 5,
    quran: (d.quranJuz || []).length > 0,
  };
  extras.forEach(ex => { cats[ex.key] = !!d[ex.key]; });
  return cats;
}

// Calculate streak (consecutive days with >80% completion)
function calcStreak(dates, days, todayStr, data) {
  let streak = 0;
  for (let i = dates.length - 1; i >= 0; i--) {
    if (dates[i] > todayStr) continue;
    const d = getDayData(days, dates[i], data);
    if (dayCompletionScore(d, data) >= 0.8) streak++;
    else break;
  }
  return streak;
}

function ringSVG(pct, size, stroke, color, label) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(pct, 1));
  return `<div class="rt-ring-wrap" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--rt-border)" stroke-width="${stroke}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" stroke-linecap="round" style="transition:stroke-dashoffset 0.8s ease"/></svg>
    <div class="rt-ring-center" style="color:${color}">${label || Math.round(pct * 100) + "%"}</div></div>`;
}

function completionRingSVG(pct, size, stroke) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(pct, 1));
  const color = pct >= 0.8 ? "var(--rt-green)" : pct >= 0.5 ? "var(--rt-accent)" : "var(--rt-orange)";
  return `<div class="rt-completion-ring-wrap" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--rt-border)" stroke-width="${stroke}" opacity="0.4"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" stroke-linecap="round" style="transition:stroke-dashoffset 0.8s ease"/>
    </svg>
    <div class="rt-completion-center">
      <div class="rt-completion-pct" style="color:${color}">${Math.round(pct * 100)}%</div>
    </div>
  </div>`;
}

function statBar(label, value, max, color) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return `<div class="rt-stat-bar">
    <div class="rt-stat-bar-header"><span class="rt-stat-bar-label">${label}</span><span class="rt-stat-bar-value" style="color:${color}">${value}/${max}</span></div>
    <div class="rt-stat-bar-track"><div class="rt-stat-bar-fill" style="width:${pct}%;background:${color}"></div></div></div>`;
}

function computeStats(dates, days, data) {
  const extras = getExtras(data);
  let fastCount = 0, prayerOnTime = 0, totalPrayers = 0, juzSet = new Set(),
    sadaqahCount = 0, daysTracked = 0;
  const extraCounts = {};
  extras.forEach(ex => { extraCounts[ex.key] = 0; });
  dates.forEach(date => {
    const d = getDayData(days, date, data);
    if (d.fasting === true) fastCount++;
    PRAYER_KEYS.forEach(p => { if (d.prayers[p]) { totalPrayers++; if (d.prayers[p] === "onTime") prayerOnTime++; } });
    (d.quranJuz || []).forEach(j => juzSet.add(j));
    extras.forEach(ex => { if (d[ex.key]) extraCounts[ex.key]++; });
    if (d.sadaqah && d.sadaqah.trim()) sadaqahCount++;
    if (d.fasting !== null || totalPrayers > 0) daysTracked++;
  });
  return { fastCount, prayerOnTime, totalPrayers, juzCount: juzSet.size, extraCounts, sadaqahCount, daysTracked, total: dates.length };
}

function formatDate(dateString, lang) {
  const loc = lang === "ar" ? "ar-SA" : lang === "id" ? "id-ID" : "en-US";
  return new Date(dateString).toLocaleDateString(loc, { weekday: "long", month: "long", day: "numeric" });
}

function formatGregorian(dateString, lang) {
  const loc = lang === "ar" ? "ar-SA" : lang === "id" ? "id-ID" : "en-US";
  return new Date(dateString).toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" });
}

function formatHijri(dateString, lang) {
  const loc = lang === "ar" ? "ar-SA" : lang === "id" ? "id-ID" : "en-US";
  try {
    return new Date(dateString).toLocaleDateString(loc + "-u-ca-islamic-umalqura", {
      day: "numeric", month: "long", year: "numeric",
    });
  } catch (e) {
    // Fallback if islamic calendar not supported
    try {
      return new Date(dateString).toLocaleDateString("en-US-u-ca-islamic-umalqura", {
        day: "numeric", month: "long", year: "numeric",
      });
    } catch (e2) {
      return "";
    }
  }
}

function getDailyGreeting(t, dayNum) {
  const greetings = t.greetings || T.en.greetings;
  return greetings[dayNum % greetings.length];
}

// ─── Confetti ────────────────────────────────────────────
function showConfetti(el) {
  const colors = ["#d4a855", "#34d399", "#60a5fa", "#f472b6", "#a78bfa", "#fbbf24"];
  const wrap = document.createElement("div");
  wrap.className = "rt-confetti-wrap";
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("div");
    piece.className = "rt-confetti-piece";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = Math.random() * 0.6 + "s";
    piece.style.animationDuration = (1.2 + Math.random() * 1) + "s";
    piece.style.width = (6 + Math.random() * 6) + "px";
    piece.style.height = (6 + Math.random() * 6) + "px";
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    wrap.appendChild(piece);
  }
  el.appendChild(wrap);
  setTimeout(() => wrap.remove(), 2500);
}

// ─── The View ───────────────────────────────────────────
class RamadanView extends obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.currentTab = "today";
    this.selectedDate = null; // null = use actual today, set when navigating from calendar
    this.recapTab = "weekly";
    this.showJuzPicker = false;
    this.showResetConfirm = false;
    this._lastCompletionPct = 0;
    this._clickHandlerAttached = false;
    this._lastTab = null; // track tab changes for animations
  }

  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return "My Ramadhan"; }
  getIcon() { return "moon"; }

  async onOpen() { this.render(); }

  get data() { return this.plugin.data; }
  get t() { return T[this.data.lang] || T.en; }
  get isRTL() { return this.data.lang === "ar"; }

  async save() {
    await this.plugin.savePluginData();
  }

  getDates() { return allDates(this.data.startDate, this.data.endDate); }

  getActiveDate() {
    // If a specific date was selected (e.g. from calendar), use it
    if (this.selectedDate) return this.selectedDate;
    // Otherwise use actual today, clamped to Ramadan range
    const t = today();
    const started = t >= this.data.startDate;
    const ended = t > this.data.endDate;
    if (started && !ended) return t;
    return ended ? this.data.endDate : this.data.startDate;
  }

  // ─── Main Render ────────────────────────────────────
  render() {
    const el = this.containerEl.children[1];

    // Save scroll position before destroying DOM
    const scrollTop = el.scrollTop;

    el.empty();
    el.addClass("ramadan-tracker");

    const todayStr = today();
    const started = todayStr >= this.data.startDate;
    const ended = todayStr > this.data.endDate;
    const dates = this.getDates();
    const totalDays = dates.length;
    const currentDay = started ? Math.min(daysBetween(this.data.startDate, todayStr) + 1, totalDays) : 0;

    // Header with Islamic pattern
    const headerHTML = `<div class="rt-header">
      <div class="rt-islamic-pattern"></div>
      <div class="rt-header-left">
        <div class="rt-logo">\u{1F319}</div>
        <div><div class="rt-header-title">${this.t.appName}</div>
        ${started && !ended ? `<div class="rt-header-sub">${this.t.day} ${currentDay} ${this.t.of} ${totalDays}</div>` : ""}</div>
      </div>
      ${started && !ended ? ringSVG(currentDay / totalDays, 44, 3, "var(--rt-accent)", `<span style="font-size:11px;font-weight:800">${currentDay}</span>`) : ""}
    </div>`;

    // Tabs
    const tabs = [
      { key: "today", icon: "sun", label: this.t.daily },
      { key: "calendar", icon: "calendar", label: this.t.calendar },
      { key: "recap", icon: "chart", label: this.t.recap },
      { key: "settings", icon: "settings", label: this.t.settings },
    ];
    const tabsHTML = `<div class="rt-tabs">${tabs.map(tb =>
      `<button class="rt-tab ${this.currentTab === tb.key ? "active" : ""}" data-tab="${tb.key}">
        ${icon(tb.icon, 22)} <span>${tb.label}</span></button>`
    ).join("")}</div>`;

    // Content
    let content = "";
    switch (this.currentTab) {
      case "today": content = this.renderToday(); break;
      case "calendar": content = this.renderCalendar(); break;
      case "recap": content = this.renderRecap(); break;
      case "settings": content = this.renderSettings(); break;
    }

    // Only animate content when switching tabs, not on data toggles
    const tabChanged = this._lastTab !== this.currentTab;
    this._lastTab = this.currentTab;
    const animClass = tabChanged ? "rt-content rt-animate" : "rt-content";

    el.innerHTML = headerHTML + tabsHTML + `<div class="${animClass}" ${this.isRTL ? 'dir="rtl"' : ""}>${content}</div>`;

    // Juz picker modal
    if (this.showJuzPicker) {
      const modalEl = el.createDiv({ cls: "rt-juz-modal" });
      modalEl.innerHTML = this.renderJuzModal();
      modalEl.addEventListener("click", (e) => {
        if (e.target === modalEl) { this.showJuzPicker = false; this.render(); }
      });
    }

    // Attach the main delegated click handler ONCE (it persists across renders)
    if (!this._clickHandlerAttached) {
      this._clickHandlerAttached = true;
      this.attachClickHandler(el);
    }

    // Attach input listeners to newly created DOM elements
    this.attachInputListeners(el);

    // Restore scroll position after DOM rebuild
    el.scrollTop = scrollTop;

    // Check for confetti (100% completion)
    if (this.currentTab === "today") {
      const date = this.getActiveDate();
      const d = getDayData(this.data.days, date, this.data);
      const pct = dayCompletionScore(d, this.data);
      if (pct >= 1 && this._lastCompletionPct < 1) {
        setTimeout(() => showConfetti(el), 200);
      }
      this._lastCompletionPct = pct;
    }
  }

  // ─── Today View ─────────────────────────────────────
  renderToday() {
    const todayStr = today();
    const started = todayStr >= this.data.startDate;
    const ended = todayStr > this.data.endDate;
    const dates = this.getDates();
    const totalDays = dates.length;

    if (!started) {
      const daysUntil = daysBetween(todayStr, this.data.startDate);
      const todayHijri = formatHijri(todayStr, this.data.lang);
      const todayGregorian = formatGregorian(todayStr, this.data.lang);
      return `<div class="rt-waiting">
        <div class="rt-mosque-decoration">${MOSQUE_SVG}</div>
        <div class="rt-waiting-icon">\u{1F319}</div>
        <h2 class="rt-waiting-title">${this.t.bismillah}</h2>
        <div class="rt-date-dual" style="margin-bottom:8px">
          <span class="rt-date-hijri">${todayHijri}</span>
          <span class="rt-date-sep">\u2022</span>
          <span class="rt-date-gregorian">${todayGregorian}</span>
        </div>
        <p class="rt-waiting-big">${daysUntil}</p>
        <p class="rt-waiting-sub">${this.t.daysUntil}</p></div>`;
    }

    const date = this.getActiveDate();
    const dayNum = daysBetween(this.data.startDate, date) + 1;
    const d = getDayData(this.data.days, date, this.data);
    const currentDay = Math.min(daysBetween(this.data.startDate, todayStr) + 1, totalDays);

    // Daily completion
    const pct = dayCompletionScore(d, this.data);
    const cats = dayCategories(d, this.data);

    // Streak
    const streak = calcStreak(dates, this.data.days, todayStr, this.data);

    // Day dots
    const dots = dates.slice(0, currentDay).map(dd => {
      const ddData = getDayData(this.data.days, dd, this.data);
      const hasSome = ddData.fasting !== null || PRAYER_KEYS.some(p => ddData.prayers[p]);
      return `<div class="rt-dot ${hasSome ? "filled" : ""}"></div>`;
    }).join("");

    // Completion summary
    const configuredExtras = getExtras(this.data);
    const categoryIcons = [
      { key: "fasting", emoji: "\u{1F305}", done: cats.fasting },
      { key: "prayers", emoji: "\u{1F54C}", done: cats.prayers },
      { key: "quran", emoji: "\u{1F4D6}", done: cats.quran },
      ...configuredExtras.map(ex => ({ key: ex.key, emoji: "\u{2B50}", done: !!cats[ex.key] })),
    ];
    const catIconsHTML = categoryIcons.map(c =>
      `<div class="rt-cat-icon ${c.done ? "done" : ""}" title="${this.t[c.key] || c.key}">${c.emoji}</div>`
    ).join("");

    const completionSummary = `<div class="rt-completion-summary">
      ${completionRingSVG(pct, 100, 8)}
      <div class="rt-category-icons">${catIconsHTML}</div>
      ${streak >= 2 ? `<div class="rt-streak">${icon("flame", 16, "var(--rt-orange)")} ${streak} ${this.t.streak}</div>` : ""}
    </div>`;

    // Greeting
    const greeting = getDailyGreeting(this.t, dayNum);

    // Fasting
    const fastYesClass = d.fasting === true ? "yes-active" : "";
    const fastNoClass = d.fasting === false ? "no-active" : "";
    const fastingCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-orange),transparent)"></div>
      <div class="rt-card-header">${icon("sun", 22, "var(--rt-orange)")} ${this.t.fasting}</div>
      <div class="rt-fasting-row">
        <button class="rt-fasting-btn ${fastYesClass}" data-action="fasting" data-value="true">
          ${d.fasting === true ? icon("check", 20) : icon("circle", 20)} ${this.t.yes}</button>
        <button class="rt-fasting-btn ${fastNoClass}" data-action="fasting" data-value="false">
          ${d.fasting === false ? icon("check", 20) : icon("circle", 20)} ${this.t.no}</button>
      </div>
      ${d.fasting === false ? `<input class="rt-input" data-action="fastingReason" placeholder="${this.t.fastingReason}" value="${this.escHtml(d.fastingReason || "")}"/>` : ""}
    </div>`;

    // Prayers
    const prayersHTML = PRAYER_KEYS.map(p => {
      const btns = PRAYER_STATUSES.map(s => {
        const active = d.prayers[p] === s;
        const cls = active ? (s === "onTime" ? "on-time" : s) : "";
        return `<button class="rt-prayer-btn ${cls}" data-action="prayer" data-prayer="${p}" data-status="${s}">${this.t[s]}</button>`;
      }).join("");
      return `<div class="rt-prayer-row"><div class="rt-prayer-label">${this.t[p]}</div><div class="rt-prayer-btns">${btns}</div></div>`;
    }).join("");
    const prayerCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-accent),transparent)"></div>
      <div class="rt-card-header">${icon("moon", 22, "var(--rt-accent)")} ${this.t.prayers}</div>${prayersHTML}</div>`;

    // Quran
    const juzCount = (d.quranJuz || []).length;
    const juzTags = (d.quranJuz || []).map(j => `<span class="rt-juz-tag">${j}</span>`).join("");
    const quranCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-blue),transparent)"></div>
      <div class="rt-card-header">${icon("book", 22, "var(--rt-blue)")} ${this.t.quran} \u2014 ${juzCount}/30 ${this.t.juz}</div>
      <button class="rt-juz-trigger" data-action="openJuz">${this.t.selectJuz} (${juzCount} \u2713)</button>
      ${juzCount > 0 ? `<div class="rt-juz-tags">${juzTags}</div>` : ""}</div>`;

    // Extras (configurable)
    const extras = configuredExtras.map(ex => {
      const label = this.t[ex.key] || ex.label || ex.key;
      const ic = ex.icon || "star";
      const active = d[ex.key] ? "active" : "";
      return `<button class="rt-extra-btn ${active}" data-action="toggle" data-field="${ex.key}">
        ${d[ex.key] ? icon("check", 20, "var(--rt-green)") : icon("circle", 20)} ${icon(ic, 18)} ${label}</button>`;
    }).join("");

    const extrasCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-purple),transparent)"></div>
      <div class="rt-card-header">${icon("star", 22, "var(--rt-purple)")} ${this.t.extraActivities}</div>
      ${extras}
      <div style="margin-top:10px"><label class="rt-input-label">${this.t.sadaqah}</label>
      <input class="rt-input" data-action="sadaqah" placeholder="${this.t.sadaqahPlaceholder}" value="${this.escHtml(d.sadaqah || "")}"/></div></div>`;

    // Reflection
    const reflectionCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-pink),transparent)"></div>
      <div class="rt-card-header">${icon("edit", 22, "var(--rt-pink)")} ${this.t.reflection}</div>
      <textarea class="rt-textarea" data-action="reflection" placeholder="${this.t.reflectionPlaceholder}" rows="3">${this.escHtml(d.reflection || "")}</textarea></div>`;

    // Dates
    const hijriDate = formatHijri(date, this.data.lang);
    const gregorianDate = formatGregorian(date, this.data.lang);
    const isViewingOtherDay = this.selectedDate && this.selectedDate !== todayStr;
    const backToTodayBtn = isViewingOtherDay
      ? `<button class="rt-back-today" data-action="backToToday">${icon("sun", 14)} ${this.t.today}</button>`
      : "";

    return `<div class="rt-day-header">
      ${backToTodayBtn}
      <div class="rt-day-num">${this.t.day} ${dayNum} ${this.t.of} ${totalDays}</div>
      <div class="rt-day-date">${formatDate(date, this.data.lang)}</div>
      <div class="rt-date-dual">
        <span class="rt-date-hijri">${hijriDate}</span>
        <span class="rt-date-sep">\u2022</span>
        <span class="rt-date-gregorian">${gregorianDate}</span>
      </div>
      <div class="rt-day-greeting">${greeting}</div>
      <div class="rt-day-dots">${dots}</div>
    </div>${completionSummary}${fastingCard}${prayerCard}${quranCard}${extrasCard}${reflectionCard}`;
  }

  // ─── Calendar View ──────────────────────────────────
  renderCalendar() {
    const todayStr_ = today();
    const dates = this.getDates();
    const dayHeaders = ["S", "M", "T", "W", "T", "F", "S"].map(d =>
      `<div class="rt-cal-header">${d}</div>`).join("");
    const padDays = new Date(this.data.startDate).getDay();
    const pads = Array.from({ length: padDays }, () => `<div></div>`).join("");

    const cells = dates.map(date => {
      const dayNum = daysBetween(this.data.startDate, date) + 1;
      const d = getDayData(this.data.days, date, this.data);
      const isFuture = date > todayStr_;
      const isToday = date === todayStr_;

      let score = 0, max = 0;
      max++; if (d.fasting === true) score++;
      PRAYER_KEYS.forEach(p => { max++; if (d.prayers[p] === "onTime") score++; else if (d.prayers[p] === "late") score += 0.5; });
      max++; if ((d.quranJuz || []).length > 0) score++;
      max++; if (d.tarawih) score++;
      const pct = max > 0 ? score / max : 0;

      const level = isFuture ? "future" : pct > 0.7 ? "high" : pct > 0.3 ? "mid" : pct > 0 ? "low" : "";
      const dotColor = pct > 0.7 ? "var(--rt-green)" : pct > 0.3 ? "var(--rt-orange)" : "var(--rt-red)";

      return `<button class="rt-cal-day ${isToday ? "today" : ""} ${level}" data-action="calDay" data-date="${date}" ${isFuture ? "disabled" : ""}>
        <span style="font-weight:${isToday ? 800 : 600};color:${isToday ? "var(--rt-accent)" : "var(--rt-text)"}">${dayNum}</span>
        ${!isFuture && pct > 0 ? `<div class="rt-cal-dot" style="background:${dotColor}"></div>` : ""}
      </button>`;
    }).join("");

    // Quran map
    const allJuz = new Set();
    dates.forEach(date => (getDayData(this.data.days, date, this.data).quranJuz || []).forEach(j => allJuz.add(j)));
    const quranCells = Array.from({ length: 30 }, (_, i) => {
      const j = i + 1;
      return `<div class="rt-quran-cell ${allJuz.has(j) ? "read" : ""}">${j}</div>`;
    }).join("");

    return `<div class="rt-cal-grid">${dayHeaders}${pads}${cells}</div>
      <div class="rt-cal-legend">
        <span class="rt-cal-legend-item"><div class="rt-cal-legend-dot" style="background:var(--rt-green-bg);border:1px solid rgba(52,211,153,0.3)"></div> &gt; 70%</span>
        <span class="rt-cal-legend-item"><div class="rt-cal-legend-dot" style="background:var(--rt-orange-bg);border:1px solid rgba(251,191,36,0.3)"></div> 30-70%</span>
        <span class="rt-cal-legend-item"><div class="rt-cal-legend-dot" style="background:var(--rt-red-bg);border:1px solid rgba(248,113,113,0.2)"></div> &lt; 30%</span>
      </div>
      <div style="margin-top:24px">
        <div style="font-size:14px;color:var(--rt-text-dim);margin-bottom:10px;font-weight:700;display:flex;align-items:center;gap:8px">${icon("book", 16)} ${this.t.quranProgress}</div>
        <div class="rt-quran-map">${quranCells}</div>
        <div style="font-size:13px;color:var(--rt-blue);margin-top:8px;text-align:center;font-weight:700">${allJuz.size}/30 ${this.t.juz}</div>
      </div>`;
  }

  // ─── Recap View ─────────────────────────────────────
  renderRecap() {
    const dates = this.getDates();
    const overall = computeStats(dates, this.data.days, this.data);

    // Weeks
    const weeks = [];
    for (let i = 0; i < dates.length; i += 7) weeks.push(dates.slice(i, i + 7));

    const todayStr_ = today();
    const currentDay = todayStr_ >= this.data.startDate ? Math.min(daysBetween(this.data.startDate, todayStr_) + 1, dates.length) : 0;
    const currentWeekIdx = Math.min(Math.floor((currentDay - 1) / 7), weeks.length - 1);

    const tabBtns = `<div class="rt-recap-tabs">
      <button class="rt-recap-tab ${this.recapTab === "weekly" ? "active" : ""}" data-action="recapTab" data-value="weekly">${this.t.weeklyRecap}</button>
      <button class="rt-recap-tab ${this.recapTab === "final" ? "active" : ""}" data-action="recapTab" data-value="final">${this.t.finalRecap}</button>
    </div>`;

    const recapExtras = getExtras(this.data);
    const extraColors = ["var(--rt-purple)", "var(--rt-pink)", "var(--rt-blue)", "var(--rt-green)", "var(--rt-orange)"];

    if (this.recapTab === "weekly") {
      const weekCards = weeks.map((weekDates, wi) => {
        const ws = computeStats(weekDates, this.data.days, this.data);
        if (ws.daysTracked === 0 && wi > currentWeekIdx) return "";
        const firstExtra = recapExtras[0];
        const firstExtraCount = firstExtra ? (ws.extraCounts[firstExtra.key] || 0) : 0;
        const completionRate = ws.total > 0 ? ((ws.fastCount + (ws.totalPrayers > 0 ? (ws.prayerOnTime / ws.totalPrayers) * ws.total : 0) + firstExtraCount) / (ws.total * 3)) : 0;
        const extraBars = recapExtras.map((ex, i) => {
          const label = this.t[ex.key] || ex.label || ex.key;
          return statBar(label, ws.extraCounts[ex.key] || 0, ws.total, extraColors[i % extraColors.length]);
        }).join("");
        return `<div class="rt-week-card">
          <div class="rt-week-header"><span class="rt-week-title">${this.t.week} ${wi + 1}</span>${ringSVG(completionRate, 48, 4, "var(--rt-accent)", "")}</div>
          ${statBar(this.t.fastingRate, ws.fastCount, ws.total, "var(--rt-orange)")}
          ${statBar(this.t.prayerConsistency, ws.prayerOnTime, ws.totalPrayers || ws.total * 5, "var(--rt-accent)")}
          ${extraBars}
        </div>`;
      }).join("");
      return tabBtns + weekCards;
    }

    // Final recap
    const baseRings = [
      { label: this.t.fastingRate, val: overall.fastCount, max: overall.total, color: "var(--rt-orange)" },
      { label: this.t.prayersDone, val: overall.prayerOnTime, max: overall.totalPrayers || overall.total * 5, color: "var(--rt-accent)" },
      { label: this.t.quranRead, val: overall.juzCount, max: 30, color: "var(--rt-blue)" },
    ];
    recapExtras.forEach((ex, i) => {
      const label = this.t[ex.key] || ex.label || ex.key;
      baseRings.push({ label, val: overall.extraCounts[ex.key] || 0, max: overall.total, color: extraColors[i % extraColors.length] });
    });
    const rings = baseRings.map(r => `<div class="rt-ring-card">
      ${ringSVG(r.max > 0 ? r.val / r.max : 0, 60, 5, r.color, "")}
      <div class="rt-ring-label">${r.label}</div>
      <div class="rt-ring-value" style="color:${r.color}">${r.val}/${r.max}</div></div>`).join("");

    const strengths = [], improvements = [];
    if (overall.total > 0) {
      const fr = overall.fastCount / overall.total;
      if (fr > 0.9) strengths.push(this.t.fasting); else if (fr < 0.7) improvements.push(this.t.fasting);
      const pr = overall.totalPrayers > 0 ? overall.prayerOnTime / overall.totalPrayers : 0;
      if (pr > 0.8) strengths.push(this.t.prayers); else if (pr < 0.5) improvements.push(this.t.prayers);
      if (overall.juzCount >= 25) strengths.push(this.t.quran); else if (overall.juzCount < 15) improvements.push(this.t.quran);
      recapExtras.forEach(ex => {
        const label = this.t[ex.key] || ex.label || ex.key;
        const rate = (overall.extraCounts[ex.key] || 0) / overall.total;
        if (rate > 0.8) strengths.push(label); else if (rate < 0.5) improvements.push(label);
      });
    }

    const strengthsCard = strengths.length > 0 ? `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-green),transparent)"></div>
      <div class="rt-card-header">${icon("award", 22, "var(--rt-green)")} ${this.t.topStrengths}</div>
      ${strengths.map(s => `<div class="rt-strength-item">${icon("check", 18)} ${s}</div>`).join("")}</div>` : "";

    const improvementsCard = improvements.length > 0 ? `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-orange),transparent)"></div>
      <div class="rt-card-header">${icon("trending", 22, "var(--rt-orange)")} ${this.t.areasToImprove}</div>
      ${improvements.map(s => `<div class="rt-improve-item">${icon("alert", 18)} ${s}</div>`).join("")}</div>` : "";

    const mosqueDecoration = `<div class="rt-mosque-decoration">${MOSQUE_SVG}</div>`;

    const noteCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-accent),transparent)"></div>
      <div class="rt-card-header">${icon("edit", 22, "var(--rt-accent)")} ${this.t.noteToFuture}</div>
      <textarea class="rt-textarea" data-action="futureNote" placeholder="${this.t.noteToFuturePlaceholder}" rows="4">${this.escHtml(this.data.futureNote || "")}</textarea>
      <button class="rt-btn rt-btn-primary" data-action="saveFutureNote" style="margin-top:12px">${this.t.saveNote}</button></div>`;

    const exportCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-blue),transparent)"></div>
      <div class="rt-card-header">${icon("download", 22, "var(--rt-blue)")} ${this.t.exportData}</div>
      <div class="rt-export-row">
        <button class="rt-btn rt-btn-primary" data-action="exportMarkdown">${icon("file", 16)} ${this.t.exportNote}</button>
        <button class="rt-btn rt-btn-ghost" data-action="exportJSON">${icon("code", 16)} ${this.t.exportJSON}</button>
      </div>
    </div>`;

    return tabBtns + mosqueDecoration + `<div class="rt-ring-grid">${rings}</div>${strengthsCard}${improvementsCard}${noteCard}${exportCard}`;
  }

  // ─── Settings View ──────────────────────────────────
  renderSettings() {
    const langs = [
      { code: "en", label: "English" },
      { code: "id", label: "Bahasa" },
      { code: "ar", label: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629" },
    ];
    const langBtns = langs.map(l =>
      `<button class="rt-lang-btn ${this.data.lang === l.code ? "active" : ""}" data-action="setLang" data-value="${l.code}">${l.label}</button>`
    ).join("");

    const resetContent = this.showResetConfirm
      ? `<p style="color:var(--rt-red);font-size:14px;margin-bottom:14px;font-weight:600">${this.t.resetConfirm}</p>
         <div class="rt-btn-row">
           <button class="rt-btn rt-btn-ghost" data-action="cancelReset">${this.t.cancel}</button>
           <button class="rt-btn rt-btn-danger-solid" data-action="confirmReset">${this.t.confirm}</button></div>`
      : `<button class="rt-btn rt-btn-danger" data-action="showReset">${this.t.resetData}</button>`;

    // Extras management
    const currentExtras = getExtras(this.data);
    const extrasList = currentExtras.map((ex, i) => {
      const label = this.t[ex.key] || ex.label || ex.key;
      return `<div class="rt-extra-item">
        <span class="rt-extra-item-label">${icon(ex.icon || "star", 16)} ${label}</span>
        <button class="rt-extra-remove" data-action="removeExtra" data-index="${i}">${icon("x", 14)} ${this.t.removeExtra}</button>
      </div>`;
    }).join("");

    const extrasCard = `<div class="rt-card">
      <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-purple),transparent)"></div>
      <div class="rt-card-header">${icon("star", 22, "var(--rt-purple)")} ${this.t.manageExtras}</div>
      ${extrasList}
      <div class="rt-add-extra-row">
        <input class="rt-input" data-action="newExtraName" placeholder="${this.t.extraName}" style="flex:1"/>
        <button class="rt-btn rt-btn-primary" data-action="addExtra" style="margin-left:8px;padding:14px 18px">${this.t.addExtra}</button>
      </div>
      <button class="rt-btn rt-btn-ghost" data-action="restoreDefaultExtras" style="margin-top:10px;width:100%">${this.t.defaultExtras}</button>
    </div>`;

    return `
      <div class="rt-card">
        <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-accent),transparent)"></div>
        <div class="rt-card-header">${icon("globe", 22, "var(--rt-accent)")} ${this.t.language}</div>
        <div class="rt-lang-row">${langBtns}</div></div>
      <div class="rt-card">
        <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-accent),transparent)"></div>
        <div class="rt-card-header">${icon("calendar", 22, "var(--rt-accent)")} ${this.t.startDate} & ${this.t.endDate}</div>
        <label class="rt-input-label">${this.t.startDate}</label>
        <input class="rt-input" type="date" data-action="startDate" value="${this.data.startDate}" style="margin-bottom:14px"/>
        <label class="rt-input-label">${this.t.endDate}</label>
        <input class="rt-input" type="date" data-action="endDate" value="${this.data.endDate}" style="margin-bottom:16px"/>
        <button class="rt-btn rt-btn-primary" data-action="saveDates">${this.t.saveDates}</button></div>
      ${extrasCard}
      <div class="rt-card">
        <div class="rt-card-accent" style="background:linear-gradient(90deg,var(--rt-red),transparent)"></div>
        <div class="rt-card-header">${icon("x", 22, "var(--rt-red)")} ${this.t.resetData}</div>
        ${resetContent}</div>`;
  }

  // ─── Juz Modal ──────────────────────────────────────
  renderJuzModal() {
    const d = getDayData(this.data.days, this.getActiveDate(), this.data);
    const cells = Array.from({ length: 30 }, (_, i) => {
      const j = i + 1;
      const sel = (d.quranJuz || []).includes(j);
      return `<button class="rt-juz-cell ${sel ? "selected" : ""}" data-action="toggleJuz" data-juz="${j}">${j}</button>`;
    }).join("");
    return `<div class="rt-juz-panel">
      <div class="rt-juz-panel-header">
        <span style="font-size:17px;font-weight:800">${this.t.selectJuz}</span>
        <button class="rt-juz-done" data-action="closeJuz">${this.t.done}</button></div>
      <div class="rt-juz-grid">${cells}</div></div>`;
  }

  // ─── Event Handling ─────────────────────────────────
  // This is attached ONCE to `el` and never re-attached.
  // It uses event delegation so it works with any DOM content.
  attachClickHandler(el) {
    el.addEventListener("click", async (e) => {
      // Prevent double-processing from rapid clicks
      if (this._processing) return;

      // Handle tab clicks
      const tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) {
        this.currentTab = tabBtn.dataset.tab;
        if (tabBtn.dataset.tab === "today") this.selectedDate = null;
        this.render();
        return;
      }

      // Handle data-action clicks
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const date = this.getActiveDate();

      this._processing = true;
      try {
        switch (action) {
          case "fasting": {
            const val = btn.dataset.value === "true";
            const d = getDayData(this.data.days, date, this.data);
            const newVal = d.fasting === val ? null : val;
            this.data.days[date] = { ...d, fasting: newVal };
            await this.save(); this.render(); break;
          }
          case "prayer": {
            const { prayer, status } = btn.dataset;
            const d = getDayData(this.data.days, date, this.data);
            const newStatus = d.prayers[prayer] === status ? null : status;
            d.prayers[prayer] = newStatus;
            this.data.days[date] = d;
            await this.save(); this.render(); break;
          }
          case "toggle": {
            const field = btn.dataset.field;
            const d = getDayData(this.data.days, date, this.data);
            d[field] = !d[field];
            this.data.days[date] = d;
            await this.save(); this.render(); break;
          }
          case "openJuz":
            this.showJuzPicker = true; this.render(); break;
          case "closeJuz":
            this.showJuzPicker = false; this.render(); break;
          case "toggleJuz": {
            const juz = parseInt(btn.dataset.juz);
            const d = getDayData(this.data.days, date, this.data);
            const list = d.quranJuz || [];
            d.quranJuz = list.includes(juz) ? list.filter(j => j !== juz) : [...list, juz].sort((a, b) => a - b);
            this.data.days[date] = d;
            await this.save();
            // Update just the juz button visually without full re-render
            btn.classList.toggle("selected");
            break;
          }
          case "calDay":
            this.selectedDate = btn.dataset.date;
            this.currentTab = "today";
            this.render(); break;
          case "backToToday":
            this.selectedDate = null;
            this.render(); break;
          case "recapTab":
            this.recapTab = btn.dataset.value;
            this.render(); break;
          case "setLang":
            this.data.lang = btn.dataset.value;
            await this.save(); this.render(); break;
          case "saveDates": {
            const startInput = el.querySelector("[data-action='startDate']");
            const endInput = el.querySelector("[data-action='endDate']");
            if (startInput) this.data.startDate = startInput.value;
            if (endInput) this.data.endDate = endInput.value;
            await this.save(); this.showToast(el); this.render(); break;
          }
          case "saveFutureNote": {
            const ta = el.querySelector("[data-action='futureNote']");
            if (ta) this.data.futureNote = ta.value;
            await this.save(); this.showToast(el); break;
          }
          case "showReset":
            this.showResetConfirm = true; this.render(); break;
          case "cancelReset":
            this.showResetConfirm = false; this.render(); break;
          case "confirmReset":
            this.data.days = {};
            this.data.futureNote = "";
            this.showResetConfirm = false;
            await this.save(); this.render(); break;
          case "addExtra": {
            const nameInput = el.querySelector("[data-action='newExtraName']");
            if (!nameInput || !nameInput.value.trim()) break;
            const name = nameInput.value.trim();
            const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
            if (!key) break;
            const extras = getExtras(this.data);
            if (extras.some(e => e.key === key)) break; // no duplicates
            extras.push({ key, icon: "star", label: name });
            this.data.extras = extras;
            await this.save(); this.render(); break;
          }
          case "removeExtra": {
            const idx = parseInt(btn.dataset.index);
            const extras = getExtras(this.data);
            if (idx >= 0 && idx < extras.length) {
              extras.splice(idx, 1);
              this.data.extras = extras;
              await this.save(); this.render();
            }
            break;
          }
          case "restoreDefaultExtras":
            this.data.extras = DEFAULT_EXTRAS.map(e => ({ ...e }));
            await this.save(); this.render(); break;
          case "exportMarkdown":
            await this.exportMarkdown(el); break;
          case "exportJSON":
            await this.exportJSON(el); break;
        }
      } finally {
        this._processing = false;
      }
    });
  }

  // Called on each render to bind input/textarea listeners to new DOM nodes.
  // These are on child elements that get destroyed on re-render, so no duplicates.
  attachInputListeners(el) {
    el.querySelectorAll("[data-action='fastingReason'], [data-action='sadaqah'], [data-action='reflection']").forEach(input => {
      input.addEventListener("input", () => {
        const date = this.getActiveDate();
        const d = getDayData(this.data.days, date, this.data);
        d[input.dataset.action] = input.value;
        this.data.days[date] = d;
        clearTimeout(this._saveTimeout);
        this._saveTimeout = setTimeout(() => this.save(), 500);
      });
    });

    el.querySelectorAll("[data-action='futureNote']").forEach(ta => {
      ta.addEventListener("input", () => {
        this.data.futureNote = ta.value;
        clearTimeout(this._saveTimeout);
        this._saveTimeout = setTimeout(() => this.save(), 500);
      });
    });
  }

  showToast(el, message) {
    const existing = el.querySelector(".rt-toast");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.className = "rt-toast";
    toast.textContent = message || this.t.saved;
    el.appendChild(toast);
    setTimeout(() => toast.remove(), 1500);
  }

  generateMarkdownReport() {
    const dates = this.getDates();
    const overall = computeStats(dates, this.data.days, this.data);
    const extras = getExtras(this.data);
    const t = this.t;
    let md = `# ${t.appName} — ${t.finalRecap}\n\n`;

    // Overview
    md += `## ${t.recap}\n`;
    md += `- **${t.fasting}**: ${overall.fastCount}/${overall.total}\n`;
    md += `- **${t.prayersDone}**: ${overall.prayerOnTime}/${overall.totalPrayers || overall.total * 5}\n`;
    md += `- **${t.quranRead}**: ${overall.juzCount}/30 ${t.juz}\n`;
    extras.forEach(ex => {
      const label = t[ex.key] || ex.label || ex.key;
      md += `- **${label}**: ${overall.extraCounts[ex.key] || 0}/${overall.total}\n`;
    });
    md += `- **${t.sadaqah}**: ${overall.sadaqahCount}/${overall.total}\n\n`;

    // Weekly breakdown
    const weeks = [];
    for (let i = 0; i < dates.length; i += 7) weeks.push(dates.slice(i, i + 7));
    md += `## ${t.weeklyRecap}\n\n`;
    weeks.forEach((weekDates, wi) => {
      const ws = computeStats(weekDates, this.data.days, this.data);
      if (ws.daysTracked === 0) return;
      md += `### ${t.week} ${wi + 1}\n`;
      md += `- ${t.fastingRate}: ${ws.fastCount}/${ws.total}\n`;
      md += `- ${t.prayerConsistency}: ${ws.prayerOnTime}/${ws.totalPrayers || ws.total * 5}\n`;
      extras.forEach(ex => {
        const label = t[ex.key] || ex.label || ex.key;
        md += `- ${label}: ${ws.extraCounts[ex.key] || 0}/${ws.total}\n`;
      });
      md += `\n`;
    });

    // Strengths & improvements
    const strengths = [], improvements = [];
    if (overall.total > 0) {
      const fr = overall.fastCount / overall.total;
      if (fr > 0.9) strengths.push(t.fasting); else if (fr < 0.7) improvements.push(t.fasting);
      const pr = overall.totalPrayers > 0 ? overall.prayerOnTime / overall.totalPrayers : 0;
      if (pr > 0.8) strengths.push(t.prayers); else if (pr < 0.5) improvements.push(t.prayers);
      if (overall.juzCount >= 25) strengths.push(t.quran); else if (overall.juzCount < 15) improvements.push(t.quran);
      extras.forEach(ex => {
        const label = t[ex.key] || ex.label || ex.key;
        const rate = (overall.extraCounts[ex.key] || 0) / overall.total;
        if (rate > 0.8) strengths.push(label); else if (rate < 0.5) improvements.push(label);
      });
    }
    if (strengths.length > 0) {
      md += `## ${t.topStrengths}\n`;
      strengths.forEach(s => { md += `- ${s}\n`; });
      md += `\n`;
    }
    if (improvements.length > 0) {
      md += `## ${t.areasToImprove}\n`;
      improvements.forEach(s => { md += `- ${s}\n`; });
      md += `\n`;
    }

    // Future note
    if (this.data.futureNote && this.data.futureNote.trim()) {
      md += `## ${t.noteToFuture}\n\n${this.data.futureNote.trim()}\n`;
    }

    return md;
  }

  async exportMarkdown(el) {
    const md = this.generateMarkdownReport();
    const year = this.data.startDate ? this.data.startDate.substring(0, 4) : new Date().getFullYear();
    const path = `My Ramadhan Report ${year}.md`;
    await this.app.vault.adapter.write(path, md);
    this.showToast(el, this.t.exported);
  }

  async exportJSON(el) {
    const json = JSON.stringify(this.data, null, 2);
    const year = this.data.startDate ? this.data.startDate.substring(0, 4) : new Date().getFullYear();
    const path = `my-ramadhan-data-${year}.json`;
    await this.app.vault.adapter.write(path, json);
    this.showToast(el, this.t.exported);
  }

  escHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}

// ─── Plugin ─────────────────────────────────────────────
class RamadanTrackerPlugin extends obsidian.Plugin {
  async onload() {
    this.data = Object.assign({
      lang: "en",
      startDate: "2026-02-28",
      endDate: "2026-03-29",
      days: {},
      futureNote: "",
    }, await this.loadData());

    this.registerView(VIEW_TYPE, (leaf) => new RamadanView(leaf, this));

    this.addRibbonIcon("moon", "My Ramadhan", () => this.activateView());

    this.addCommand({
      id: "open-my-ramadhan",
      name: "Open My Ramadhan",
      callback: () => this.activateView(),
    });
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }

  async savePluginData() {
    await this.saveData(this.data);
  }

  onunload() {}
}

module.exports = RamadanTrackerPlugin;
