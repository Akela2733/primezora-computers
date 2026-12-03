"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Eye,
  EyeOff,
  Headphones,
  LockKeyhole,
  Mail,
  Monitor,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

const CUSTOMER_KEY = "primezora-demo-customer";

type CustomerProfile = {
  name: string;
  email: string;
};

type CustomerAuthProps = {
  mode: "login" | "register" | "forgot" | "reset";
  initialEmail?: string;
  verified?: boolean;
};

const authCopy = {
  login: {
    eyebrow: "YOUR PRIMEZORA ACCOUNT",
    title: "Good to have you back.",
    description:
      "Sign in to view your saved products and manage your account details.",
    button: "Sign in to your account",
  },
  register: {
    eyebrow: "JOIN PRIMEZORA",
    title: "Make it yours.",
    description:
      "Create an account to keep your wishlist and account details together.",
    button: "Create my account",
  },
  forgot: {
    eyebrow: "ACCOUNT RECOVERY",
    title: "Let’s get you back in.",
    description:
      "Enter the email address for your account and we’ll send you a password reset link.",
    button: "Send reset link",
  },
  reset: {
    eyebrow: "CHOOSE A NEW PASSWORD",
    title: "Secure your account.",
    description:
      "Choose a new password. Use at least 8 characters and confirm it below.",
    button: "Update password",
  },
} as const;

