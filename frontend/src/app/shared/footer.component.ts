import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from './logo.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  template: `
    <footer class="border-t border-white/10 bg-[#08080D]/95 py-10">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-8 md:grid-cols-12 md:items-center">
          <div class="md:col-span-5">
            <app-logo [size]="34" />
            <p class="mt-3 font-mono text-xs leading-relaxed text-[#94A3B8]">
              "WE ARE NOT JUST EXPLORING THE FUTURE. WE ARE PRESERVING THE ACHIEVEMENTS THAT BUILT IT."
            </p>
          </div>

          <div class="grid grid-cols-3 gap-3 font-mono text-xs tracking-wider text-[#94A3B8] md:col-span-4">
            <a routerLink="/museum" class="transition hover:text-[#00F5FF]">MUSEUM</a>
            <a routerLink="/timeline" class="transition hover:text-[#00F5FF]">TIMELINE</a>
            <a routerLink="/collections" class="transition hover:text-[#00F5FF]">COLLECTIONS</a>
            <a routerLink="/quiz" class="transition hover:text-[#8B5CF6]">QUIZ</a>
            <a routerLink="/favorites" class="transition hover:text-[#FF2E93]">FAVORITES</a>
            <a routerLink="/capsule" class="transition hover:text-[#FF2E93]">CAPSULE</a>
          </div>

          <div class="rounded-xl border border-white/10 bg-[#11111B]/80 p-3.5 text-[11px] leading-relaxed text-[#94A3B8] md:col-span-3">
            <span class="font-mono font-semibold text-[#00F5FF]">2006–2025:</span> Real history.
            <span class="ml-1 font-mono font-semibold text-[#FF2E93]">2026–2046:</span> Fictional future scenarios.
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
