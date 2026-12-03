import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Clock, Filter, ArrowUpRight, Sparkles } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { Category, EraType, TimelineEvent } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-time-portal-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">
          <lucide-icon [img]="ClockIcon" class="h-4 w-4" />
          The Time Portal · 2006 – 2046
        </div>
        <h1 class="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
          Forty Years of Human Transformation
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Travel chronologically from real foundational discoveries (<span class="text-cyan-300">2006–2025</span>)
          across the horizon into imaginative scenarios (<span class="text-violet-300">2026–2046</span>).
        </p>
      </div>

      <!-- Controls -->
      <div class="museum-glass mt-8 rounded-2xl p-5">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <!-- Era Switcher -->
          <div class="flex flex-wrap items-center gap-2">
            <span class="mr-1 flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <lucide-icon [img]="FilterIcon" class="h-3.5 w-3.5" /> Era:
            </span>
            <button
              type="button"
              (click)="selectedEra.set('ALL')"
              [class]="eraBtnClass(selectedEra() === 'ALL')">
              All (2006–2046)
            </button>
            <button
              type="button"
              (click)="selectedEra.set('HISTORICAL_FACT')"
              [class]="eraBtnClass(selectedEra() === 'HISTORICAL_FACT')">
              Verified History (2006–2025)
            </button>
            <button
              type="button"
              (click)="selectedEra.set('FICTIONAL_FUTURE')"
              [class]="eraBtnClass(selectedEra() === 'FICTIONAL_FUTURE')">
              Fictional Future (2026–2046)
            </button>
          </div>

          <!-- Year Scrubber -->
          <div class="flex items-center gap-3">
            <label for="year-scrubber" class="font-mono-tech text-xs text-slate-300">
              Jump up to <span class="text-cyan-300">{{ maxYear() }}</span>
            </label>
            <input
              id="year-scrubber"
              type="range"
              min="2006"
              max="2046"
              [value]="maxYear()"
              (input)="onYearScrub($event)"
              class="h-1.5 w-44 cursor-pointer accent-cyan-400 sm:w-56" />
          </div>
        </div>

        <!-- Category Chips -->
        <div class="mt-4 flex flex-wrap gap-2 border-t border-slate-800/80 pt-4">
          <button
            type="button"
            (click)="selectedCategory.set('')"
            class="rounded-full border px-3 py-1 text-xs transition"
            [class]="selectedCategory() === ''
              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-700/80 text-slate-400 hover:border-slate-500 hover:text-slate-200'">
            All Disciplines
          </button>
          @for (cat of categories(); track cat.id) {
            <button
              type="button"
              (click)="selectedCategory.set(cat.slug)"
              class="rounded-full border px-3 py-1 text-xs transition"
              [class]="selectedCategory() === cat.slug
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700/80 text-slate-400 hover:border-slate-500 hover:text-slate-200'">
              {{ cat.name }}
            </button>
          }
        </div>
      </div>

      <!-- Loading / Empty / Timeline -->
      @if (loading()) {
        <div class="mt-10 space-y-4">
          @for (n of [1,2,3,4]; track n) {
            <div class="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"></div>
          }
        </div>
      } @else if (filteredEvents().length === 0) {
        <div class="mt-10 rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
          <p class="text-sm text-slate-300">No timeline milestones match your current filter selection.</p>
          <button
            type="button"
            (click)="resetFilters()"
            class="mt-4 rounded-lg border border-cyan-400/40 px-4 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/10">
            Reset Timeline Filters
          </button>
        </div>
      } @else {
        <div class="relative mt-12 pl-6 sm:pl-10">
          <div class="absolute top-0 bottom-0 left-2.5 w-px bg-gradient-to-b from-cyan-400/70 via-slate-700 to-violet-400/70 sm:left-4"></div>

          <div class="space-y-6">
            @for (ev of filteredEvents(); track ev.id; let idx = $index) {
              @if (showHorizonDivider(idx)) {
                <div class="relative my-8 rounded-2xl border border-violet-400/40 bg-violet-500/10 p-4 sm:p-5">
                  <div class="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-widest text-violet-200">
                    <lucide-icon [img]="SparklesIcon" class="h-4 w-4 text-violet-300" />
                    2026 Temporal Horizon — Entering Fictional Future Scenarios
                  </div>
                  <p class="mt-1 text-xs text-slate-300">
                    Events from 2026 to 2046 below are creative speculative narratives designed to provoke ethical and scientific reflection.
                  </p>
                </div>
              }

              <article class="relative">
                <span
                  class="absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#050814] sm:-left-[30px]"
                  [class]="ev.eraType === 'HISTORICAL_FACT' ? 'bg-cyan-400' : 'bg-violet-400'">
                </span>

                <div class="museum-panel rounded-2xl p-5 transition hover:border-slate-600 sm:p-6">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap items-center gap-3">
                      <span class="font-mono-tech text-xl font-bold"
                            [class]="ev.eraType === 'HISTORICAL_FACT' ? 'text-cyan-300' : 'text-violet-300'">
                        {{ ev.year }}
                      </span>
                      <app-era-badge [era]="ev.eraType" />
                      <span class="rounded-md bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300">
                        {{ ev.category.name }}
                      </span>
                    </div>

                    @if (ev.invention) {
                      <a
                        [routerLink]="['/discovery', ev.invention.slug]"
                        class="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/20">
                        Open Invention Story
                        <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
                      </a>
                    }
                  </div>

                  <h2 class="mt-3 font-display text-xl font-semibold text-white">{{ ev.title }}</h2>
                  <p class="mt-2 text-sm leading-relaxed text-slate-300">{{ ev.description }}</p>
                </div>
              </article>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class TimePortalPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly ClockIcon = Clock;
  readonly FilterIcon = Filter;
  readonly ArrowIcon = ArrowUpRight;
  readonly SparklesIcon = Sparkles;

  readonly events = signal<TimelineEvent[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);

  readonly selectedEra = signal<'ALL' | EraType>('ALL');
  readonly selectedCategory = signal('');
  readonly maxYear = signal(2046);

  readonly filteredEvents = computed(() =>
    this.events().filter((ev) => {
      if (this.selectedEra() !== 'ALL' && ev.eraType !== this.selectedEra()) return false;
      if (this.selectedCategory() && ev.category.slug !== this.selectedCategory()) return false;
      if (ev.year > this.maxYear()) return false;
      return true;
    })
  );

  ngOnInit() {
    this.api.getCategories().subscribe({
      next: (cats) => this.categories.set(cats)
    });
    this.api.getTimeline().subscribe({
      next: (evs) => {
        this.events.set(evs);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onYearScrub(event: Event) {
    const val = Number((event.target as HTMLInputElement).value);
    this.maxYear.set(val);
  }

  resetFilters() {
    this.selectedEra.set('ALL');
    this.selectedCategory.set('');
    this.maxYear.set(2046);
  }

  showHorizonDivider(index: number): boolean {
    const list = this.filteredEvents();
    const cur = list[index];
    if (!cur || cur.eraType !== 'FICTIONAL_FUTURE') return false;
    if (index === 0) return true;
    return list[index - 1].eraType === 'HISTORICAL_FACT';
  }

  eraBtnClass(active: boolean): string {
    return active
      ? 'rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200'
      : 'rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500';
  }
}
