import { useState } from 'react';
import { Coins } from 'lucide-react';

interface IllustratedAssetProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function IllustratedAsset({
  src,
  alt,
  className = '',
  fallbackTitle,
}: IllustratedAssetProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-amber-50 to-sky-50 text-emerald-900 p-4 ${className}`}
      >
        <Coins className="w-8 h-8 text-amber-600 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-center text-emerald-950/80">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
