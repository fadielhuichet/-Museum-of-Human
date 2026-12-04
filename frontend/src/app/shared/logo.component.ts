import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <div class="group flex items-center gap-3">
      <svg
        [attr.width]="size()"
        [attr.height]="size()"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true">
        <defs>
          <linearGradient id="h2046-grad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#00F5FF" />
            <stop offset="55%" stop-color="#8B5CF6" />
            <stop offset="100%" stop-color="#FF2E93" />
          </linearGradient>
        </defs>
        <!-- Outer Octagonal Cyber Frame -->
        <path
          d="M14 3H30L41 14V30L30 41H14L3 30V14L14 3Z"
          fill="#11111B"
          stroke="url(#h2046-grad)"
          stroke-width="2" />
        <!-- Orbital Ring -->
        <ellipse
          cx="22"
          cy="22"
          rx="13"
          ry="6"
          transform="rotate(-24 22 22)"
          stroke="#00F5FF"
          stroke-opacity="0.65"
          stroke-width="1.4" />
        <!-- Monolith 'H' Pillars -->
        <path
          d="M15.5 13.5V30.5M28.5 13.5V30.5M15.5 22H28.5"
          stroke="#F1F5F9"
          stroke-width="2.4"
          stroke-linecap="round" />
        <!-- Horizon Core Node -->
        <circle cx="22" cy="22" r="2.6" fill="#FF2E93" />
      </svg>

      @if (showText()) {
        <span class="flex flex-col">
          <span class="font-display text-sm font-bold tracking-[0.18em] text-[#F1F5F9]">
            HUMANITY <span class="text-[#00F5FF]">2046</span>
          </span>
          <span class="font-mono text-[10px] tracking-[0.2em] text-[#94A3B8]">
            FUTURE ARCHIVE
          </span>
        </span>
      }
    </div>
  `
})
export class LogoComponent {
  readonly size = input<number>(38);
  readonly showText = input<boolean>(true);
}
