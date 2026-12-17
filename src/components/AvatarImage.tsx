import React, { useState } from 'react';

interface AvatarImageProps {
  src: string;
  name: string;
  className?: string;
}

export const AvatarImage: React.FC<AvatarImageProps> = ({ src, name, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center bg-secondary text-on-secondary font-headline font-bold text-sm select-none ${className}`}
      aria-label={name}
    >
      {initials}
    </div>
  );
};
