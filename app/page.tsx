"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

export default function Home() {
  const router = useRouter();
  const { getToken } = useAuthStore();

  useEffect(() => {
    const token = getToken();
    router.replace(token ? "/choisir-election" : "/login");
  }, [router, getToken]);

  return null;
}