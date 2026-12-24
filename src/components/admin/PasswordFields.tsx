"use client";

export const MIN_PASSWORD_LENGTH = 8;

/** 새 비밀번호 검사. 문제가 없으면 null */
export function checkNewPassword(password: string, confirm: string) {
  if (password.length < MIN_PASSWORD_LENGTH) return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 해요.`;
  if (password !== confirm) return "새 비밀번호가 서로 달라요.";
  return null;
}

export function passwordErrorMessage(error: { code?: string; message: string }) {
  if (error.code === "same_password") return "지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.";
  if (error.code === "weak_password") return "비밀번호가 너무 약해요. 더 길거나 복잡하게 입력해 주세요.";
  return `변경하지 못했어요: ${error.message}`;
}

export function PasswordInput({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        className="input"
        type="password"
        required
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
