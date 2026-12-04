import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, CheckCircle2, ArrowRight, Compass, Play } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveRoomImage } from '../core/museum-media';
import { PassportService } from '../core/passport.service';
import { Exhibition } from '../models/museum.models';

@Component({
  selector: 'app-museum-hub-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <!-- Header & Guided Tour CTA -->
      <div class="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
        <div class="max-w-3xl">
          <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#00F5FF]">
            <lucide-icon [img]="CompassIcon" class="h-4 w-4" />
            VIRTUAL MUSEUM // EXHIBITION ROOMS
          </div>
          <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
            THEMATIC GALLERIES
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            Explore each themed wing of the 2046 archive, inspect curated inventions from 2006–2046, or launch a guided tour across every room.
          </p>
        </div>

        @if (exhibitions().length > 0) {
          <a
            [routerLink]="['/museum', exhibitions()[0].slug]"
            class="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-[#FF2E93]/60 bg-[#FF2E93]/15 px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.15em] text-[#FF2E93] shadow-[0_0_24px_-6px_rgba(255,46,147,0.45)] transition hover:bg-[#FF2E93] hover:text-[#08080D]">
            <lucide-icon [img]="PlayIcon" class="h-4 w-4" />
            START GUIDED TOUR
          </a>
        }
      </div>

      @if (loading()) {
        <div class="mt-10 grid gap-6 md:grid-cols-2">
          @for (n of [1,2,3,4]; track n) {
            <div class="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
          }
        </div>
      } @else {
        <!-- Permanent vs Ephemeral & Curiosities Filter -->
        <div class="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            (click)="roomFilter.set('ALL')"
            class="rounded-xl border px-4 py-2 font-mono text-xs transition"
            [class]="roomFilter() === 'ALL'
              ? 'border-[#00F5FF]/60 bg-[#00F5FF]/15 text-[#00F5FF]'
              : 'border-white/15 bg-[#11111B] text-[#94A3B8] hover:text-[#F1F5F9]'">
            ALL EXHIBITIONS ({{ exhibitions().length }})
          </button>
          <button
            type="button"
            (click)="roomFilter.set('PERMANENT')"
            class="rounded-xl border px-4 py-2 font-mono text-xs transition"
            [class]="roomFilter() === 'PERMANENT'
              ? 'border-[#00F5FF]/60 bg-[#00F5FF]/15 text-[#00F5FF]'
              : 'border-white/15 bg-[#11111B] text-[#94A3B8] hover:text-[#F1F5F9]'">
            PERMANENT
          </button>
          <button
            type="button"
            (click)="roomFilter.set('EPHEMERAL')"
            class="rounded-xl border px-4 py-2 font-mono text-xs transition"
            [class]="roomFilter() === 'EPHEMERAL'
              ? 'border-[#FF2E93]/60 bg-[#FF2E93]/15 text-[#FF2E93]'
              : 'border-white/15 bg-[#11111B] text-[#94A3B8] hover:text-[#F1F5F9]'">
            EPHEMERAL & CURIOSITIES
          </button>
        </div>

        <div class="mt-6 grid gap-6 md:grid-cols-2">
          @for (room of filteredExhibitions(); track room.id) {
            <a
              [routerLink]="['/museum', room.slug]"
              class="group relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#11111B] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#00F5FF]/55 hover:shadow-[0_0_32px_-10px_rgba(0,245,255,0.35)] sm:p-8">
              <img
                [src]="getRoomImage(room)"
                [alt]="room.title"
                class="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-500 group-hover:scale-105 group-hover:opacity-50" />
              <div class="absolute inset-0 bg-gradient-to-r from-[#08080D]/95 via-[#08080D]/75 to-[#08080D]/40"></div>

              <div class="relative z-10 flex items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="rounded-full border border-white/20 bg-[#08080D]/80 px-3 py-1 font-mono text-[11px] font-medium tracking-widest text-[#00F5FF]">
                    ROOM 0{{ room.displayOrder }}
                  </span>
                  <span
                    class="rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider"
                    [class]="room.displayOrder <= 6
                      ? 'border-white/15 bg-[#08080D]/70 text-[#94A3B8]'
                      : 'border-[#FF2E93]/40 bg-[#FF2E93]/15 text-[#FF2E93]'">
                    {{ room.displayOrder <= 6 ? 'PERMANENT' : 'EPHEMERAL · CURIOSITIES' }}
                  </span>
                </div>

                @if (passport.isVisitedExhibition(room.id)) {
                  <span class="inline-flex items-center gap-1.5 rounded-full border border-[#00F5FF]/40 bg-[#00F5FF]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#00F5FF]">
                    <lucide-icon [img]="CheckIcon" class="h-3.5 w-3.5" />
                    VISITED
                  </span>
                }
              </div>

              <div class="relative z-10 mt-10">
                <h2 class="font-display text-2xl font-bold tracking-wide text-[#F1F5F9] group-hover:text-[#00F5FF]">
                  {{ room.title }}
                </h2>
                <p class="mt-1 text-sm font-medium text-[#F1F5F9]/85">{{ room.subtitle }}</p>
                <p class="mt-3 line-clamp-2 max-w-xl text-xs leading-relaxed text-[#94A3B8]">
                  {{ room.atmosphereSummary }}
                </p>
                <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span class="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#00F5FF]">
                    ENTER EXHIBITION ROOM <lucide-icon [img]="ArrowIcon" class="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                  <button
                    type="button"
                    [attr.data-3d-src]="getRoomImage(room)"
                    [attr.data-3d-alt]="room.title"
                    class="relative z-20 rounded-lg border border-[#8B5CF6]/60 bg-[#08080D]/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#8B5CF6] transition hover:border-[#00F5FF] hover:text-[#00F5FF]">
                    3D OBJECT
                  </button>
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
  readonly PlayIcon = Play;

  readonly exhibitions = signal<Exhibition[]>([]);
  readonly loading = signal(true);
  readonly roomFilter = signal<'ALL' | 'PERMANENT' | 'EPHEMERAL'>('ALL');

  readonly filteredExhibitions = computed(() => {
    const f = this.roomFilter();
    if (f === 'PERMANENT') return this.exhibitions().filter((r) => r.displayOrder <= 6);
    if (f === 'EPHEMERAL') return this.exhibitions().filter((r) => r.displayOrder > 6);
    return this.exhibitions();
  });

  getRoomImage = resolveRoomImage;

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
