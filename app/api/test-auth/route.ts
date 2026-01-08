import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  
  const allCookies = cookieStore.getAll();
  
  const tokenRaw = cookieStore.get("cena_auth_token")?.value;
  const tokenDecoded = tokenRaw ? decodeURIComponent(tokenRaw) : null;
  
  return NextResponse.json({
    message: "Test Auth",
    allCookies: allCookies.map(c => ({ name: c.name, value: c.value.substring(0, 20) + '...' })),
    tokenRaw,
    tokenDecoded,
    tokenPresent: !!tokenDecoded,
  });
}