export function CustomerAuth({
  mode,
  initialEmail = "",
  verified = false,
}: CustomerAuthProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    verified ? "Your email is verified. Sign in to continue." : ""
  );
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(mode !== "reset");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";
  const copy = authCopy[mode];
  const passwordMismatch =
    isRegister &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  useEffect(() => {
    if (!isReset) return;

    let active = true;
    let unsubscribe = () => {};
    void Promise.resolve()
      .then(async () => {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) setRecoveryReady(Boolean(session));
        });
        unsubscribe = () => subscription.unsubscribe();
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (sessionError) {
          console.error("Could not validate password reset session:", sessionError);
          setError(
            "This reset link is invalid or has expired. Request a new one to continue."
          );
          setRecoveryReady(false);
          return;
        }
        setRecoveryReady(Boolean(data.session));
        if (!data.session) {
          setError(
            "This reset link is invalid or has expired. Request a new one to continue."
          );
        }
      })
      .catch((clientError: unknown) => {
        console.error("Could not validate password reset session:", clientError);
        if (active) {
          setError("Password recovery is not available right now.");
          setRecoveryReady(false);
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isReset]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if ((isRegister || isReset) && password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if ((isRegister || isReset) && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    if (isReset && !recoveryReady) {
      setError("Request a new password reset link to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();

      if (isForgot) {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/reset-password`,
          });
        if (resetError) throw resetError;
        setNotice(
          "If an account exists for this email, a password reset link will arrive shortly."
        );
        return;
      }

      if (isReset) {
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });
        if (updateError) throw updateError;
        setNotice("Your password has been updated. You can now sign in.");
        setPassword("");
        setConfirmPassword("");
        return;
      }

      if (isRegister) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
            emailRedirectTo: `${window.location.origin}/login?verified=1`,
          },
        });
        if (signUpError) throw signUpError;

        if (!data.session) {
          setNotice(
            "Your account is ready. Check your email to confirm your address before signing in."
          );
          setPassword("");
          setConfirmPassword("");
          return;
        }

        saveCustomerProfile({
          name: name.trim(),
          email: email.trim(),
        });
        router.push("/account");
        return;
      }

      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
      if (signInError) throw signInError;

      const profileName =
        typeof data.user.user_metadata.name === "string"
          ? data.user.user_metadata.name
          : "";
      saveCustomerProfile({
        name: profileName,
        email: data.user.email ?? email.trim(),
      });
      router.push("/account");
    } catch (authError) {
      console.error("Customer authentication request failed:", authError);
      const message =
        authError instanceof Error ? authError.message.toLowerCase() : "";
      if (message.includes("invalid login credentials")) {
        setError("That email and password combination wasn’t recognized.");
      } else if (message.includes("already registered")) {
        setError("An account already uses this email. Try signing in instead.");
      } else if (
        message.includes("password should be") ||
        message.includes("password must")
      ) {
        setError("Choose a stronger password with at least 8 characters.");
      } else if (message.includes("not configured")) {
        setError("Account access is not available right now. Please try later.");
      } else {
        setError("We couldn't complete your request. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      data-page="customer-auth"
      className="relative min-h-svh overflow-x-hidden bg-[#050606] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(249,115,22,0.12),transparent_38%),radial-gradient(ellipse_at_15%_90%,rgba(249,115,22,0.07),transparent_32%)]"
      />
      <div className="relative mx-auto grid min-h-svh max-w-[1600px] lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden min-h-svh overflow-hidden p-8 lg:flex lg:flex-col xl:p-12">
          <Image
            src="/banners/build%20your%20pc.png"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 0vw"
            className="object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,6,0.3)_0%,rgba(5,6,6,0.16)_34%,#050606_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,6,0.58),transparent_80%)]" />
          <Link
            href="/"
            aria-label="Primezora home"
            className="relative z-10 inline-flex w-fit items-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
          >
            <Image
              src="/primezora%20new%20logo.png"
              alt="Primezora"
              width={190}
              height={78}
              priority
              className="h-auto w-44 object-contain"
            />
          </Link>

          <div className="relative z-10 mt-auto max-w-xl pb-3">
            <div className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-orange-300">
              <span className="h-px w-8 bg-orange-400" />
              Built for your next level
            </div>
            <h2 className="font-display text-4xl font-black uppercase leading-[1.12] tracking-tight text-white xl:text-5xl">
              Gear up.
              <br />
              <span className="text-orange-400">Play without limits.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/65">
              Find the components, peripherals, and upgrades that bring your
              ideal setup to life.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <FeaturePill icon={<Cpu size={13} />} label="PC components" />
              <FeaturePill icon={<Monitor size={13} />} label="Gaming gear" />
              <FeaturePill icon={<Headphones size={13} />} label="Accessories" />
            </div>
            <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-5 text-xs text-white/45">
              <ShieldCheck size={16} className="text-orange-300" />
              <span>One place for your Primezora shopping profile</span>
            </div>
          </div>
        </aside>

        <section className="flex min-h-svh flex-col px-5 py-3 sm:px-10 sm:py-4 lg:px-12 xl:px-20">
          <header className="flex items-center justify-between gap-4 lg:justify-end">
            <Link
              href="/"
              aria-label="Primezora home"
              className="inline-flex lg:hidden"
            >
              <Image
                src="/primezora%20new%20logo.png"
                alt="Primezora"
                width={160}
                height={66}
                priority
                className="h-auto w-36 object-contain"
              />
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/65 transition hover:border-orange-400/40 hover:text-white"
            >
              <ArrowLeft size={13} />
              Back to shop
            </Link>
          </header>

          <div className="flex w-full flex-1 items-center justify-center py-3 lg:py-5">
            <div className="w-full max-w-[440px]">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-400/[0.08] text-orange-300">
                  {isForgot || isReset ? (
                    <Mail size={19} />
                  ) : isRegister ? (
                    <Sparkles size={19} />
                  ) : (
                    <UserRound size={19} />
                  )}
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-orange-300">
                    {copy.eyebrow}
                  </p>
                  <p className="mt-1 text-[10px] text-white/40">
                    Welcome to Primezora Technologies
                  </p>
                </div>
              </div>

              <h1 className="font-display text-[1.75rem] font-bold leading-tight tracking-[-0.04em] text-white sm:text-[2.2rem]">
                {copy.title}
              </h1>
              <p className="mt-2 max-w-md text-xs leading-5 text-white/55 sm:text-sm">
                {copy.description}
              </p>

              {!isForgot && !isReset && (
                <div className="mt-4 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-1">
                  <Link
                    href="/login"
                    aria-current={mode === "login" ? "page" : undefined}
                    className={`flex min-h-9 items-center justify-center rounded-lg text-xs font-semibold transition ${
                      mode === "login"
                        ? "bg-white/[0.08] text-white shadow-sm"
                        : "text-white/45 hover:text-white/80"
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    aria-current={isRegister ? "page" : undefined}
                    className={`flex min-h-9 items-center justify-center rounded-lg text-xs font-semibold transition ${
                      isRegister
                        ? "bg-white/[0.08] text-white shadow-sm"
                        : "text-white/45 hover:text-white/80"
                    }`}
                  >
                    Create account
                  </Link>
                </div>
              )}

              {isReset && !recoveryReady ? (
                <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.025] p-3">
                  <p role="status" className="text-sm text-white/65">
                    Checking your password reset link…
                  </p>
                  {error && (
                    <p role="alert" className="mt-3 text-xs leading-5 text-red-300">
                      {error}
                    </p>
                  )}
                  {error && (
                    <Link
                      href="/forgot-password"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-orange-300 hover:text-orange-200"
                    >
                      Request another reset link <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                  {(isRegister || isReset) && (
                    <label className="block text-xs font-medium text-white/75">
                      {isReset ? "New password" : "Full name"}
                      {isReset ? (
                        <PasswordInput
                          id="new-password"
                          name="password"
                          value={password}
                          onChange={setPassword}
                          visible={showPassword}
                          onToggleVisible={() =>
                            setShowPassword((visible) => !visible)
                          }
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                        />
                      ) : (
                        <span className="relative mt-2 block">
                          <UserRound
                            size={16}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                          />
                          <input
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            minLength={2}
                            maxLength={80}
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Your name"
                            className="h-11 w-full rounded-lg border border-white/10 bg-[#0b0d0d] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-orange-400/60 focus:ring-4 focus:ring-orange-400/[0.08]"
                          />
                        </span>
                      )}
                    </label>
                  )}

                  {(mode === "login" || isRegister || isForgot) && (
                    <label className="block text-xs font-medium text-white/75">
                      Email address
                      <span className="relative mt-2 block">
                        <Mail
                          size={16}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                        />
                        <input
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          maxLength={254}
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                          className="h-11 w-full rounded-lg border border-white/10 bg-[#0b0d0d] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-orange-400/60 focus:ring-4 focus:ring-orange-400/[0.08]"
                        />
                      </span>
                    </label>
                  )}

                  {(mode === "login" || isRegister) && (
                    <label className="block text-xs font-medium text-white/75">
                      Password
                      <PasswordInput
                        id="password"
                        name="password"
                        value={password}
                        onChange={setPassword}
                        visible={showPassword}
                        onToggleVisible={() =>
                          setShowPassword((visible) => !visible)
                        }
                        autoComplete={
                          isRegister ? "new-password" : "current-password"
                        }
                        placeholder={
                          isRegister ? "Create a password" : "Enter your password"
                        }
                      />
                      {isRegister && (
                        <span className="mt-1 block text-[10px] text-white/40">
                          Use at least 8 characters.
                        </span>
                      )}
                    </label>
                  )}

                  {(isRegister || isReset) && (
                    <label className="block text-xs font-medium text-white/75">
                      Confirm password
                      <PasswordInput
                        id="confirm-password"
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={setConfirmPassword}
                        visible={showConfirmPassword}
                        onToggleVisible={() =>
                          setShowConfirmPassword((visible) => !visible)
                        }
                        autoComplete="new-password"
                        placeholder="Enter your password again"
                      />
                      {passwordMismatch && (
                        <span className="mt-2 block text-[10px] text-red-300">
                          Passwords do not match.
                        </span>
                      )}
                    </label>
                  )}

                  {notice && (
                    <p
                      role="status"
                      className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-xs leading-5 text-emerald-200"
                    >
                      {notice}
                    </p>
                  )}
                  {error && (
                    <p role="alert" className="text-xs leading-5 text-red-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      (isRegister &&
                        (passwordMismatch ||
                          password.length < 8 ||
                          confirmPassword.length === 0)) ||
                      (isReset &&
                        (password.length < 8 ||
                          passwordMismatch ||
                          confirmPassword.length === 0))
                    }
                    className="group inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-lg bg-orange-500 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#111] shadow-[0_8px_28px_rgba(249,115,22,0.16)] transition hover:-translate-y-0.5 hover:bg-orange-400 hover:shadow-[0_12px_34px_rgba(249,115,22,0.23)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {isSubmitting ? "Please wait…" : copy.button}
                    {!isSubmitting && (
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    )}
                  </button>
                </form>
              )}

              {mode === "login" && (
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-[11px] text-white/40">
                    Secure email and password sign-in
                  </span>
                  <Link
                    href="/forgot-password"
                    className="shrink-0 text-xs font-medium text-orange-300 transition hover:text-orange-200"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}

              {(isForgot || isReset) && (
                <Link
                  href="/login"
                  className="mt-3 flex items-center justify-center gap-2 text-xs text-white/55 transition hover:text-white"
                >
                  <ArrowLeft size={13} />
                  Return to sign in
                </Link>
              )}

              {isReset && notice && (
                <Link
                  href="/login"
                  className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-orange-300 hover:text-orange-200"
                >
                  Sign in with your new password <ArrowRight size={13} />
                </Link>
              )}

              {!isForgot && !isReset && (
                <div className="mt-4 border-t border-white/[0.08] pt-3 text-center">
                  <p className="text-xs text-white/45">
                    {isRegister
                      ? "Already have an account?"
                      : "New to Primezora?"}{" "}
                    <Link
                      href={isRegister ? "/login" : "/register"}
                      className="font-semibold text-white/80 transition hover:text-orange-300"
                    >
                      {isRegister ? "Sign in" : "Create an account"}
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3 text-[10px] text-white/35">
            <span>© {new Date().getFullYear()} Primezora Technologies</span>
            <Link
              href="/contact"
              className="transition hover:text-orange-300"
            >
              Need help? Contact us
            </Link>
          </footer>
        </section>
      </div>
    </main>
  );
}

function PasswordInput({
  id,
  name,
  value,
  onChange,
  visible,
  onToggleVisible,
  autoComplete,
  placeholder,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  autoComplete: string;
  placeholder: string;
}) {
  const VisibilityIcon = visible ? EyeOff : Eye;

  return (
    <span className="relative mt-2 block">
      <LockKeyhole
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
      />
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={8}
        maxLength={128}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-lg border border-white/10 bg-[#0b0d0d] pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-orange-400/60 focus:ring-4 focus:ring-orange-400/[0.08]"
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={id}
        onClick={onToggleVisible}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-white/40 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
      >
        <VisibilityIcon size={16} />
      </button>
    </span>
  );
}

function saveCustomerProfile(profile: CustomerProfile) {
  try {
    window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Could not cache the customer profile:", error);
  }
}

function FeaturePill({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-2 text-[10px] font-medium text-white/75 backdrop-blur-md">
      <span className="text-orange-300">{icon}</span>
      {label}
    </span>
  );
}
