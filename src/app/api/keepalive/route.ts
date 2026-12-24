import { createHash, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Supabase 무료 플랜이 비활성으로 멈추지 않도록 DB를 실제로 조회함.
 * vercel.json의 cron이 하루 1회 호출하고, Vercel이 CRON_SECRET을 Authorization 헤더로 보내 줌.
 */

// 하루 1건보다 여유 있게, 한 번 호출할 때 테이블마다 1행씩 조회
const TABLES = ["works", "projects", "profile", "commission_menu"] as const;

const NO_STORE = { "Cache-Control": "no-store" };
const sha256 = (v: string) => createHash("sha256").update(v).digest();

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  // 비밀값이 없으면 열어 두지 않고 막음
  if (!secret) return false;
  return timingSafeEqual(sha256(request.headers.get("authorization") ?? ""), sha256(`Bearer ${secret}`));
}

export async function GET(request: Request) {
  // 매 요청 실행 (cacheComponents에서는 dynamic = "force-dynamic"을 쓸 수 없어 connection()으로 대신함)
  await connection();

  if (!isAuthorized(request)) {
    if (!process.env.CRON_SECRET) console.error("[keepalive] CRON_SECRET 환경변수가 없어요.");
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error("Supabase 환경변수가 없어요.");

    const results = await Promise.all(TABLES.map((table) => supabase.from(table).select("id").limit(1)));
    results.forEach(({ error }, i) => {
      if (error) throw new Error(`${TABLES[i]} 조회 실패: ${error.message}`);
    });
    return Response.json({ ok: true, at: new Date().toISOString() }, { headers: NO_STORE });
  } catch (e) {
    console.error("[keepalive]", e);
    return Response.json({ ok: false, error: "database unavailable" }, { status: 500, headers: NO_STORE });
  }
}
