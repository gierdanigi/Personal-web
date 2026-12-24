import { ResetOnNavigate } from "@/components/admin/ResetOnNavigate";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "../PageHeader";
import { PasswordForm } from "./PasswordForm";

export const instant = false;

export default async function AccountPage() {
  const { user } = await requireAdmin();

  return (
    <>
      <PageHeader title="비밀번호" description="관리자 로그인 비밀번호를 바꿔요." />
      <ResetOnNavigate>
        <PasswordForm email={user.email ?? ""} />
      </ResetOnNavigate>
    </>
  );
}
