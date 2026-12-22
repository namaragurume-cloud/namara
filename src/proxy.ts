import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/**
 * 管理画面の保護。SLE_ADMIN_BASIC_AUTH_USER / SLE_ADMIN_BASIC_AUTH_PASSWORD が設定されていれば Basic 認証を要求する。
 * （このプレビューの管理画面はブラウザ内のデモデータのみを操作し、実データには接続しない）
 */
function guardAdmin(request: NextRequest) {
  const user = process.env.SLE_ADMIN_BASIC_AUTH_USER;
  const pass = process.env.SLE_ADMIN_BASIC_AUTH_PASSWORD;
  if (!user || !pass) return NextResponse.next();
  const header = request.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    const [u, p] = atob(header.slice(6)).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="SAPPORO LOCAL EATS admin"' },
  });
}

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return guardAdmin(request);
  return intl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
