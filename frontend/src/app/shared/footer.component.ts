import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="border-t border-slate-200 bg-white py-12">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-8 md:grid-cols-12">
          <div class="md:col-span-4">
            <div class="font-sans text-sm font-semibold tracking-tight text-slate-900">HUMANITY 2046</div>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">
              “The Future We Built. The Stories We Keep.” An interactive archive prepared for Nuit de l’Info 2026.
            </p>
          </div>

          <div class="md:col-span-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Catalog & Labs</div>
            <div class="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600">
              <a routerLink="/portal" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Time Portal</a>
              <a routerLink="/museum" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Exhibition Wings</a>
              <a routerLink="/simulator" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Future Simulator</a>
              <a routerLink="/impact" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Impact Hall</a>
              <a routerLink="/capsule" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Time Capsule</a>
              <a routerLink="/passport" class="hover:text-primary-800 focus-visible:outline-none focus-visible:underline">Passport</a>
            </div>
          </div>

          <div class="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 md:col-span-4">
            <span class="font-semibold text-slate-900">Archival Transparency:</span>
            Records from <span class="font-medium text-slate-900">2006–2025</span> document real milestones.
            Entries, projections, and simulations from <span class="font-medium text-accent-800">2026–2046</span> are creative fictional scenarios, never verified facts.
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
