"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { checkNewPassword, passwordErrorMessage, PasswordInput } from "@/components/admin/PasswordFields";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Step = "loading" | "request" | "sent" | "update";

/** 메일 요청 → 메일 링크(?code=...)로 돌아옴 → 새 비밀번호 입력 */
export function ResetForm() {
  const [step, setStep] = useState<Step>("loading");
  const [email, setEmail] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      const url = new URL(window.location.href);
      const fromMail = /[?&#](code|error|error_code)=/.test(url.search + url.hash);
      // 클라이언트가 주소의 code를 세션으로 바꿀 때까지 getSession()이 기다려 줌
      const session = fromMail && isSupabaseConfigured ? (await createClient().auth.getSession()).data.session : null;
      if (!active) return;
      if (fromMail && !session) {
        setError("링크가 만료됐거나, 메일을 요청한 브라우저와 다른 브라우저에서 열었어요. 다시 요청해 주세요.");
      }
      setStep(session ? "update" : "request");
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function requestMail() {
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/login/reset`,
    });
    if (error) {
      setError(
        error.code === "over_email_send_rate_limit"
          ? "메일을 너무 자주 요청했어요. 한 시간쯤 뒤에 다시 시도해 주세요."
          : `메일을 보내지 못했어요: ${error.message}`,
      );
      return;
    }
    setStep("sent");
  }

  async function updatePassword() {
    const invalid = checkNewPassword(next, confirm);
    if (invalid) return setError(invalid);
    const { error } = await createClient().auth.updateUser({ password: next });
    if (error) return setError(passwordErrorMessage(error));
    // 입력한 비밀번호가 화면 상태에 남지 않도록 전체 새로고침으로 이동
    window.location.replace("/admin");
  }

  if (step === "loading") return <Loader2 className="mx-auto mt-6 size-5 animate-spin text-muted" />;
  if (step === "sent") {
    return (
      <p className="mt-6 rounded-xl bg-soft p-3 text-sm">
        등록된 이메일이면 재설정 메일이 가요. <b>지금 이 브라우저에서</b> 메일의 링크를 열어 주세요.
      </p>
    );
  }

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        await (step === "update" ? updatePassword() : requestMail());
        setPending(false);
      }}
    >
      {step === "update" ? (
        <>
          <PasswordInput label="새 비밀번호" value={next} onChange={setNext} autoComplete="new-password" />
          <PasswordInput label="새 비밀번호 확인" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        </>
      ) : (
        <label className="block">
          <span className="label">관리자 이메일</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={pending || !isSupabaseConfigured}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {step === "update" ? "비밀번호 변경" : "재설정 메일 받기"}
      </button>
    </form>
  );
}
