import React from 'react';

interface CaveiraOssosXProps {
  className?: string;
}

export const CaveiraOssosX: React.FC<CaveiraOssosXProps> = ({ className = 'w-24 h-24' }) => {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ossos cruzados em X ao fundo */}
      <g fill="currentColor" opacity="0.92">
        {/* Osso diagonal 1 (\) */}
        <path d="M18 22 C14 18, 18 12, 23 15 C26 11, 32 15, 29 20 L102 93 C107 90, 113 96, 109 101 C112 106, 106 112, 101 108 L99 105 C96 109, 90 105, 93 100 L20 27 C16 30, 12 24, 18 22 Z" />
        {/* Osso diagonal 2 (/) */}
        <path d="M110 22 C114 18, 110 12, 105 15 C102 11, 96 15, 99 20 L26 93 C21 90, 15 96, 19 101 C16 106, 22 112, 27 108 L29 105 C32 109, 38 105, 35 100 L108 27 C112 30, 116 24, 110 22 Z" />
      </g>

      {/* Crânio central */}
      <g>
        <path
          d="M64 18 C43 18, 28 33, 28 53 C28 65, 34 74, 41 80 L41 92 C41 96, 44 99, 48 99 L80 99 C84 99, 87 96, 87 92 L87 80 C94 74, 100 65, 100 53 C100 33, 85 18, 64 18 Z"
          fill="currentColor"
        />
        {/* Órbitas oculares */}
        <ellipse cx="48" cy="55" rx="9" ry="10" fill="#090406" />
        <ellipse cx="80" cy="55" rx="9" ry="10" fill="#090406" />
        {/* Cavidade nasal */}
        <path d="M64 62 L58 75 L70 75 Z" fill="#090406" />
        {/* Fissuras e dentes */}
        <rect x="49" y="85" width="4" height="14" rx="1" fill="#090406" />
        <rect x="57" y="84" width="4" height="15" rx="1" fill="#090406" />
        <rect x="67" y="84" width="4" height="15" rx="1" fill="#090406" />
        <rect x="75" y="85" width="4" height="14" rx="1" fill="#090406" />
      </g>
    </svg>
  );
};
