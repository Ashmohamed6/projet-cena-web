// app/dashboard/layout.tsx
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50">
      {/* Header fixe en haut */}
      <Header />

      {/* Zone principale: sidebar + contenu */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - fixe, non scrollable, épouse toute la hauteur */}
        <aside className="w-64 shrink-0 border-r border-gray-200 bg-white">
          <Sidebar />
        </aside>

        {/* Main content - scrollable uniquement */}
        <main className="flex-1 overflow-y-auto">
          {/* Container du contenu avec padding */}
          <div className="h-full">
            <div className="mx-auto max-w-full p-6">
              {children}
            </div>

            {/* Footer en bas du content */}
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
}