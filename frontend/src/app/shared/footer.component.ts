import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="border-t border-slate-800/80 bg-[#040711] py-12">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-8 md:grid-cols-3">
          <div>
            <div class="font-display text-sm font-bold tracking-[0.18em] text-white">HUMANITY 2046</div>
            <p class="mt-2 text-sm text-slate-400">
              "The Future We Built. The Stories We Keep." — Created for the Nuit de l'Info 2026 Digital Museum Challenge.
            </p>
          </div>

          <div class="space-y-2 text-sm">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Explore Wings</div>
            <div class="grid grid-cols-2 gap-2 text-slate-300">
              <a routerLink="/portal" class="hover:text-cyan-300">Time Portal</a>
              <a routerLink="/museum" class="hover:text-cyan-300">Exhibition Rooms</a>
              <a routerLink="/simulator" class="hover:text-cyan-300">What-If Simulator</a>
              <a routerLink="/impact" class="hover:text-cyan-300">Impact Hall</a>
              <a routerLink="/capsule" class="hover:text-cyan-300">Time Capsule</a>
              <a routerLink="/passport" class="hover:text-cyan-300">Museum Passport</a>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-800/90 bg-slate-900/40 p-4 text-xs leading-relaxed text-slate-400">
            <span class="font-semibold text-slate-200">Historical Integrity Notice:</span>
            Milestones from <strong class="text-cyan-300">2006–2025</strong> represent real scientific and cultural history.
            All scenarios, stories, and indicators from <strong class="text-violet-300">2026–2046</strong> are creative fictional foresight—not verified facts.
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
