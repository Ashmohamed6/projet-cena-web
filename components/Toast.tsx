import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

interface ToastProps {
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ type, message, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = type === 'success' ? 'bg-green-50' : 'bg-red-50';
  const borderColor = type === 'success' ? 'border-green-200' : 'border-red-200';
  const textColor = type === 'success' ? 'text-green-900' : 'text-red-900';
  const iconColor = type === 'success' ? 'text-green-600' : 'text-red-600';
  const Icon = type === 'success' ? CheckCircle : XCircle;

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-start gap-3 rounded-lg border ${borderColor} ${bgColor} p-4 shadow-lg max-w-md animate-slide-in`}>
      <Icon className={`h-5 w-5 ${iconColor} flex-shrink-0 mt-0.5`} />
      <div className="flex-1">
        <p className={`text-sm font-medium ${textColor}`}>
          {type === 'success' ? 'Succès' : 'Erreur'}
        </p>
        <p className={`mt-1 text-sm ${textColor.replace('900', '700')}`}>
          {message}
        </p>
      </div>
      <button
        onClick={onClose}
        className={`${iconColor} hover:${iconColor.replace('600', '700')} flex-shrink-0`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
