import React from 'react';
import { AlertCircle, RefreshCw, Database } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  error?: unknown;
  onRetry?: () => void;
  isDbUnavailable?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  error,
  onRetry,
  isDbUnavailable
}) => {
  // Keep generic backend failures separate from validation and network errors.
  const errMessage = error instanceof Error ? error.message : (typeof error === 'string' ? error : '');
  const errCode = (error as any)?.code || '';
  const isInternal = errCode === 'INTERNAL_ERROR' || errMessage.includes('500') || errMessage.includes('credentials') || isDbUnavailable;

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center max-w-lg mx-auto my-8">
      <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
        {isInternal
          ? <Database className="w-5 h-5 text-stone-500" />
          : <AlertCircle className="w-5 h-5 text-rose-600" />}
      </div>
      <h3 className="text-base font-semibold text-stone-900 mb-1.5">{title}</h3>
      <p className="text-sm text-stone-500 mb-5 leading-relaxed">
        {message || (isInternal
          ? 'The backend could not complete this request. Please retry; if the problem continues, share the error code with support.'
          : errMessage || 'An unexpected error occurred while fetching data from the backend.')}
      </p>

      {errCode && (
        <div className="inline-block bg-stone-100 px-3 py-1 rounded-md text-xs font-mono text-stone-500 border border-stone-200 mb-5">
          Backend code: <span className="text-stone-800 font-medium">{errCode}</span>
        </div>
      )}

      {onRetry && (
        <div>
          <button
            onClick={onRetry}
            className="btn btn-primary"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}
    </div>
  );
};
