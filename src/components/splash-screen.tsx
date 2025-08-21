'use client';

import { cn } from '@/lib/utils';
import React from 'react';

const SplashScreen: React.FC = () => {
  const textPath = "M28 76 C 41 73, 56 68, 66 62 C 82 51, 88 35, 95 21 C 99 12, 114 14, 118 22 C 122 31, 120 44, 115 53 C 108 67, 98 78, 85 86 C 73 94, 57 97, 43 96 C 30 95, 17 89, 9 80 M68 61 C 69 73, 75 84, 84 90 M137 77 C 137 77, 133 21, 134 21 M134 47 C 145 47, 155 47, 166 47 M150 21 C 150 47, 150 77, 150 77 M182 77 C 176 77, 171 74, 172 67 C 173 59, 179 55, 185 55 C 193 55, 197 62, 196 69 C 195 76, 189 77, 182 77 M172 47 C 172 21, 196 21, 196 47 M212 77 C 212 21, 236 21, 236 47 M212 47 C 220 47, 228 47, 236 47 M251 77 C 248 60, 252 38, 264 26 C 273 17, 285 16, 294 23 C 302 29, 303 40, 300 50 C 295 64, 286 73, 275 79 C 265 85, 254 84, 246 78 M276 50 C 282 48, 289 50, 291 56 M319 77 C 314 62, 314 42, 319 26 C 322 19, 331 16, 337 20 C 344 25, 345 35, 342 43 C 338 56, 330 67, 320 74 C 315 78, 309 78, 304 77 M332 45 C 332 58, 321 66, 314 64 M363 77 C 354 77, 348 70, 348 62 C 348 53, 355 48, 363 48 C 371 48, 377 54, 377 62 C 377 70, 371 77, 363 77 M363 48 C 363 21, 363 21, 363 21 M384 21 C 384 77, 384 77, 384 77 M384 47 C 392 47, 400 47, 408 47 M408 21 C 408 77, 408 77, 408 77 M424 77 C 424 21, 448 21, 448 47 M424 47 C 432 47, 440 47, 448 47 M463 62 C 466 53, 474 48, 483 48 C 492 48, 498 54, 498 63 C 498 74, 490 80, 480 80 C 471 80, 463 73, 463 62 M463 62 C 463 41, 471 25, 481 21 C 490 17, 498 22, 498 32";
  const pathLength = 2030; // Approximated length of the SVG path

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-card animate-out fade-out duration-500',
      )}
      style={{ animationDelay: '3s', animationFillMode: 'forwards' }}
    >
      <svg
        viewBox="0 0 512 100"
        className="w-11/12 max-w-lg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <style>
          {`
            .writing-path {
              font-family: 'Dancing Script', cursive;
              stroke: hsl(var(--primary-foreground));
              stroke-width: 1.5;
              stroke-dasharray: ${pathLength};
              stroke-dashoffset: ${pathLength};
              animation: draw 3s ease-in-out forwards;
            }
            @keyframes draw {
              to {
                stroke-dashoffset: 0;
              }
            }
          `}
        </style>
        <path className="writing-path" fill="none" d={textPath} />
      </svg>
    </div>
  );
};

export default SplashScreen;
