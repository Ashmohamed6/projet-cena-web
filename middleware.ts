import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("cena_auth_token")?.value;
  const electionId = req.cookies.get("cena_active_election_id")?.value;
  const electionType = req.cookies.get("cena_active_election_type")?.value;

  const { pathname } = req.nextUrl;

    // ✅ Laisse passer tous les assets publics et fichiers statiques
  const isStaticFile =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/logo") ||
    pathname.startsWith("/image") ||
    pathname === "/favicon.ico" ||
    /\.[a-zA-Z0-9]+$/.test(pathname); // ex: .png .jpg .svg .css .js .woff2 etc.

  if (isStaticFile) return NextResponse.next();


  // pages publiques
  const isPublic =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next");

  if (isPublic) return NextResponse.next();

  // si pas connecté
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // si connecté mais pas d’élection active et on est sur /dashboard
  if (pathname.startsWith("/dashboard") && (!electionId || !electionType)) {
    const url = req.nextUrl.clone();
    url.pathname = "/choisir-election";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
