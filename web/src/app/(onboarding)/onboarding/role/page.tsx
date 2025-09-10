"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type RoleRaw = "student" | "Institute_owner";

export default function RoleSelectAndProfile() {
  const router = useRouter();
  const sp = useSearchParams();
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";

  // ---- role & session
  const [role, setRole] = useState<RoleRaw | null>(null);
  const [displayName, setDisplayName] = useState<string>("");
  const [checkingSession, setCheckingSession] = useState(true); // new: gate UI until we know if user is already registered

  // ---- step logic
  const [step, setStep] = useState<1 | 2>(1);

  // ---- fields
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [instituteName, setInstituteName] = useState("");

  // ---- UI
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const isOwner = role === "Institute_owner";

  // Preselect from query (?prefRole=student|institute_owner)
  useEffect(() => {
    const pref = sp.get("prefRole");
    if (pref === "student") setRole("student");
    if (pref === "institute_owner" || pref === "Institute_owner") setRole("Institute_owner");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  // NEW: Check session; if role already set, redirect to dashboards. Also prefill name.
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/auth/me`, { credentials: "include" });
        if (!r.ok) return setCheckingSession(false);
        const { user } = await r.json();

        // already registered? -> bounce to dashboards
        if (user?.role === "institute_owner") {
          router.replace("/institute/dashboard");
          return;
        }
        if (user?.role === "student") {
          router.replace("/student/dashboard");
          return;
        }

        // not registered yet → prefill name for the inline form
        const n = (user?.name as string) || "";
        setDisplayName(n);
        if (!fullName) setFullName(n);
      } catch {
        // ignore; show page
      } finally {
        setCheckingSession(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, router]);

  const subtitle = useMemo(
    () =>
      step === 1
        ? "Complete your registration by choosing your role."
        : isOwner
        ? "Tell us a bit about you and your institute."
        : "Tell us a bit about you.",
    [step, isOwner]
  );

  const RoleCard = ({
    selected,
    tone,
    title,
    description,
    onClick,
    icon,
  }: {
    selected: boolean;
    tone: "indigo" | "emerald";
    title: string;
    description: string;
    onClick: () => void;
    icon: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition",
        selected
          ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
          : "border-slate-200 hover:bg-slate-50",
      ].join(" ")}
    >
      <div
        className={[
          "mt-0.5 flex h-12 w-12 items-center justify-center rounded-xl",
          tone === "indigo" ? "bg-indigo-50 text-indigo-600" : "bg-emerald-50 text-emerald-600",
        ].join(" ")}
      >
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-[15px] font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      {selected && (
        <svg viewBox="0 0 24 24" className="mt-1 h-6 w-6 text-emerald-600">
          <path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
        </svg>
      )}
    </button>
  );

  async function onContinueRole() {
    setErr(null);
    if (!role) return setErr("Please choose a role to continue.");
    setBusy(true);
    try {
      const res = await fetch(`${api}/auth/role`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || "Could not set role");
      }
      setStep(2); // reveal inline form
    } catch (e: any) {
      setErr(e.message || "Could not set role");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (isOwner) {
      if (!mobile.trim() || !instituteName.trim()) {
        setErr("Mobile number and Institute name are required.");
        return;
      }
    } else if (!mobile.trim()) {
      setErr("Mobile number is required.");
      return;
    }

    setBusy(true);
    try {
      if (isOwner) {
        const resp = await fetch(`${api}/institute/profile`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            ownerFullName: fullName || undefined,
            ownerMobileNo: mobile,
            instituteName,
          }),
        });
        if (!resp.ok) {
          const j = await resp.json().catch(() => null);
          throw new Error(j?.error || "save_failed");
        }
        router.replace("/institute/dashboard");
      } else {
        const resp = await fetch(`${api}/student/profile`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            fullName: fullName || undefined,
            mobileNo: mobile,
          }),
        });
        if (!resp.ok) {
          const j = await resp.json().catch(() => null);
          throw new Error(j?.error || "save_failed");
        }
        router.replace("/student/dashboard");
      }
    } catch (e: any) {
      setErr(
        e?.message === "missing_fields"
          ? isOwner
            ? "Mobile number and Institute name are required."
            : "Mobile number is required."
          : "Could not save your profile."
      );
    } finally {
      setBusy(false);
    }
  }

  // Simple skeleton while checking session to avoid flicker
  if (checkingSession) {
    return (
      <main className="min-h-dvh bg-[radial-gradient(90%_120%_at_0%_0%,#eef2ff_0%,#ffffff_40%,#f7f7fb_100%)]">
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="rounded-3xl border border-slate-200/70 bg-white p-8 shadow-xl shadow-slate-200/50">
            <div className="h-6 w-64 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-4 w-80 animate-pulse rounded bg-slate-100" />
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[radial-gradient(90%_120%_at_0%_0%,#eef2ff_0%,#ffffff_40%,#f7f7fb_100%)]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
        <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {displayName ? `Welcome, ${displayName}!` : "Welcome!"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {step === 1
              ? "Complete your registration by choosing your role."
              : isOwner
              ? "Tell us a bit about you and your institute."
              : "Tell us a bit about you."}
          </p>

          {/* Step 1: role cards */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <RoleCard
              selected={role === "student"}
              tone="indigo"
              title="Student"
              description="Access student dashboard & services."
              onClick={() => setRole("student")}
              icon={
                <svg viewBox="0 0 24 24" className="h-6 w-6">
                  <path
                    fill="currentColor"
                    d="M12 12a5 5 0 1 0-4.999-5A5 5 0 0 0 12 12m0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5"
                  />
                </svg>
              }
            />
            <RoleCard
              selected={role === "Institute_owner"}
              tone="emerald"
              title="Institute"
              description="Manage your institute profile & listings."
              onClick={() => setRole("Institute_owner")}
              icon={
                <svg viewBox="0 0 24 24" className="h-6 w-6">
                  <path
                    fill="currentColor"
                    d="M3 20h18v2H3zm2-2h14V6H5zm2-4h2v2H7zm0-4h2v2H7zm4 4h2v2h-2zm0-4h2v2h-2zm4 4h2v2h-2zm0-4h2v2h-2zM9 2h6v2H9z"
                  />
                </svg>
              }
            />
          </div>

          {/* Continue button (step 1) */}
          {step === 1 && (
            <div className="mt-6">
              {err && <p className="mb-3 text-sm text-red-600">{err}</p>}
              <button
                onClick={onContinueRole}
                disabled={!role || busy}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Saving..." : "Continue"}
              </button>
            </div>
          )}

          {/* Step 2: inline profile fields */}
          {step === 2 && (
            <form
              onSubmit={onSaveProfile}
              className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/40 p-5 transition"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">
                  {isOwner ? "Complete your institute owner profile" : "Complete your student profile"}
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  title="Change role"
                >
                  Change role
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-medium text-slate-600">Full name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    name="fullName"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="Your full name"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Mobile number <span className="text-red-600">*</span>
                  </label>
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    name="mobile"
                    required
                    aria-required="true"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="e.g., 9xxxxxxxxx"
                  />
                </div>

                {isOwner && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Institute name <span className="text-red-600">*</span>
                    </label>
                    <input
                      value={instituteName}
                      onChange={(e) => setInstituteName(e.target.value)}
                      name="instituteName"
                      required
                      aria-required="true"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      placeholder="Your institute name"
                    />
                  </div>
                )}
              </div>

              {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save & Continue"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
