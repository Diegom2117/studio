'use client';

import { cn } from '@/lib/utils';
import React from 'react';

const SplashScreen: React.FC = () => {
  const textPath = "M20,50 C20,50 100,50 100,50 M110,50 C110,50 190,50 190,50 M200,50 C200,50 280,50 280,50 M290,50 C290,50 370,50 370,50 M380,50 C380,50 460,50 460,50 M20,70 C20,70 480,70 480,70";
  const pathLength = 1000;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-card animate-out fade-out duration-500',
      )}
      style={{ animationDelay: '3s', animationFillMode: 'forwards' }}
    >
      <svg
        viewBox="0 0 500 100"
        className="w-11/12 max-w-lg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <style>
          {`
            .writing-path {
              font-family: 'Dancing Script', cursive;
              font-size: 24px;
              stroke: hsl(var(--primary-foreground));
              stroke-width: 1;
              fill: transparent;
              stroke-dasharray: ${pathLength};
              stroke-dashoffset: ${pathLength};
              animation: draw 3s ease-in-out forwards;
            }
            @keyframes draw {
              to {
                stroke-dashoffset: 0;
              }
            }
            .text-fill {
                font-family: 'Dancing Script', cursive;
                font-size: 24px;
                fill: hsl(var(--primary-foreground));
                opacity: 0;
                animation: fill-in 1s ease-in forwards 2.5s;
            }
            @keyframes fill-in {
                to {
                    opacity: 1;
                }
            }
          `}
        </style>
        <defs>
            <path id="path1" d="M25,35 H475" />
        </defs>
        
        <text className="text-fill" dy="-5">
            <textPath href="#path1" startOffset="50%" textAnchor="middle" style={{fontSize: '32px'}}>
              Welcome to BLISS - Developed By Diego v0.01
            </textPath>
        </text>

        <path className="writing-path" fill="none" d="M25,35 H475" />

      </svg>
    </div>
  );
};

export default SplashScreen;
