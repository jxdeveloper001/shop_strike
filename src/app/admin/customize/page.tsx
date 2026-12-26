"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Palette,
  Plus,
  SlidersHorizontal,
  Trash2,
  Type,
} from "lucide-react";
import {
  DEFAULT_SETTINGS,
  type FooterSettings,
  type HeaderSettings,
  type SiteSettings,
  type ThemeColors,
} from "@/lib/catalog-types";
import { ApiError, apiJson } from "@/components/admin/api";
import { ImageUpload } from "@/components/admin/ImageUpload";
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  EmptyState,
  Field,
  NotAuthorized,
  Toggle,
  useAdminToast,
} from "@/components/admin/ui";

type Tab = "logo" | "theme" | "header" | "footer";
type SettingsKey = "theme" | "logo" | "header" | "footer";

const TABS: { id: Tab; label: string; icon: typeof Palette }[] = [
  { id: "logo", label: "Logo", icon: ImageIcon },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "header", label: "Header", icon: SlidersHorizontal },
  { id: "footer", label: "Footer", icon: Type },
];

const THEME_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "primary", label: "Primary Theme Color" },
  { key: "secondary", label: "Secondary Theme Color" },
  { key: "background", label: "Background Color" },
  { key: "surface", label: "Surface / Card Color" },
  { key: "text", label: "Text Color" },
  { key: "secondaryText", label: "Secondary Text Color" },
  { key: "border", label: "Border Color" },
  { key: "button", label: "Button Color" },
  { key: "buttonText", label: "Button Text Color" },
  { key: "buttonHover", label: "Button Hover Color" },
];

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function moveInArray<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const next = [...arr];
  const j = i + dir;
  if (j < 0 || j >= next.length) return next;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

const ICON_LABELS: Record<string, string> = {
  search: "Search",
  cart: "Cart",
  profile: "Profile",
};

