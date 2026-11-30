"use client";

import Link from "next/link";
import { Notice } from "@advo/ui";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { AdvoLogo } from "@/features/marketing/AdvoLogo";
import { AuthShowcasePanel } from "@/features/auth/AuthShowcasePanel";
import { EmailOtpStep } from "@/features/auth/EmailOtpStep";
import {
  AuthCard,
  Field,
  PasswordInput,
  PasswordStrength,
  TextInput,
  linkAccent,
} from "@/features/auth/auth-ui";
import { LocaleSwitcher } from "@/features/common/LocaleSwitcher";
import { buttonClasses } from "@/features/marketing/ui";
import { dashboardHomeFor } from "@/lib/session";
import { ArrowLeft, Building2, Mail, Phone, UserRound } from "lucide-react";

type Errors = Partial<
  Record<
    "businessName" | "contactName" | "email" | "phone" | "password",
    string
  >
>;

/** Accepts the ways a Tanzanian number is written and returns E.164. */
function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("255")) return `+${digits.slice(0, 12)}`;
  if (digits.startsWith("0")) return `+255${digits.slice(1, 10)}`;
  if (digits.length === 9) return `+255${digits}`;
  return raw.trim();
}

export default function AdvertiserRegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "+255",
    password: "",
    acceptTerms: false,
  });
  const [otp, setOtp] = useState<{ email: string; token: string } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const verified = otp?.email === form.email.trim().toLowerCase();

  useEffect(() => {
    let cancelled = false;
    void api
      .me()
      .then(({ user }) => {
        if (!cancelled) router.replace(dashboardHomeFor(user));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [router]);

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    const next: Errors = {};
    if (form.businessName.trim().length < 2)
      next.businessName = t("advertiser.signup.error.business");
    if (form.contactName.trim().length < 2)
      next.contactName = t("advertiser.signup.error.contact");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = t("auth.register.error.email");
    if (!/^\+255\d{9}$/.test(normalizePhone(form.phone)))
      next.phone = t("auth.register.error.phone");
    if (form.password.length < 10)
      next.password = t("auth.register.error.password");
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (!form.acceptTerms) {
      setError(t("advertiser.signup.error.terms"));
      return;
    }
    if (!verified) {
      setError(t("advertiser.signup.error.verify"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      await api.post("/auth/register-advertiser", {
        businessName: form.businessName.trim(),
        contactName: form.contactName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: normalizePhone(form.phone),
        password: form.password,
        verificationToken: otp?.token,
        acceptTerms: true,
      });
      router.push("/login?registered=1");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("advertiser.signup.error.failed"),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-advo-page text-advo-text selection:bg-[#FBA102] selection:text-advo-charcoal">
      <AuthShowcasePanel type="register" />

      <div className="relative flex w-full flex-col justify-between overflow-y-auto p-4 sm:p-8 lg:w-[52%] xl:w-1/2 lg:p-12">
        <div className="relative z-10 hidden items-center justify-between lg:flex">
          <LocaleSwitcher compact showIcon={false} variant="light" />
          <Link
            className="inline-flex items-center gap-1.5 rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold text-advo-muted transition hover:border-advo-border hover:bg-white hover:text-advo-text"
            href="/"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {t("auth.common.backToMainSite")}
          </Link>
        </div>

        <div className="relative z-10 mb-3 flex items-center justify-between lg:hidden">
          <AdvoLogo size="sm" variant="light" />
          <LocaleSwitcher compact showIcon={false} variant="light" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[33rem] flex-1 py-4">
          <AuthCard>
            <div className="mb-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-advo-gold-soft px-3 py-1 text-[11px] font-bold text-[#b15f00]">
                <Building2 className="size-3.5" />
                {t("advertiser.signup.badge")}
              </span>
              <h1 className="mt-3 text-2xl font-black tracking-tight">
                {t("advertiser.signup.title")}
              </h1>
              <p className="mt-1.5 text-sm text-advo-muted">
                {t("advertiser.signup.subtitle")}
              </p>
            </div>

            {error ? (
              <div className="mb-3">
                <Notice tone="danger">{error}</Notice>
              </div>
            ) : null}

            <div className="space-y-4">
              <Field
                error={errors.businessName}
                id="businessName"
                label={t("advertiser.signup.business")}
              >
                <TextInput
                  autoComplete="organization"
                  icon={<Building2 className="size-4" />}
                  id="businessName"
                  onChange={(value) => update("businessName", value)}
                  placeholder={t("advertiser.signup.businessPlaceholder")}
                  value={form.businessName}
                  withIcon
                />
              </Field>

              <Field
                error={errors.contactName}
                id="contactName"
                label={t("advertiser.signup.contact")}
              >
                <TextInput
                  autoComplete="name"
                  icon={<UserRound className="size-4" />}
                  id="contactName"
                  onChange={(value) => update("contactName", value)}
                  placeholder={t("advertiser.signup.contactPlaceholder")}
                  value={form.contactName}
                  withIcon
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  error={errors.email}
                  id="advertiserEmail"
                  label={t("advertiser.signup.email")}
                >
                  <TextInput
                    autoComplete="email"
                    icon={<Mail className="size-4" />}
                    id="advertiserEmail"
                    onChange={(value) => update("email", value)}
                    placeholder="you@business.co.tz"
                    type="email"
                    value={form.email}
                    withIcon
                  />
                </Field>
                <Field
                  error={errors.phone}
                  id="advertiserPhone"
                  label={t("advertiser.signup.phone")}
                >
                  <TextInput
                    autoComplete="tel"
                    icon={<Phone className="size-4" />}
                    id="advertiserPhone"
                    inputMode="tel"
                    onChange={(value) => update("phone", value)}
                    placeholder="+255 712 345 678"
                    value={form.phone}
                    withIcon
                  />
                </Field>
              </div>

              <Field
                error={errors.password}
                hint={t("advertiser.signup.passwordHint")}
                id="advertiserPassword"
                label={t("advertiser.signup.password")}
              >
                <PasswordInput
                  autoComplete="new-password"
                  id="advertiserPassword"
                  onChange={(value) => update("password", value)}
                  value={form.password}
                />
              </Field>
              <PasswordStrength value={form.password} />

              <label className="flex items-start gap-2 text-xs text-advo-muted">
                <input
                  checked={form.acceptTerms}
                  className="mt-0.5 size-4 rounded border-advo-border"
                  onChange={(e) => update("acceptTerms", e.target.checked)}
                  type="checkbox"
                />
                <span>
                  {t("advertiser.signup.termsPrefix")}{" "}
                  <Link className={linkAccent} href="/terms" target="_blank">
                    {t("advertiser.signup.terms")}
                  </Link>{" "}
                  {t("advertiser.signup.termsSuffix")}
                </span>
              </label>

              <EmailOtpStep
                body={t("advertiser.signup.otpBody")}
                email={form.email}
                onVerified={(token, email) => setOtp({ token, email })}
                role="ADVERTISER"
                verified={verified}
              />

              <button
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "w-full",
                })}
                disabled={pending}
                onClick={() => void submit()}
                type="button"
              >
                {pending
                  ? t("advertiser.signup.submitting")
                  : t("advertiser.signup.submit")}
              </button>
            </div>

            <p className="mt-5 text-center text-xs text-advo-muted">
              {t("advertiser.signup.haveAccount")}{" "}
              <Link className={linkAccent} href="/login">
                {t("advertiser.signup.signIn")}
              </Link>
            </p>
          </AuthCard>
        </div>
      </div>
    </div>
  );
}
