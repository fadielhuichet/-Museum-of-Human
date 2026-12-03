import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, BarChart3, Info } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { ImpactIndicator } from '../models/museum.models';

@Component({
  selector: 'app-impact-hall-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">
          <lucide-icon [img]="ChartIcon" class="h-4 w-4" />
          The Hall of Human Impact
        </div>
        <h1 class="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
          40-Year Trajectory Comparisons
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Compare historical baseline eras (2006–2025) with fictional 2026–2046 museum simulations across energy, health, orbital access, and ocean stewardship.
        </p>
      </div>

      <!-- Data Integrity Banner -->
      <div class="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-400/25 bg-slate-900/70 px-5 py-4 text-xs leading-relaxed text-slate-300">
        <lucide-icon [img]="InfoIcon" class="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
        <div>
          <strong class="text-white">Measurement Transparency:</strong>
          Solid <span class="text-cyan-300">cyan points (2006–2025)</span> denote historical reference baselines;
          dashed <span class="text-violet-300">violet points (2026–2046)</span> are explicitly labeled <strong>Museum Simulations</strong>—not real-world verified statistics.
        </div>
      </div>

      <!-- Domain Filter -->
      <div class="mt-8 flex flex-wrap gap-2">
        @for (d of domains(); track d) {
          <button
            type="button"
            (click)="selectedDomain.set(d)"
            class="rounded-xl border px-4 py-2 text-xs font-medium transition"
            [class]="selectedDomain() === d
              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'">
            {{ d }}
          </button>
        }
      </div>

      @if (loading()) {
        <div class="mt-8 h-80 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"></div>
      } @else {
        <div class="mt-8 grid gap-6 lg:grid-cols-12">
          <!-- Interactive SVG Trajectory Chart -->
          <div class="museum-panel rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="font-mono-tech text-xs uppercase text-cyan-300">{{ selectedDomain() }}</div>
                <h2 class="mt-1 font-display text-xl font-bold text-white">{{ activeMetricLabel() }}</h2>
              </div>
              <div class="flex items-center gap-4 text-[11px]">
                <span class="flex items-center gap-1.5 text-cyan-300">
                  <span class="h-2 w-4 rounded bg-cyan-400"></span> Historical Baseline
                </span>
                <span class="flex items-center gap-1.5 text-violet-300">
                  <span class="h-0.5 w-4 border-t-2 border-dashed border-violet-400"></span> 2046 Simulation
                </span>
              </div>
            </div>

            <div class="mt-6">
              <svg viewBox="0 0 600 260" class="w-full overflow-visible" role="img" [attr.aria-label]="activeMetricLabel()">
                <!-- Horizontal Grid Lines -->
                @for (line of [40, 95, 150, 205]; track line) {
                  <line x1="45" [attr.y1]="line" x2="575" [attr.y2]="line" stroke="rgba(148,163,184,0.12)" stroke-width="1" />
                }

                <!-- Historical Segment -->
                @if (historicalPolyline()) {
                  <polyline
                    fill="none"
                    stroke="#22D3EE"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [attr.points]="historicalPolyline()" />
                }

                <!-- Simulated Segment -->
                @if (simulatedPolyline()) {
                  <polyline
                    fill="none"
                    stroke="#8B5CF6"
                    stroke-width="3"
                    stroke-dasharray="7 6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [attr.points]="simulatedPolyline()" />
                }

                <!-- Data Points -->
                @for (pt of chartPoints(); track pt.id) {
                  <g>
                    <circle
                      [attr.cx]="pt.x"
                      [attr.cy]="pt.y"
                      r="6"
                      [attr.fill]="pt.dataNature === 'OBSERVED_HISTORICAL' ? '#22D3EE' : '#8B5CF6'"
                      stroke="#050814"
                      stroke-width="2" />
                    <text
                      [attr.x]="pt.x"
                      [attr.y]="pt.y - 14"
                      text-anchor="middle"
                      fill="#F1F5F9"
                      font-size="11"
                      font-family="JetBrains Mono, monospace">
                      {{ pt.value }}{{ pt.unit === '%' ? '%' : '' }}
                    </text>
                    <text
                      [attr.x]="pt.x"
                      y="242"
                      text-anchor="middle"
                      fill="#94A3B8"
                      font-size="11"
                      font-family="JetBrains Mono, monospace">
                      {{ pt.year }}
                    </text>
                  </g>
                }
              </svg>
            </div>
          </div>

          <!-- Yearly Breakdown Cards -->
          <div class="space-y-3 lg:col-span-5">
            @for (ind of domainIndicators(); track ind.id) {
              <div class="museum-panel rounded-2xl p-4">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono-tech text-base font-bold"
                        [class]="ind.dataNature === 'OBSERVED_HISTORICAL' ? 'text-cyan-300' : 'text-violet-300'">
                    {{ ind.year }}
                  </span>
                  <span class="rounded-full border px-2.5 py-0.5 text-[10px] font-medium"
                        [class]="ind.dataNature === 'OBSERVED_HISTORICAL'
                          ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200'
                          : 'border-violet-400/35 bg-violet-500/15 text-violet-200'">
                    {{ ind.dataNature === 'OBSERVED_HISTORICAL' ? 'Historical Baseline' : 'Simulated 2046 Projection' }}
                  </span>
                </div>
                <div class="mt-2 flex items-baseline gap-2">
                  <span class="font-display text-2xl font-bold text-white">{{ ind.value }}</span>
                  <span class="text-xs text-slate-400">{{ ind.unit }}</span>
                </div>
                <p class="mt-1.5 text-xs leading-relaxed text-slate-400">{{ ind.methodologyNote }}</p>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class ImpactHallPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly ChartIcon = BarChart3;
  readonly InfoIcon = Info;

  readonly indicators = signal<ImpactIndicator[]>([]);
  readonly loading = signal(true);
  readonly selectedDomain = signal('Clean Energy');

  readonly domains = computed(() => {
    const set = new Set(this.indicators().map((i) => i.domain));
    return Array.from(set);
  });

  readonly domainIndicators = computed(() =>
    this.indicators()
      .filter((i) => i.domain === this.selectedDomain())
      .sort((a, b) => a.year - b.year)
  );

  readonly activeMetricLabel = computed(() =>
    this.domainIndicators()[0]?.metricLabel ?? 'Impact Indicator'
  );

  readonly chartPoints = computed(() => {
    const items = this.domainIndicators();
    if (items.length === 0) return [];
    const maxVal = Math.max(...items.map((i) => i.value), 100);
    return items.map((item, idx) => {
      const x = items.length === 1 ? 300 : 75 + (idx * 475) / (items.length - 1);
      const y = 205 - (item.value / maxVal) * 155;
      return { ...item, x: Math.round(x), y: Math.round(y) };
    });
  });

  readonly historicalPolyline = computed(() => {
    const pts = this.chartPoints().filter((p) => p.dataNature === 'OBSERVED_HISTORICAL');
    return pts.length >= 2 ? pts.map((p) => `${p.x},${p.y}`).join(' ') : '';
  });

  readonly simulatedPolyline = computed(() => {
    const all = this.chartPoints();
    let lastHistIdx = -1;
    for (let i = all.length - 1; i >= 0; i--) {
      if (all[i].dataNature === 'OBSERVED_HISTORICAL') {
        lastHistIdx = i;
        break;
      }
    }
    const simStart = lastHistIdx >= 0 ? lastHistIdx : 0;
    const pts = all.slice(simStart);
    return pts.length >= 2 ? pts.map((p) => `${p.x},${p.y}`).join(' ') : '';
  });

  ngOnInit() {
    this.api.getImpactIndicators().subscribe({
      next: (list) => {
        this.indicators.set(list);
        if (list.length > 0) this.selectedDomain.set(list[0].domain);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
