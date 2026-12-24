import type { Metadata } from "next";
import Link from "next/link";
import { ResetOnNavigate } from "@/components/admin/ResetOnNavigate";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = {
  title: "비밀번호 재설정",
  robots: { index: false, follow: false },
};

export default function ResetPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="card w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-bold">비밀번호 재설정</h1>
        <ResetOnNavigate>
          <ResetForm />
        </ResetOnNavigate>
        <Link href="/admin/login" className="mt-4 block text-center text-sm text-muted hover:text-foreground">
          로그인으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
