import React from 'react';
import { Check, AlertCircle, Info, X } from 'lucide-react';

/**
 * Shared floating toast notification used across LoginPage and Admin Dashboard.
 */
export function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';
  const duration = toast.duration || 6000;

  return (
    <div
      key={toast.id || toast.message}
      className={`fixed top-5 right-4 left-4 sm:left-auto sm:right-6 z-[60] overflow-hidden rounded-xl bg-white text-[#12100D] border shadow-lg animate-in slide-in-from-top-5 sm:min-w-[300px] max-w-md ${
        isError ? 'border-rose-300' : 'border-[#E6D5B8]'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div
          className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 ${
            isError
              ? 'bg-rose-600'
              : isInfo
              ? 'bg-[#8B5E0B]'
              : 'bg-gradient-to-r from-[#B87D14] to-[#8B5E0B]'
          }`}
        >
          {isError ? (
            <AlertCircle className="w-4 h-4" />
          ) : isInfo ? (
            <Info className="w-4 h-4" />
          ) : (
            <Check className="w-4 h-4 stroke-[3]" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold leading-snug text-[#12100D]">
            {toast.message}
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#6E5D47] hover:text-[#12100D] transition-colors cursor-pointer shrink-0"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Running countdown progress line */}
      <div className={`h-1 w-full ${isError ? 'bg-rose-100' : 'bg-[#F5EEDB]'}`}>
        <div
          className={`h-full w-full animate-toast-progress ${
            isError
              ? 'bg-rose-500'
              : 'bg-gradient-to-r from-[#B87D14] to-[#8B5E0B]'
          }`}
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  );
}

export default Toast;
