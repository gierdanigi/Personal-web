"use client";

import { useRouter } from "next/navigation";
import { Fragment, type ReactNode } from "react";

/**
 * cacheComponents를 켜면 페이지를 떠나도 폼 상태가 숨겨진 채 유지됨(React Activity).
 * 링크로 새로 들어올 때마다 안쪽 상태를 비움. 브라우저 뒤로/앞으로 가기에서는 작성 중이던 내용을 유지함.
 */
export function ResetOnNavigate({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
