import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-950 p-6">
      <div className="w-full max-w-sm rounded-(--radius-card) bg-surface p-8 shadow-(--shadow-card)">
        <div className="mb-6">
          <div className="text-sm font-semibold tracking-wide">
            JK CHOUDHARY
          </div>
          <div className="text-xs font-semibold tracking-[0.3em] text-gold-600">
            FINANCES
          </div>
        </div>
        <h1 className="mb-4 text-lg font-semibold">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
