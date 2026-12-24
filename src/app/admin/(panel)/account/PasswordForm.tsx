"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { checkNewPassword, passwordErrorMessage, PasswordInput } from "@/components/admin/PasswordFields";
import { createClient } from "@/lib/supabase/client";

export function PasswordForm({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function change() {
    const invalid = checkNewPassword(next, confirm);
    if (invalid) return invalid;

    const { auth } = createClient();
    // 로그인된 채 자리를 비운 사이 남이 바꾸지 못하도록 현재 비밀번호를 먼저 확인
    const { error: signInError } = await auth.signInWithPassword({ email, password: current });
    if (signInError) {
      return signInError.status === 400
        ? "현재 비밀번호가 올바르지 않아요."
        : `확인하지 못했어요: ${signInError.message}`;
    }
    const { error: updateError } = await auth.updateUser({ password: next, current_password: current });
    return updateError ? passwordErrorMessage(updateError) : null;
  }

  return (
    <form
      className="card max-w-md space-y-4 p-5 sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setDone(false);
        const message = await change();
        setError(message);
        setPending(false);
        if (!message) {
          setDone(true);
          setCurrent("");
          setNext("");
          setConfirm("");
        }
      }}
    >
      {/* 비밀번호 관리자가 어떤 계정인지 알 수 있도록 */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />
      <PasswordInput label="현재 비밀번호" value={current} onChange={setCurrent} autoComplete="current-password" />
      <PasswordInput label="새 비밀번호" value={next} onChange={setNext} autoComplete="new-password" />
      <PasswordInput label="새 비밀번호 확인" value={confirm} onChange={setConfirm} autoComplete="new-password" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {done && <p className="text-sm text-emerald-600">비밀번호를 바꿨어요.</p>}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        비밀번호 변경
      </button>
    </form>
  );
}
