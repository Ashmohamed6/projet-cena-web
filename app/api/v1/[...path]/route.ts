import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * Route Handler Next.js - Proxy vers API Laravel
 * 
 * ✅ GÈRE LE LOGIN : Crée un cookie HTTPOnly avec le token
 * ✅ GÈRE L'AUTH : Injecte automatiquement le token depuis le cookie
 * 
 * Flow:
 * - Login: Frontend → Next.js → Laravel → Next.js (set cookie HTTPOnly) → Frontend
 * - Auth: Frontend → Next.js (lit cookie) → Laravel (Bearer) → Next.js → Frontend
 */

const API_INTERNAL_URL = process.env.API_INTERNAL_URL || "http://127.0.0.1:9000";

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleRequest(req, params.path, "GET");
}

export async function POST(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleRequest(req, params.path, "POST");
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleRequest(req, params.path, "PUT");
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleRequest(req, params.path, "DELETE");
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleRequest(req, params.path, "PATCH");
}

async function handleRequest(
  req: NextRequest,
  path: string[],
  method: string
): Promise<NextResponse> {
  try {
    const targetPath = path.join("/");
    const isLoginRequest = method === "POST" && targetPath === "login";
    const isLogoutRequest = method === "POST" && targetPath === "logout";

    // Construction de l'URL Laravel
    const searchParams = req.nextUrl.searchParams.toString();
    const url = `${API_INTERNAL_URL}/api/v1/${targetPath}${searchParams ? `?${searchParams}` : ""}`;

    console.log('==========================================');
    console.log('[Route Handler]', method, targetPath);

    // Construction des headers
    const headers: HeadersInit = {
      "Accept": "application/json",
    };

    // ✅ Pour les requêtes authentifiées (sauf login), injecter le token depuis le cookie
    if (!isLoginRequest) {
      const cookieStore = await cookies();
      const token = cookieStore.get("cena_auth_token")?.value;
      
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        console.log('[Route Handler] ✅ Token injecté depuis cookie HTTPOnly');
      }

      const electionId = cookieStore.get("cena_active_election_id")?.value;
      if (electionId) {
        headers["X-Election-Id"] = electionId;
      }
    }

    // Récupération du body
    let body: BodyInit | undefined = undefined;
    const contentType = req.headers.get("content-type");

    if (method !== "GET" && method !== "DELETE") {
      if (contentType?.includes("application/json")) {
        const json = await req.json();
        body = JSON.stringify(json);
        headers["Content-Type"] = "application/json";
      } else if (contentType?.includes("multipart/form-data")) {
        body = await req.formData();
      } else if (contentType) {
        body = await req.text();
        headers["Content-Type"] = contentType;
      }
    }

    // Appel Laravel
    const response = await fetch(url, {
      method,
      headers,
      body,
    });

    console.log('[Route Handler] Laravel response:', response.status);

    // Récupération de la réponse
    const responseContentType = response.headers.get("content-type") || "";
    let responseData: any;

    if (responseContentType.includes("application/json")) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // ✅ CAS SPÉCIAL : LOGIN RÉUSSI
    if (isLoginRequest && response.ok && responseData?.data?.token) {
      console.log('[Route Handler] ✅ Login réussi - Création du cookie HTTPOnly');
      
      const token = responseData.data.token;
      const remember = responseData.data.remember || false;
      const maxAge = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 jours ou 24h

      const nextResponse = NextResponse.json(responseData, {
        status: response.status,
      });

      // ✅ Créer le cookie HTTPOnly
      nextResponse.cookies.set("cena_auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: maxAge,
        path: "/",
      });

      console.log('[Route Handler] ✅ Cookie HTTPOnly créé');
      console.log('==========================================');
      
      return nextResponse;
    }

    // ✅ CAS SPÉCIAL : LOGOUT
    if (isLogoutRequest) {
      console.log('[Route Handler] ✅ Logout - Suppression des cookies');
      
      const nextResponse = NextResponse.json(responseData, {
        status: response.ok ? 200 : response.status,
      });

      // Supprimer tous les cookies d'authentification
      nextResponse.cookies.delete("cena_auth_token");
      nextResponse.cookies.delete("cena_active_election_id");
      nextResponse.cookies.delete("cena_active_election_type");

      console.log('==========================================');
      
      return nextResponse;
    }

    console.log('==========================================');

    // Retour normal
    return NextResponse.json(responseData, {
      status: response.status,
      headers: {
        "Content-Type": responseContentType || "application/json",
      },
    });
  } catch (error: any) {
    console.error('[Route Handler] ❌ Exception:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: "Erreur proxy Next.js",
        message: error?.message || "Erreur inconnue",
      },
      { status: 500 }
    );
  }
}