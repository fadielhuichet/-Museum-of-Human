import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, Clock, Filter, ArrowUpRight, Sparkles, X } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage } from '../core/museum-media';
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
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#00F5FF]">
          <lucide-icon [img]="ClockIcon" class="h-4 w-4" />
          CHRONOLOGY ARCHIVE // 2006 – 2046
        </div>
        <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
          THE TIMELINE
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
          Trace 40 years of human breakthroughs—from <span class="font-semibold text-[#00F5FF]">verified history (2006–2025)</span>
          to <span class="font-semibold text-[#FF2E93]">imagined 2046 scenarios (2026–2046)</span>.
        </p>
      </div>

      <!-- Pingu Past World Arrival Banner -->
      @if (fromPingu()) {
        <div class="cyber-glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#00F5FF]/50 p-4 sm:px-6">
          <div class="flex items-center gap-3">
            <span class="rounded-lg border border-[#00F5FF]/40 bg-[#00F5FF]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#00F5FF]">
              PINGU // PAST WORLD
            </span>
            <p class="text-xs text-[#F1F5F9] sm:text-sm">
              Pingu fell through the Time Rift and opened the <span class="font-semibold text-[#00F5FF]">2006–2025 Historical World</span>!
            </p>
          </div>
          <a routerLink="/" class="font-mono text-xs font-semibold text-[#FF2E93] hover:underline">
            ← RETURN TO 2046
          </a>
        </div>
      }

      <!-- Controls -->
      <div class="cyber-glass mt-8 rounded-2xl border border-white/10 p-5 sm:p-6">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <!-- Era Switcher -->
          <div class="flex flex-wrap items-center gap-2">
            <span class="mr-1 flex items-center gap-1.5 font-mono text-xs text-[#94A3B8]">
              <lucide-icon [img]="FilterIcon" class="h-3.5 w-3.5 text-[#00F5FF]" /> ERA:
            </span>
            <button
              type="button"
              (click)="selectedEra.set('ALL')"
              [class]="eraBtnClass(selectedEra() === 'ALL', 'cyan')">
              All (2006–2046)
            </button>
            <button
              type="button"
              (click)="selectedEra.set('HISTORICAL_FACT')"
              [class]="eraBtnClass(selectedEra() === 'HISTORICAL_FACT', 'cyan')">
              Historical (2006–2025)
            </button>
            <button
              type="button"
              (click)="selectedEra.set('FICTIONAL_FUTURE')"
              [class]="eraBtnClass(selectedEra() === 'FICTIONAL_FUTURE', 'pink')">
              Future Scenarios (2026–2046)
            </button>
          </div>

          <!-- Year Scrubber -->
          <div class="flex items-center gap-3">
            <label for="year-scrubber" class="font-mono text-xs text-[#94A3B8]">
              UP TO <span class="font-bold text-[#00F5FF]">{{ maxYear() }}</span>
            </label>
            <input
              id="year-scrubber"
              type="range"
              min="2006"
              max="2046"
              [value]="maxYear()"
              (input)="onYearScrub($event)"
              class="h-1.5 w-44 cursor-pointer accent-[#00F5FF] sm:w-56" />
          </div>
        </div>

        <!-- Quick Year Selector -->
        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <span class="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">Year:</span>
          @for (yr of quickYears; track yr) {
            <button
              type="button"
              (click)="selectQuickYear(yr)"
              class="rounded-md border px-2.5 py-1 font-mono text-xs transition"
              [class]="selectedExactYear() === yr
                ? 'border-[#00F5FF] bg-[#00F5FF]/15 text-[#00F5FF]'
                : 'border-white/15 bg-[#08080D]/80 text-[#94A3B8] hover:border-white/30 hover:text-[#F1F5F9]'">
              {{ yr === 0 ? 'All' : yr }}
            </button>
          }
        </div>

        <!-- Category Chips -->
        <div class="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            (click)="selectedCategory.set('')"
            class="rounded-full border px-3 py-1 font-mono text-xs transition"
            [class]="selectedCategory() === ''
              ? 'border-[#00F5FF]/60 bg-[#00F5FF]/15 text-[#00F5FF]'
              : 'border-white/15 text-[#94A3B8] hover:border-white/35 hover:text-[#F1F5F9]'">
            All Categories
          </button>
          @for (cat of categories(); track cat.id) {
            <button
              type="button"
              (click)="selectedCategory.set(cat.slug)"
              class="rounded-full border px-3 py-1 font-mono text-xs transition"
              [class]="selectedCategory() === cat.slug
                ? 'border-[#00F5FF]/60 bg-[#00F5FF]/15 text-[#00F5FF]'
                : 'border-white/15 text-[#94A3B8] hover:border-white/35 hover:text-[#F1F5F9]'">
              {{ cat.name }}
            </button>
          }
        </div>
      </div>

      <!-- Loading / Empty / Timeline -->
      @if (loading()) {
        <div class="mt-10 space-y-4">
          @for (n of [1,2,3,4]; track n) {
            <div class="h-28 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
          }
        </div>
      } @else if (filteredEvents().length === 0) {
        <div class="cyber-glass mt-10 rounded-2xl border border-white/10 p-10 text-center">
          <p class="text-sm text-[#94A3B8]">No timeline events match your current filter selection.</p>
          <button
            type="button"
            (click)="resetFilters()"
            class="mt-4 rounded-lg border border-[#00F5FF]/50 bg-[#00F5FF]/10 px-4 py-2 font-mono text-xs font-medium text-[#00F5FF] hover:bg-[#00F5FF]/20">
            RESET FILTERS
          </button>
        </div>
      } @else {
        <div class="relative mt-12 pl-7 sm:pl-11">
          <div class="absolute top-0 bottom-0 left-3 w-0.5 bg-gradient-to-b from-[#00F5FF] via-[#8B5CF6] to-[#FF2E93] sm:left-4"></div>

          <div class="space-y-6">
            @for (ev of filteredEvents(); track ev.id; let idx = $index) {
              @if (showHorizonDivider(idx)) {
                <div class="relative my-8 rounded-2xl border border-[#8B5CF6]/50 bg-[#11111B] p-4 sm:p-5">
                  <div class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF2E93]">
                    <lucide-icon [img]="SparklesIcon" class="h-4 w-4 text-[#FF2E93]" />
                    2026 TEMPORAL HORIZON // ENTERING SPECULATIVE FUTURE
                  </div>
                  <p class="mt-1.5 text-xs text-[#F1F5F9]/85">
                    Events from 2026 to 2046 are imagined future scenarios created for scientific and ethical reflection.
                  </p>
                </div>
              }

              <article class="relative">
                <span
                  class="absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#08080D] sm:-left-[30px]"
                  [class]="ev.eraType === 'HISTORICAL_FACT'
                    ? 'bg-[#00F5FF] shadow-[0_0_12px_#00F5FF]'
                    : 'bg-[#FF2E93] shadow-[0_0_12px_#FF2E93]'">
                </span>

                <button
                  type="button"
                  (click)="selectedEvent.set(ev)"
                  class="group w-full rounded-2xl border bg-[#11111B] p-5 text-left transition duration-200 hover:-translate-y-0.5 sm:p-6"
                  [class]="ev.eraType === 'HISTORICAL_FACT'
                    ? 'border-[#00F5FF]/25 hover:border-[#00F5FF]'
                    : 'border-[#FF2E93]/25 hover:border-[#FF2E93]'">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap items-center gap-3">
                      <span
                        class="font-display text-xl font-bold tracking-wider"
                        [class]="ev.eraType === 'HISTORICAL_FACT' ? 'text-[#00F5FF]' : 'text-[#FF2E93]'">
                        {{ ev.year }}
                      </span>
                      <app-era-badge [era]="ev.eraType" />
                      <span class="rounded-md border border-white/15 bg-[#08080D] px-2.5 py-0.5 font-mono text-[11px] text-[#F1F5F9]/80">
                        {{ ev.category.name }}
                      </span>
                    </div>

                    <span
                      class="inline-flex items-center gap-1 font-mono text-xs transition"
                      [class]="ev.eraType === 'HISTORICAL_FACT' ? 'text-[#00F5FF]' : 'text-[#FF2E93]'">
                      INSPECT RECORD <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <h2 class="mt-3 font-display text-lg font-semibold tracking-wide text-[#F1F5F9] sm:text-xl">
                    {{ ev.title }}
                  </h2>
                  <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-[#94A3B8]">
                    {{ ev.description }}
                  </p>
                </button>
              </article>
            }
          </div>
        </div>
      }
    </div>

    <!-- Event Detail Modal -->
    @if (selectedEvent(); as ev) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#08080D]/85 p-4 backdrop-blur-md"
        (click)="selectedEvent.set(null)"
        role="dialog"
        aria-modal="true">
        <div
          class="cyber-glass relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 sm:p-8"
          [class]="ev.eraType === 'HISTORICAL_FACT' ? 'border-[#00F5FF]/50' : 'border-[#FF2E93]/50'"
          (click)="$event.stopPropagation()">
          <button
            type="button"
            (click)="selectedEvent.set(null)"
            aria-label="Close event details"
            class="absolute right-4 top-4 rounded-lg border border-white/15 bg-[#08080D]/80 p-2 text-[#94A3B8] hover:text-[#F1F5F9]">
            <lucide-icon [img]="XIcon" class="h-4 w-4" />
          </button>

          <div class="flex flex-wrap items-center gap-3 pr-10">
            <span
              class="font-display text-2xl font-bold"
              [class]="ev.eraType === 'HISTORICAL_FACT' ? 'text-[#00F5FF]' : 'text-[#FF2E93]'">
              {{ ev.year }}
            </span>
            <app-era-badge [era]="ev.eraType" />
            <span class="rounded-md border border-white/15 bg-[#08080D] px-2.5 py-0.5 font-mono text-[11px] text-[#94A3B8]">
              {{ ev.category.name }}
            </span>
          </div>

          <h2 class="mt-4 font-display text-2xl font-bold text-[#F1F5F9]">{{ ev.title }}</h2>
          <p class="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">{{ ev.description }}</p>

          @if (ev.invention; as inv) {
            <div class="mt-6 rounded-xl border border-white/10 bg-[#08080D]/80 p-4">
              <img
                [src]="getInventionImage(inv)"
                [alt]="inv.title"
                class="mb-4 h-44 w-full rounded-lg object-cover opacity-90" />
              <div class="font-mono text-[11px] uppercase tracking-wider text-[#00F5FF]">
                IMPACT ON HUMANITY
              </div>
              <p class="mt-1.5 text-sm leading-relaxed text-[#F1F5F9]">{{ inv.humanImpact }}</p>

              <div class="mt-4 flex justify-end">
                <a
                  [routerLink]="['/discovery', inv.slug]"
                  (click)="selectedEvent.set(null)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-[#00F5FF]/50 bg-[#00F5FF]/15 px-4 py-2 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                  OPEN FULL ARCHIVE ENTRY <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `
})
export class TimePortalPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);
  private readonly route = inject(ActivatedRoute);

  readonly ClockIcon = Clock;
  readonly FilterIcon = Filter;
  readonly ArrowIcon = ArrowUpRight;
  readonly SparklesIcon = Sparkles;
  readonly XIcon = X;

  readonly quickYears = [0, 2006, 2012, 2017, 2020, 2025, 2030, 2038, 2046];

  readonly events = signal<TimelineEvent[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);

  getInventionImage = resolveInventionImage;

  readonly selectedEra = signal<'ALL' | EraType>('ALL');
  readonly selectedCategory = signal('');
  readonly maxYear = signal(2046);
  readonly selectedExactYear = signal(0);
  readonly selectedEvent = signal<TimelineEvent | null>(null);
  readonly fromPingu = signal(false);

  readonly filteredEvents = computed(() =>
    this.events().filter((ev) => {
      if (this.selectedEra() !== 'ALL' && ev.eraType !== this.selectedEra()) return false;
      if (this.selectedCategory() && ev.category.slug !== this.selectedCategory()) return false;
      if (this.selectedExactYear() > 0 && ev.year !== this.selectedExactYear()) return false;
      if (ev.year > this.maxYear()) return false;
      return true;
    })
  );

  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      const era = params.get('era');
      if (era === 'HISTORICAL_FACT' || era === 'FICTIONAL_FUTURE') {
        this.selectedEra.set(era);
      }
      this.fromPingu.set(params.get('from') === 'pingu');
    });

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
    this.selectedExactYear.set(0);
    this.maxYear.set(val);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.selectedEvent()) {
      this.selectedEvent.set(null);
    }
  }

  selectQuickYear(yr: number) {
    this.selectedExactYear.set(yr);
    if (yr > 0 && yr > this.maxYear()) {
      this.maxYear.set(yr);
    }
    if (yr === 0) {
      this.maxYear.set(2046);
    }
  }

  resetFilters() {
    this.selectedEra.set('ALL');
    this.selectedCategory.set('');
    this.selectedExactYear.set(0);
    this.maxYear.set(2046);
  }

  showHorizonDivider(index: number): boolean {
    const list = this.filteredEvents();
    const cur = list[index];
    if (!cur || cur.eraType !== 'FICTIONAL_FUTURE') return false;
    if (index === 0) return true;
    return list[index - 1].eraType === 'HISTORICAL_FACT';
  }

  eraBtnClass(active: boolean, tone: 'cyan' | 'pink'): string {
    if (!active) {
      return 'rounded-lg border border-white/15 bg-[#08080D]/80 px-3 py-1.5 font-mono text-xs font-medium text-[#94A3B8] transition hover:border-white/30 hover:text-[#F1F5F9]';
    }
    return tone === 'pink'
      ? 'rounded-lg border border-[#FF2E93]/70 bg-[#FF2E93]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#FF2E93]'
      : 'rounded-lg border border-[#00F5FF]/70 bg-[#00F5FF]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#00F5FF]';
  }
}
