"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Bell, ShieldCheck, MessageSquare, UserPlus } from "lucide-react";
import { BTN_DARK, BTN_GOLD, BTN_OUTLINE, INPUT_CLS } from "./adminTypes";

export interface ReviewRow {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  comment: string;
  status: string;
  adminReply?: string | null;
  isHidden: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

export interface BannerRow {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  theme: string;
  placement: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SupportPayload {
  messages: { id: string; name: string; email: string; phone?: string | null; subject: string; message: string; status: string; createdAt: string }[];
  subscribers: { id: string; email: string; createdAt: string }[];
}

export interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface StaffRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AuditPayload {
  logs: { id: string; adminEmail: string; adminRole: string; action: string; entityType: string; details?: string | null; createdAt: string }[];
  securityStatus: Record<string, string | boolean>;
}

const STAFF_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
  "SUPPORT_MANAGER",
  "CONTENT_MANAGER",
  "ACCOUNTANT",
];

export function ReviewsPanel({
  reviews,
  onReload,
  notify,
}: {
  reviews: ReviewRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  async function patchReview(id: string, body: Record<string, unknown>) {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    if (!res.ok) return notify("Review update failed", true);
    notify("Review updated.");
    await onReload();
  }

  async function deleteReview(id: string) {
    await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
    notify("Review deleted.");
    await onReload();
  }

  return (
    <div className="space-y-3">
      {reviews.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E8E2D8] p-8 text-center text-xs text-[#777777]">No reviews yet.</div>
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-[#E8E2D8] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-sm text-[#171717]">{r.product.name}</span>
                <span className="text-xs text-[#777777] ml-2">by {r.authorName} &bull; {r.rating}/5 stars</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => patchReview(r.id, { status: "APPROVED" })} className={BTN_OUTLINE}>Approve</button>
                <button type="button" onClick={() => patchReview(r.id, { status: "REJECTED" })} className={BTN_OUTLINE}>Reject</button>
                <button type="button" onClick={() => patchReview(r.id, { isHidden: !r.isHidden })} className={BTN_OUTLINE}>{r.isHidden ? "Unhide" : "Hide"}</button>
                <button type="button" onClick={() => deleteReview(r.id)} className="text-xs text-rose-600 px-2">Delete</button>
              </div>
            </div>
            <p className="text-xs text-[#242424]">{r.comment}</p>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#F7F4ED] text-[11px] font-bold">{r.status}</span>
              <input
                placeholder="Write official MelodyMart reply..."
                value={replyDrafts[r.id] ?? r.adminReply ?? ""}
                onChange={(e) => setReplyDrafts({ ...replyDrafts, [r.id]: e.target.value })}
                className={`${INPUT_CLS} text-xs`}
              />
              <button
                type="button"
                onClick={() => patchReview(r.id, { adminReply: replyDrafts[r.id] ?? r.adminReply ?? "" })}
                className={BTN_DARK}
              >
                Save Reply
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function HomepagePanel({
  banners,
  onReload,
  notify,
}: {
  banners: BannerRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Shop Now");
  const [ctaLink, setCtaLink] = useState("/shop");
  const [imageUrl, setImageUrl] = useState("/images/products/electric-guitar.jpg");
  const [theme, setTheme] = useState("obsidian");

  async function createBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, subtitle, ctaText, ctaLink, imageUrl, theme, placement: "promo_grid" }),
    });
    if (!res.ok) return notify("Failed to create banner", true);
    setTitle("");
    setSubtitle("");
    notify("Promotional banner created.");
    await onReload();
  }

  async function toggleBanner(b: BannerRow) {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, isActive: !b.isActive }),
    });
    notify("Banner visibility updated.");
    await onReload();
  }

  async function delBanner(id: string) {
    await fetch(`/api/admin/banners?id=${id}`, { method: "DELETE" });
    notify("Banner deleted.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createBanner} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-3 gap-3 items-end">
        <div><label className="text-xs font-semibold">Banner Title *</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Subtitle *</label><input required value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">CTA Link</label><input value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">CTA Button Label</label><input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Image URL</label><input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={INPUT_CLS} /></div>
        <div>
          <label className="text-xs font-semibold">Theme</label>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={INPUT_CLS}>
            <option value="obsidian">Midnight Black & Gold</option>
            <option value="gold">Champagne Gold</option>
            <option value="ivory">Warm Ivory</option>
          </select>
        </div>
        <button type="submit" className={BTN_GOLD}>+ Add Promo Banner</button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img src={b.imageUrl} alt={b.title} loading="lazy" className="w-14 h-14 rounded-lg object-cover border border-[#E8E2D8]" />
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#171717] truncate">{b.title}</p>
                <p className="text-xs text-[#777777] truncate">{b.subtitle}</p>
                <p className="text-[11px] font-mono text-[#C6A15B]">{b.ctaText} &rarr; {b.ctaLink}</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <button type="button" onClick={() => toggleBanner(b)} className={BTN_OUTLINE}>{b.isActive ? "Active" : "Paused"}</button>
              <button type="button" onClick={() => delBanner(b.id)} className="text-xs text-rose-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotificationsAndSupportPanel({
  notifications,
  support,
  onReload,
  notify,
}: {
  notifications: NotificationRow[];
  support: SupportPayload | null;
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  async function markAllRead() {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    notify("All notifications marked read.");
    await onReload();
  }

  async function resolveTicket(id: string) {
    await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "RESOLVED" }),
    });
    notify("Support ticket marked resolved.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E8E2D8] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#171717] flex items-center gap-2"><Bell className="w-4 h-4 text-[#C6A15B]" /> System & Order Notifications</h3>
          <button type="button" onClick={markAllRead} className={BTN_OUTLINE}>Mark All Read</button>
        </div>
        {notifications.length === 0 ? (
          <p className="text-xs text-[#777777]">No notifications yet.</p>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div key={n.id} className={`p-3 rounded-lg border text-xs flex justify-between items-center ${n.isRead ? "bg-[#F7F4ED]/50 border-[#E8E2D8]" : "bg-[#FFFBEB] border-[#C6A15B]"}`}>
                <div>
                  <p className="font-bold text-[#171717]">{n.title}</p>
                  <p className="text-[#242424]">{n.message}</p>
                </div>
                <span className="text-[11px] text-[#777777] shrink-0">{new Date(n.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {support && (
        <div className="bg-white rounded-xl border border-[#E8E2D8] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#171717] flex items-center gap-2"><MessageSquare className="w-4 h-4 text-[#C6A15B]" /> Customer Contact Messages ({support.messages.length}) & Newsletter ({support.subscribers.length})</h3>
          {support.messages.length === 0 ? (
            <p className="text-xs text-[#777777]">No contact messages received yet.</p>
          ) : (
            <div className="space-y-2">
              {support.messages.map((m) => (
                <div key={m.id} className="p-3 rounded-lg border border-[#E8E2D8] text-xs flex justify-between gap-3">
                  <div>
                    <p className="font-bold">{m.subject} <span className="font-normal text-[#777777]">({m.name} &bull; {m.email})</span></p>
                    <p className="text-[#242424] mt-1">{m.message}</p>
                  </div>
                  <div className="shrink-0">
                    {m.status !== "RESOLVED" ? (
                      <button type="button" onClick={() => resolveTicket(m.id)} className={BTN_OUTLINE}>Resolve</button>
                    ) : (
                      <span className="text-emerald-700 font-bold">Resolved</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function StaffPanel({
  staffList,
  onReload,
  notify,
}: {
  staffList: StaffRow[];
  onReload: () => Promise<void>;
  notify: (msg: string, isErr?: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("PRODUCT_MANAGER");

  async function addStaff(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Failed to add staff", true);
    setName("");
    setEmail("");
    setPassword("");
    notify("Staff member created.");
    await onReload();
  }

  async function updateRole(id: string, nextRole: string) {
    const res = await fetch("/api/admin/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: nextRole }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Update failed", true);
    notify("Staff role updated.");
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addStaff} className="bg-white rounded-xl border border-[#E8E2D8] p-4 grid sm:grid-cols-5 gap-3 items-end">
        <div><label className="text-xs font-semibold">Full Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Email *</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">Password (8+ chars) *</label><input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-xs font-semibold">RBAC Role</label><select value={role} onChange={(e) => setRole(e.target.value)} className={INPUT_CLS}>{STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
        <button type="submit" className={BTN_GOLD}><span className="inline-flex items-center gap-1"><UserPlus className="w-3.5 h-3.5" /> Add Staff</span></button>
      </form>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr><th className="p-3">Staff Member</th><th className="p-3">Email</th><th className="p-3">Assigned Role</th><th className="p-3">Created</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {staffList.map((s) => (
              <tr key={s.id}>
                <td className="p-3 font-bold text-[#171717]">{s.name}</td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">
                  <select value={s.role} onChange={(e) => updateRole(s.id, e.target.value)} className={`${INPUT_CLS} !w-auto text-xs`}>
                    {STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="p-3 text-[#777777]">{new Date(s.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StoreSettingsAndContentPanel({
  mode,
  settings,
  onSave,
}: {
  mode: "content" | "settings";
  settings: Record<string, string>;
  onSave: (next: Record<string, string>) => Promise<void>;
}) {
  const [form, setForm] = useState<Record<string, string>>(settings);

  const fields =
    mode === "content"
      ? [
          { key: "announcement_bar_text", label: "Top Announcement Bar Text" },
          { key: "hero_headline", label: "Hero Headline" },
          { key: "hero_subtitle", label: "Hero Subtitle / Description" },
          { key: "about_story", label: "About MelodyMart Story" },
          { key: "footer_tagline", label: "Footer About Tagline" },
        ]
      : [
          { key: "store_name", label: "Store Name" },
          { key: "store_tagline", label: "Store Tagline" },
          { key: "contact_phone", label: "Support Phone (+880...)" },
          { key: "contact_email", label: "Support Email" },
          { key: "store_address", label: "Showroom / Office Address" },
          { key: "currency_symbol", label: "Currency Symbol (BDT / ৳)" },
          { key: "free_shipping_threshold", label: "Default Free Shipping Threshold (BDT)" },
          { key: "low_stock_alert_default", label: "Default Low Stock Threshold" },
        ];

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
        className="bg-white rounded-xl border border-[#E8E2D8] p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#E8E2D8] pb-3">
          <h3 className="text-base font-bold text-[#171717]">
            {mode === "content" ? "Website Content & Copy Editor" : "General Store Configuration"}
          </h3>
          {mode === "settings" && (
            <Link href="/account" className="text-xs font-bold text-[#C6A15B] hover:underline">
              Change My Admin Email / Password &rarr;
            </Link>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key} className={f.key.includes("story") || f.key.includes("subtitle") ? "sm:col-span-2" : ""}>
              <label className="text-xs font-semibold text-[#242424]">{f.label}</label>
              <input
                value={form[f.key] ?? settings[f.key] ?? ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <button type="submit" className={BTN_GOLD}>Save Changes to Database</button>
        </div>
      </form>
    </div>
  );
}

export function SecurityAuditPanel({ audit }: { audit: AuditPayload | null }) {
  if (!audit) return <p className="text-sm text-[#777777]">Loading security telemetry...</p>;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-3">
        {Object.entries(audit.securityStatus).map(([k, v]) => (
          <div key={k} className="bg-white rounded-xl border border-[#E8E2D8] p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase text-[#777777] font-semibold">{k}</p>
              <p className="text-xs font-bold text-[#171717] mt-1">{String(v)}</p>
            </div>
            {v === true ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <ShieldCheck className="w-5 h-5 text-[#C6A15B]" />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E8E2D8] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#171717] text-[#C6A15B]">
            <tr><th className="p-3">Time</th><th className="p-3">Admin Email</th><th className="p-3">Role</th><th className="p-3">Action</th><th className="p-3">Entity</th><th className="p-3">Details</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F7F4ED]">
            {audit.logs.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-[#777777]">No audit actions recorded yet.</td></tr>
            ) : (
              audit.logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 text-[#777777] whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="p-3 font-semibold">{l.adminEmail}</td>
                  <td className="p-3 font-mono text-[11px]">{l.adminRole}</td>
                  <td className="p-3 font-bold text-[#171717]">{l.action}</td>
                  <td className="p-3">{l.entityType}</td>
                  <td className="p-3 text-[#777777]">{l.details || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
