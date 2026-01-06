import React, { useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

interface ExportPdfButtonProps {
  pvId: number;
  pvCode?: string;
  niveau?: string;
  variant?: 'default' | 'outline' | 'icon';
  className?: string;
}

export const ExportPdfButton: React.FC<ExportPdfButtonProps> = ({
  pvId,
  pvCode = 'PV',
  niveau = 'ARRONDISSEMENT',
  variant = 'default',
  className = '',
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // ✅ Version blob: on ne peut pas utiliser apiFetch directement (retourne JSON)
      // Donc on utilise fetch mais en respectant le système de ton api.ts
      
      // Construire l'URL (via le proxy Next.js)
      const url = `/api/v1/export/pv/${pvId}/pdf`;

      // Récupérer le token du cookie (comme fait dans api.ts)
      const getToken = () => {
        if (typeof document === 'undefined') return null;
        const match = document.cookie.match(/(?:^|;\s*)cena_auth_token=([^;]+)/);
        return match ? decodeURIComponent(match[1]) : null;
      };

      const token = getToken();
      
      const headers: Record<string, string> = {
        'Accept': 'application/pdf',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Fetch avec credentials (comme dans api.ts)
      const response = await fetch(url, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast.error('Session expirée. Veuillez vous reconnecter.');
          setIsExporting(false);
          return;
        } else if (response.status === 404) {
          toast.error('PV introuvable');
          setIsExporting(false);
          return;
        } else {
          toast.error(`Erreur serveur (${response.status})`);
          setIsExporting(false);
          return;
        }
      }

      // Récupérer le blob PDF
      const blob = await response.blob();

      // Créer un lien de téléchargement temporaire
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `PV_${pvCode}_${niveau}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();

      // Nettoyer
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success('PDF exporté avec succès');
    } catch (error: any) {
      console.error('Erreur export PDF:', error);
      toast.error(error?.message || 'Erreur lors de l\'export du PDF');
    } finally {
      setIsExporting(false);
    }
  };

  // Variant: default (bouton complet)
  if (variant === 'default') {
    return (
      <button
        onClick={handleExport}
        disabled={isExporting}
        className={`inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition ${className}`}
      >
        {isExporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Export en cours...
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            Exporter PDF
          </>
        )}
      </button>
    );
  }

  // Variant: outline (bouton bordure)
  if (variant === 'outline') {
    return (
      <button
        onClick={handleExport}
        disabled={isExporting}
        className={`inline-flex items-center gap-2 rounded-lg border-2 border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50 transition ${className}`}
      >
        {isExporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Export...
          </>
        ) : (
          <>
            <FileText className="h-4 w-4" />
            PDF
          </>
        )}
      </button>
    );
  }

  // Variant: icon (icône seulement)
  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      title="Exporter en PDF"
      className={`rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50 transition ${className}`}
    >
      {isExporting ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Download className="h-5 w-5" />
      )}
    </button>
  );
};

export default ExportPdfButton;