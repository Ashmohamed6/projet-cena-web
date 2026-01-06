// components/layout/Footer.tsx
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white py-6">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-gray-600">
            <p className="font-semibold">
              © {new Date().getFullYear()} CENA Bénin - Commission Électorale Nationale Autonome
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Plateforme de compilation et de traitement des résultats électoraux
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="h-8 w-3 bg-benin-green-500 rounded" />
              <div className="h-8 w-3 bg-benin-yellow-500 rounded" />
              <div className="h-8 w-3 bg-benin-red-500 rounded" />
            </div>
            <span className="text-xs font-semibold text-gray-600 ml-2">
              Réalisé par GRAFNET
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}