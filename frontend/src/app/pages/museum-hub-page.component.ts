import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, CheckCircle2, ArrowRight, Compass } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { PassportService } from '../core/passport.service';
import { Exhibition } from '../models/museum.models';

@Component({
  selector: 'app-museum-hub-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">
          <lucide-icon [img]="CompassIcon" class="h-4 w-4" />
          The Virtual Museum
        </div>
        <h1 class="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
          Eight Thematic Exhibition Wings
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Each gallery carries its own architectural identity, curated inventions from 2006–2046, and a room quiz for your Museum Passport.
        </p>
      </div>

      @if (loading()) {
        <div class="mt-10 grid gap-6 md:grid-cols-2">
          @for (n of [1,2,3,4]; track n) {
            <div class="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"></div>
          }
        </div>
      } @else {
        <div class="mt-10 grid gap-6 md:grid-cols-2">
          @for (room of exhibitions(); track room.id) {
            <a
              [routerLink]="['/museum', room.slug]"
              class="group relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-950 p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/50 sm:p-8">
              <img
                [src]="room.heroImageUrl"
                [alt]="room.title"
                class="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105 group-hover:opacity-55" />
              <div class="absolute inset-0 bg-gradient-to-r from-[#050814]/95 via-[#050814]/80 to-[#050814]/45"></div>

              <div class="relative z-10 flex items-center justify-between">
                <span
                  class="rounded-full border px-3 py-1 font-mono-tech text-[11px] font-medium"
                  [style.border-color]="room.themeColor + '55'"
                  [style.color]="room.themeColor">
                  GALLERY 0{{ room.displayOrder }}
                </span>

                @if (passport.isVisitedExhibition(room.id)) {
                  <span class="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                    <lucide-icon [img]="CheckIcon" class="h-3.5 w-3.5" />
                    Visited
                  </span>
                }
              </div>

              <div class="relative z-10 mt-10">
                <h2 class="font-display text-2xl font-bold text-white group-hover:text-cyan-200">
                  {{ room.title }}
                </h2>
                <p class="mt-1 text-sm font-medium text-slate-300">{{ room.subtitle }}</p>
                <p class="mt-3 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-400">
                  {{ room.atmosphereSummary }}
                </p>
                <div class="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  Enter Exhibition Wing <lucide-icon [img]="ArrowIcon" class="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `
})
export class MuseumHubPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);
  readonly passport = inject(PassportService);

  readonly CheckIcon = CheckCircle2;
  readonly ArrowIcon = ArrowRight;
  readonly CompassIcon = Compass;

  readonly exhibitions = signal<Exhibition[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.api.getExhibitions().subscribe({
      next: (rooms) => {
        this.exhibitions.set(rooms);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
