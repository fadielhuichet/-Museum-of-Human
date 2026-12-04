import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Search, Bookmark, ArrowUpRight, Layers, RotateCcw } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage } from '../core/museum-media';
import { PassportService } from '../core/passport.service';
import { Category, EraType, Invention } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-collections-page',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#00F5FF]">
          <lucide-icon [img]="LayersIcon" class="h-4 w-4" />
          ARCHIVE CATALOG // SEARCH & FILTER
        </div>
        <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
          COLLECTIONS
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
          Search across all museum inventions, filter by category, year, or era, and save your favorites.
        </p>
      </div>

      <!-- Search & Filter Bar -->
      <div class="cyber-glass mt-8 rounded-2xl border border-white/10 p-5">
        <div class="grid gap-4 md:grid-cols-12">
          <!-- Search Input -->
          <div class="relative md:col-span-5">
            <lucide-icon [img]="SearchIcon" class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#00F5FF]" />
            <input
              type="text"
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              placeholder="Search inventions, impact, keywords..."
              class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 py-2.5 pr-4 pl-10 text-sm text-[#F1F5F9] placeholder-[#94A3B8]/60 focus:border-[#00F5FF] focus:outline-none" />
          </div>

          <!-- Category Filter -->
          <div class="md:col-span-3">
            <select
              [ngModel]="selectedCategory()"
              (ngModelChange)="selectedCategory.set($event)"
              aria-label="Filter by category"
              class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
              <option value="">All Categories</option>
              @for (cat of categories(); track cat.id) {
                <option [value]="cat.slug">{{ cat.name }}</option>
              }
            </select>
          </div>

          <!-- Year Filter -->
          <div class="md:col-span-2">
            <select
              [ngModel]="selectedYear()"
              (ngModelChange)="selectedYear.set($event)"
              aria-label="Filter by year"
              class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 font-mono text-sm text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
              <option value="">All Years</option>
              @for (yr of availableYears(); track yr) {
                <option [value]="yr">{{ yr }}</option>
              }
            </select>
          </div>

          <!-- Era Filter -->
          <div class="md:col-span-2">
            <select
              [ngModel]="selectedEra()"
              (ngModelChange)="selectedEra.set($event)"
              aria-label="Filter by era"
              class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
              <option value="ALL">All Eras</option>
              <option value="HISTORICAL_FACT">2006–2025 History</option>
              <option value="FICTIONAL_FUTURE">2026–2046 Future</option>
            </select>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-xs text-[#94A3B8]">
          <span>SHOWING {{ filteredInventions().length }} OF {{ inventions().length }} INVENTIONS</span>
          @if (searchQuery() || selectedCategory() || selectedYear() || selectedEra() !== 'ALL') {
            <button
              type="button"
              (click)="resetFilters()"
              class="inline-flex items-center gap-1.5 text-[#00F5FF] hover:underline">
              <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" /> RESET
            </button>
          }
        </div>
      </div>

      <!-- Results Grid -->
      @if (loading()) {
        <div class="mt-8 grid gap-6 md:grid-cols-3">
          @for (n of [1,2,3,4,5,6]; track n) {
            <div class="h-72 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
          }
        </div>
      } @else if (filteredInventions().length === 0) {
        <div class="cyber-glass mt-10 rounded-2xl border border-white/10 p-12 text-center">
          <p class="text-sm text-[#94A3B8]">No inventions match your search criteria.</p>
          <button
            type="button"
            (click)="resetFilters()"
            class="mt-4 rounded-xl border border-[#00F5FF]/50 bg-[#00F5FF]/10 px-4 py-2 font-mono text-xs text-[#00F5FF]">
            CLEAR FILTERS
          </button>
        </div>
      } @else {
        <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          @for (inv of filteredInventions(); track inv.id) {
            <article class="cyber-glass group flex flex-col overflow-hidden rounded-2xl border border-white/10 transition duration-300 hover:-translate-y-1 hover:border-[#00F5FF]/50">
              <div class="relative h-44 overflow-hidden bg-[#08080D]">
                <img
                  [src]="getInventionImage(inv)"
                  [alt]="inv.title"
                  class="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#11111B] via-transparent to-transparent"></div>
                <span class="absolute top-3 left-3 rounded-md border border-white/20 bg-[#08080D]/85 px-2.5 py-1 font-mono text-xs font-bold text-[#00F5FF]">
                  {{ inv.discoveryYear }}
                </span>
                <span class="absolute top-3 right-3 rounded-md border border-white/15 bg-[#08080D]/80 px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                  {{ inv.category.name }}
                </span>
              </div>

              <div class="flex flex-1 flex-col p-5">
                <app-era-badge [era]="inv.eraType" />
                <h2 class="mt-3 font-display text-lg font-bold text-[#F1F5F9] group-hover:text-[#00F5FF]">
                  {{ inv.title }}
                </h2>
                <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
                  {{ inv.summary }}
                </p>

                <div class="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    (click)="passport.toggleFavorite(inv.id)"
                    class="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition"
                    [class]="passport.isFavorite(inv.id)
                      ? 'border-[#FF2E93]/60 bg-[#FF2E93]/15 text-[#FF2E93]'
                      : 'border-white/15 text-[#94A3B8] hover:border-[#FF2E93]/40 hover:text-[#F1F5F9]'">
                    <lucide-icon [img]="BookmarkIcon" class="h-3.5 w-3.5" />
                    {{ passport.isFavorite(inv.id) ? 'SAVED' : 'FAVORITE' }}
                  </button>

                  <a
                    [routerLink]="['/discovery', inv.slug]"
                    class="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#00F5FF] hover:underline">
                    OPEN <lucide-icon [img]="ArrowIcon" class="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class CollectionsPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);
  readonly passport = inject(PassportService);

  readonly SearchIcon = Search;
  readonly BookmarkIcon = Bookmark;
  readonly ArrowIcon = ArrowUpRight;
  readonly LayersIcon = Layers;
  readonly ResetIcon = RotateCcw;

  readonly inventions = signal<Invention[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);

  getInventionImage = resolveInventionImage;

  readonly searchQuery = signal('');
  readonly selectedCategory = signal('');
  readonly selectedYear = signal('');
  readonly selectedEra = signal<'ALL' | EraType>('ALL');

  readonly availableYears = computed(() => {
    const years = new Set(this.inventions().map((i) => i.discoveryYear));
    return Array.from(years).sort((a, b) => a - b);
  });

  readonly filteredInventions = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const yr = this.selectedYear();
    const era = this.selectedEra();

    return this.inventions().filter((inv) => {
      if (cat && inv.category.slug !== cat) return false;
      if (yr && String(inv.discoveryYear) !== String(yr)) return false;
      if (era !== 'ALL' && inv.eraType !== era) return false;
      if (q) {
        const hay = `${inv.title} ${inv.summary} ${inv.humanImpact} ${inv.category.name} ${inv.discoveryYear}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  ngOnInit() {
    this.api.getCategories().subscribe({ next: (c) => this.categories.set(c) });
    this.api.getInventions().subscribe({
      next: (items) => {
        this.inventions.set(items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.selectedYear.set('');
    this.selectedEra.set('ALL');
  }
}
