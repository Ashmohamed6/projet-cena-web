"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import toast, { Toaster } from "react-hot-toast";
import { useLogin } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/auth";

const BACKGROUND_IMAGES = ["/image/bio-guera.jpg", "/image/amazone.jpg"];

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ").trim();

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: login, isPending, isSuccess, data, error } = useLogin();
  const { setUser, setElections } = useAuthStore(); // ❌ Plus de setToken !

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const redirectUrl = searchParams.get("redirect") || "/choisir-election";

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isSuccess && data) {
      console.log('✅ Login réussi - Token géré par cookie HTTPOnly');
      
      setUser(data.data.user);
      setElections(data.data.elections);
      // ❌ Plus de setToken() - Le cookie HTTPOnly est déjà créé par le Route Handler

      toast.success("Connexion réussie !");
      
      setTimeout(() => {
        router.push(redirectUrl);
      }, 500);
    }
  }, [isSuccess, data, router, setUser, setElections, redirectUrl]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Erreur de connexion");
    }
  }, [error]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    login({ email, password, remember });
  };

  const cardClass = cn(
    "animate-fade-in rounded-2xl border border-white/15 bg-white/92 shadow-2xl backdrop-blur-xl ring-1 ring-black/5",
    "p-5 sm:p-6",
    "[@media(max-height:820px)]:p-4"
  );

  const inputClass = cn(
    "w-full rounded-xl border border-slate-200 bg-white/70 text-slate-900 shadow-sm outline-none transition",
    "px-10 py-3 pr-12 text-sm sm:text-base",
    "focus:border-benin-green-500 focus:ring-4 focus:ring-benin-green-500/20",
    "disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
  );

  return (
    <>
      <Toaster position="top-right" />

      <div className="relative h-[100svh] overflow-hidden">
        {BACKGROUND_IMAGES.map((src, index) => (
          <div
            key={src}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              index === currentImageIndex ? "opacity-100" : "opacity-0"
            )}
          >
            <Image
              src={src}
              alt={`Background ${index + 1}`}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ))}

        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-br from-benin-green-900/25 via-transparent to-benin-red-900/25" />
        <div className="absolute inset-0 [background:radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.35)_70%,rgba(0,0,0,0.55)_100%)]" />

        <div className="relative z-10 flex h-full items-center justify-center px-4 py-4">
          <div className="w-full max-w-md">
            <div className={cardClass}>
              <div className="flex items-center justify-center gap-4">
                <div className="relative h-12 w-12 sm:h-14 sm:w-14">
                  <Image
                    src="/logo/armoirie-benin.png"
                    alt="Armoiries du Bénin"
                    fill
                    sizes="56px"
                    className="object-contain drop-shadow"
                  />
                </div>
                <div className="relative h-14 w-14 sm:h-16 sm:w-16">
                  <Image
                    src="/logo/logo-cena.jpg"
                    alt="Logo CENA"
                    fill
                    sizes="64px"
                    className="object-contain rounded-full shadow"
                  />
                </div>
              </div>

              <div className="mt-4 text-center [@media(max-height:820px)]:mt-3">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-800 sm:text-xl">
                  Plateforme de compilation contradictoire
                </h1>
              </div>

              {searchParams.get("redirect") && (
                <div className="mt-4 rounded-lg bg-benin-yellow-50 border border-benin-yellow-200 p-3 text-center">
                  <p className="text-sm text-benin-yellow-800 font-medium">
                    Votre session a expiré. Veuillez vous reconnecter.
                  </p>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-5 space-y-4 [@media(max-height:820px)]:mt-4 [@media(max-height:820px)]:space-y-3"
              >
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                    Adresse email
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-benin-green-600">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </span>

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votreadresse@email.com"
                      autoComplete="email"
                      className={cn(inputClass, "pr-4")}
                      disabled={isPending}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                    Mot de passe
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-benin-green-600">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </span>

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••"
                      autoComplete="current-password"
                      className={inputClass}
                      disabled={isPending}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      disabled={isPending}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-benin-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                      {showPassword ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 3l18 18M10.58 10.58A3 3 0 0012 15a3 3 0 002.12-.88M9.88 9.88A3 3 0 0015 12M4.27 7.27A10.43 10.43 0 002.46 12C3.73 16.06 7.52 19 12 19c1.43 0 2.8-.3 4.03-.84M19.73 16.73A10.43 10.43 0 0021.54 12C20.27 7.94 16.48 5 12 5c-1.2 0-2.34.2-3.4.57"
                          />
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.46 12C3.73 7.94 7.52 5 12 5c4.48 0 8.27 2.94 9.54 7-1.27 4.06-5.06 7-9.54 7-4.48 0-8.27-2.94-9.54-7z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      disabled={isPending}
                      className="h-4 w-4 accent-benin-green-600 disabled:opacity-50"
                    />
                    <span className="font-medium">Se souvenir de moi</span>
                  </label>

                  <button
                    type="button"
                    className="text-sm font-semibold text-benin-green-700 transition hover:text-benin-green-900 hover:underline"
                    onClick={() => toast("Fonction à activer plus tard")}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-benin-green-600 to-benin-green-700 px-4 py-3 text-base font-bold text-white shadow-lg transition hover:from-benin-green-700 hover:to-benin-green-800 focus:outline-none focus:ring-4 focus:ring-benin-green-500/30 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0"
                >
                  {isPending ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Connexion en cours...</span>
                    </>
                  ) : (
                    <>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                        />
                      </svg>
                      Se connecter
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 border-t border-slate-200 pt-4 text-center [@media(max-height:820px)]:mt-4">
                <p className="text-xs font-medium text-slate-500">© 2025 CENA - Tous droits réservés</p>
                <p className="mt-1 text-xs text-slate-400">Élections 2026 - République du Bénin</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}