export default function AdminCustomizePage() {
  const showToast = useAdminToast();
  const [tab, setTab] = useState<Tab>("logo");
  const [saved, setSaved] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Drafts — edits stay local until Save is pressed.
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeColors>(DEFAULT_SETTINGS.theme);
  const [header, setHeader] = useState<HeaderSettings>(DEFAULT_SETTINGS.header);
  const [footer, setFooter] = useState<FooterSettings>(DEFAULT_SETTINGS.footer);

  const load = useCallback(async () => {
    setLoading(true);
    setForbidden(false);
    setError(null);
    try {
      const d = await apiJson<{ settings: SiteSettings }>("/api/admin/settings");
      setSaved(d.settings);
      setLogoUrl(d.settings.logo.url);
      setTheme(clone(d.settings.theme));
      setHeader(clone(d.settings.header));
      setFooter(clone(d.settings.footer));
    } catch (e) {
      if (e instanceof ApiError && e.isForbidden) setForbidden(true);
      else setError(e instanceof Error ? e.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  function draftValue(key: SettingsKey): unknown {
    if (key === "logo") return { url: logoUrl };
    if (key === "theme") return theme;
    if (key === "header") return header;
    return footer;
  }

  async function saveSection(key: SettingsKey) {
    if (!saved) return;
    setSaving(true);
    try {
      await apiJson("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key, value: draftValue(key) }),
      });
      setSaved({ ...saved, [key]: clone(draftValue(key)) as never });
      showToast("Customization saved. The storefront now uses the new settings.");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save settings.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function restoreSection(key: SettingsKey) {
    setSaving(true);
    try {
      await apiJson(`/api/admin/settings?key=${key}`, { method: "DELETE" });
      await load();
      showToast("Section restored to defaults.");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not restore defaults.", "error");
    } finally {
      setSaving(false);
    }
  }

  function cancelTab(key: SettingsKey) {
    if (!saved) return;
    if (key === "logo") setLogoUrl(saved.logo.url);
    if (key === "theme") setTheme(clone(saved.theme));
    if (key === "header") setHeader(clone(saved.header));
    if (key === "footer") setFooter(clone(saved.footer));
  }

  if (loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-white ring-1 ring-line" />;
  }
  if (forbidden) return <NotAuthorized onRetry={load} />;
  if (error || !saved) {
    return (
      <EmptyState
        icon={Palette}
        title="Could not load settings"
        text={error ?? "Something went wrong while loading the customization settings."}
        action={<AdminButton onClick={load}>Retry</AdminButton>}
      />
    );
  }

  const tabActions = (key: SettingsKey) => (
    <div className="flex flex-wrap gap-2 border-t border-line pt-5">
      <AdminButton onClick={() => void saveSection(key)} disabled={saving}>
        {saving ? "Saving…" : "Save Changes"}
      </AdminButton>
      <AdminButton variant="ghost" onClick={() => cancelTab(key)} disabled={saving}>
        Cancel Changes
      </AdminButton>
      <AdminButton
        variant="outline"
        onClick={() => void restoreSection(key)}
        disabled={saving}
      >
        Restore Defaults
      </AdminButton>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-line">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                active ? "bg-chocolate text-white shadow-sm" : "text-chocolate/70 hover:bg-cream-deep"
              }`}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
        {tab === "logo" ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-chocolate">
                Logo &amp; Branding
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Upload a new logo — it replaces the logo in the store header.
              </p>
            </div>
            <div className="flex items-center gap-5 rounded-2xl bg-cream px-5 py-6">
              <img
                src={logoUrl ?? "/logo.png"}
                alt="Current store logo"
                className="max-h-16 max-w-56 object-contain"
              />
              <div>
                <p className="text-sm font-semibold text-chocolate">Current logo</p>
                <p className="text-xs text-muted">
                  {logoUrl ? "Custom uploaded logo" : "Default logo (/logo.png)"}
                </p>
              </div>
            </div>
            <Field label="Upload a new logo" hint="PNG with a transparent background works best.">
              <ImageUpload
                folder="logos"
                value={logoUrl ? [logoUrl] : []}
                onChange={(urls) => setLogoUrl(urls[0] ?? null)}
              />
            </Field>
            {logoUrl ? (
              <AdminButton variant="ghost" onClick={() => setLogoUrl(null)}>
                Use default logo
              </AdminButton>
            ) : null}
            {tabActions("logo")}
          </div>
        ) : null}

        {tab === "theme" ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-chocolate">Theme Colors</h2>
              <p className="mt-0.5 text-sm text-muted">
                Pick a color or type a HEX value. The preview below updates live.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {THEME_FIELDS.map((f) => (
                <Field key={f.key} label={f.label}>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(theme[f.key]) ? theme[f.key] : "#3b2314"}
                      onChange={(e) => setTheme({ ...theme, [f.key]: e.target.value })}
                      aria-label={`${f.label} picker`}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
                    />
                    <AdminInput
                      value={theme[f.key]}
                      onChange={(e) => setTheme({ ...theme, [f.key]: e.target.value })}
                      aria-label={`${f.label} HEX value`}
                      className="font-mono uppercase"
                    />
                  </div>
                </Field>
              ))}
            </div>
            {/* Live preview */}
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: theme.background, border: `1px solid ${theme.border}` }}
            >
              <p className="text-xs font-semibold tracking-wide uppercase" style={{ color: theme.secondaryText }}>
                Live preview
              </p>
              <div
                className="mt-3 rounded-xl p-4"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <p className="font-display text-lg font-semibold" style={{ color: theme.text }}>
                  Classic Tan Oxford
                </p>
                <p className="mt-0.5 text-sm" style={{ color: theme.secondaryText }}>
                  Hand-finished full-grain leather
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    style={{ backgroundColor: theme.button, color: theme.buttonText, borderRadius: "14px / 50%" }}
                    className="px-4 py-2 text-sm font-semibold"
                  >
                    Add to Cart
                  </button>
                  <span className="text-sm font-semibold" style={{ color: theme.primary }}>
                    ৳4,850
                  </span>
                </div>
              </div>
            </div>
            {tabActions("theme")}
          </div>
        ) : null}

        {tab === "header" ? (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-chocolate">
                Header Customization
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Reorder, rename or hide the navigation links and header icons.
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-chocolate">Navigation links</h3>
              <div className="space-y-2">
                {header.navLinks.map((link, i) => (
                  <div
                    key={`${link.href}-${i}`}
                    className="flex flex-col gap-2 rounded-2xl bg-cream p-3 sm:flex-row sm:items-center"
                  >
                    <AdminInput
                      value={link.label}
                      onChange={(e) => {
                        const next = [...header.navLinks];
                        next[i] = { ...next[i], label: e.target.value };
                        setHeader({ ...header, navLinks: next });
                      }}
                      placeholder="Label"
                      aria-label="Link label"
                    />
                    <AdminInput
                      value={link.href}
                      onChange={(e) => {
                        const next = [...header.navLinks];
                        next[i] = { ...next[i], href: e.target.value };
                        setHeader({ ...header, navLinks: next });
                      }}
                      placeholder="/shop"
                      aria-label="Link URL"
                    />
                    <div className="flex items-center gap-1.5">
                      <Toggle
                        checked={link.enabled}
                        label={`Show ${link.label} link`}
                        onChange={(v) => {
                          const next = [...header.navLinks];
                          next[i] = { ...next[i], enabled: v };
                          setHeader({ ...header, navLinks: next });
                        }}
                      />
                      <button
                        type="button"
                        aria-label="Move link up"
                        disabled={i === 0}
                        onClick={() => setHeader({ ...header, navLinks: moveInArray(header.navLinks, i, -1) })}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-white disabled:opacity-30"
                      >
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move link down"
                        disabled={i === header.navLinks.length - 1}
                        onClick={() => setHeader({ ...header, navLinks: moveInArray(header.navLinks, i, 1) })}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-white disabled:opacity-30"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove link"
                        onClick={() =>
                          setHeader({ ...header, navLinks: header.navLinks.filter((_, idx) => idx !== i) })
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-[#A33327]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <AdminButton
                variant="ghost"
                className="mt-3"
                onClick={() =>
                  setHeader({
                    ...header,
                    navLinks: [...header.navLinks, { label: "New Link", href: "/shop", enabled: true }],
                  })
                }
              >
                <Plus className="h-4 w-4" /> Add link
              </AdminButton>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-chocolate">Header icons</h3>
              <div className="space-y-2">
                {header.icons.map((icon, i) => (
                  <div
                    key={icon.id}
                    className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3"
                  >
                    <span className="flex-1 text-sm font-medium text-chocolate">
                      {ICON_LABELS[icon.id] ?? icon.id}
                    </span>
                    <Toggle
                      checked={icon.enabled}
                      label={`Show ${ICON_LABELS[icon.id] ?? icon.id} icon`}
                      onChange={(v) => {
                        const next = [...header.icons];
                        next[i] = { ...next[i], enabled: v };
                        setHeader({ ...header, icons: next });
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Move icon up"
                      disabled={i === 0}
                      onClick={() => setHeader({ ...header, icons: moveInArray(header.icons, i, -1) })}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-white disabled:opacity-30"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move icon down"
                      disabled={i === header.icons.length - 1}
                      onClick={() => setHeader({ ...header, icons: moveInArray(header.icons, i, 1) })}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-white disabled:opacity-30"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {tabActions("header")}
          </div>
        ) : null}

        {tab === "footer" ? (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-chocolate">
                Footer Customization
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Edit the footer text, links and contact details shown at the bottom of the store.
              </p>
            </div>
            <Field label="Tagline">
              <AdminTextarea
                rows={2}
                value={footer.tagline}
                onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
              />
            </Field>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-chocolate">Footer sections</h3>
              <div className="space-y-2">
                {(
                  [
                    ["brand", "Brand (logo + tagline)"],
                    ["quickLinks", "Quick links"],
                    ["contact", "Contact"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3">
                    <span className="flex-1 text-sm font-medium text-chocolate">{label}</span>
                    <Toggle
                      checked={footer.sections[key]}
                      label={`Show ${label} section`}
                      onChange={(v) =>
                        setFooter({ ...footer, sections: { ...footer.sections, [key]: v } })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-chocolate">Quick links</h3>
              <div className="space-y-2">
                {footer.quickLinks.map((link, i) => (
                  <div
                    key={`${link.href}-${i}`}
                    className="flex flex-col gap-2 rounded-2xl bg-cream p-3 sm:flex-row sm:items-center"
                  >
                    <AdminInput
                      value={link.label}
                      onChange={(e) => {
                        const next = [...footer.quickLinks];
                        next[i] = { ...next[i], label: e.target.value };
                        setFooter({ ...footer, quickLinks: next });
                      }}
                      placeholder="Label"
                      aria-label="Link label"
                    />
                    <AdminInput
                      value={link.href}
                      onChange={(e) => {
                        const next = [...footer.quickLinks];
                        next[i] = { ...next[i], href: e.target.value };
                        setFooter({ ...footer, quickLinks: next });
                      }}
                      placeholder="/shop"
                      aria-label="Link URL"
                    />
                    <button
                      type="button"
                      aria-label="Remove link"
                      onClick={() =>
                        setFooter({ ...footer, quickLinks: footer.quickLinks.filter((_, idx) => idx !== i) })
                      }
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-[#A33327]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <AdminButton
                variant="ghost"
                className="mt-3"
                onClick={() =>
                  setFooter({
                    ...footer,
                    quickLinks: [...footer.quickLinks, { label: "New Link", href: "/shop" }],
                  })
                }
              >
                <Plus className="h-4 w-4" /> Add link
              </AdminButton>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact email">
                <AdminInput
                  value={footer.contactEmail}
                  onChange={(e) => setFooter({ ...footer, contactEmail: e.target.value })}
                />
              </Field>
              <Field label="Location">
                <AdminInput
                  value={footer.contactLocation}
                  onChange={(e) => setFooter({ ...footer, contactLocation: e.target.value })}
                />
              </Field>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-chocolate">Social icons</h3>
              <div className="space-y-2">
                {(["facebook", "instagram"] as const).map((key) => (
                  <div key={key} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3">
                    <span className="flex-1 text-sm font-medium text-chocolate capitalize">{key}</span>
                    <Toggle
                      checked={footer.socials[key]}
                      label={`Show ${key} icon`}
                      onChange={(v) =>
                        setFooter({ ...footer, socials: { ...footer.socials, [key]: v } })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
            {tabActions("footer")}
          </div>
        ) : null}
      </section>
    </div>
  );
}
