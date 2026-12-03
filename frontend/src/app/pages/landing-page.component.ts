import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  ArrowRight,
  Sparkles,
  Clock,
  Compass,
  Bot,
  FlaskConical,
  BarChart3,
  MessageSquareQuote
} from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { CuratorUiService } from '../core/curator-ui.service';
import { Exhibition, Invention } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    <!-- Time Travel Portal Entrance Overlay -->
    @if (portalActive()) {
      <div class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030611]/95 px-6 text-center backdrop-blur-xl"
           role="dialog"
           aria-modal="true"
           aria-label="Time Travel Portal Entrance">
        <div class="relative flex h-64 w-64 items-center justify-center">
          <div class="absolute inset-0 animate-spin rounded-full border border-cyan-400/30" style="animation-duration: 8s;"></div>
          <div class="absolute inset-4 animate-spin rounded-full border border-violet-400/40" style="animation-duration: 5s; animation-direction: reverse;"></div>
          <div class="absolute inset-8 rounded-full border border-amber-400/30 bg-cyan-500/5 shadow-[0_0_80px_rgba(34,211,238,0.35)]"></div>
          <div class="relative z-10">
            <div class="font-mono-tech text-xs tracking-[0.25em] text-cyan-300 uppercase">Chrono Transit</div>
            <div class="mt-2 font-display text-6xl font-bold tracking-tight text-white">
              {{ portalYear() }}
            </div>
            <div class="mt-2 text-xs text-slate-300">
              {{ portalYear() <= 2025 ? 'Verified Historical Baseline' : 'Entering Fictional 2046 Horizon' }}
            </div>
          </div>
        </div>

        <p class="mt-8 max-w-md text-sm text-slate-300">
          Calibrating 40 years of human breakthroughs—bridging real scientific history with imaginative scenarios for 2046.
        </p>

        <button
          type="button"
          (click)="completePortalNow()"
          class="mt-6 rounded-full border border-slate-700 px-5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-400 hover:text-white">
          Skip Transit & Enter Museum →
        </button>
      </div>
    }

    <!-- Hero Section -->
    <section class="relative overflow-hidden border-b border-slate-800/80">
      <div class="absolute inset-0">
        <img
          src="/assets/images/hero-museum-atrium.jpg"
          alt="HUMANITY 2046 architectural digital museum atrium"
          class="h-full w-full object-cover object-center opacity-55" />
        <div class="absolute inset-0 bg-gradient-to-b from-[#050814]/80 via-[#050814]/75 to-[#050814]"></div>
        <div class="absolute inset-0 bg-gradient-to-r from-[#050814] via-[#050814]/65 to-transparent"></div>
      </div>

      <div class="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div class="max-w-3xl">
          <div class="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium tracking-wide text-cyan-200">
            <lucide-icon [img]="SparklesIcon" class="h-3.5 w-3.5" />
            Nuit de l'Info 2026 · Digital Time Exhibition
          </div>

          <h1 class="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            HUMANITY 2046
          </h1>
          <p class="mt-3 font-display text-xl font-medium text-cyan-300 sm:text-2xl">
            “The Future We Built. The Stories We Keep.”
          </p>
          <p class="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Step into 2046 and look back across forty transformative years. Explore verified scientific milestones from
            <span class="font-semibold text-cyan-200">2006–2025</span> alongside creative fictional scenarios imagined for
            <span class="font-semibold text-violet-200">2026–2046</span>.
          </p>

          <div class="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              (click)="launchTimePortal()"
              class="portal-glow-cyan inline-flex items-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">
              <lucide-icon [img]="ClockIcon" class="h-4 w-4" />
              Enter the 2046 Time Portal
              <lucide-icon [img]="ArrowRightIcon" class="h-4 w-4" />
            </button>

            <a
              routerLink="/museum"
              class="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:border-cyan-400/60 hover:bg-slate-800/80">
              <lucide-icon [img]="CompassIcon" class="h-4 w-4 text-cyan-300" />
              Tour the 8 Exhibition Wings
            </a>

            <button
              type="button"
              (click)="curator.openDrawer()"
              class="inline-flex items-center gap-2 rounded-xl border border-violet-400/35 bg-violet-500/10 px-5 py-3.5 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              Ask AI Curator
            </button>
          </div>
        </div>

        <!-- Architectural Metrics Strip -->
        <div class="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div class="museum-glass rounded-2xl p-4">
            <div class="font-mono-tech text-2xl font-bold text-cyan-300">40 Years</div>
            <div class="mt-1 text-xs text-slate-400">2006–2025 History & 2026–2046 Fiction</div>
          </div>
          <div class="museum-glass rounded-2xl p-4">
            <div class="font-mono-tech text-2xl font-bold text-white">8 Wings</div>
            <div class="mt-1 text-xs text-slate-400">Themed Immersive Galleries</div>
          </div>
          <div class="museum-glass rounded-2xl p-4">
            <div class="font-mono-tech text-2xl font-bold text-violet-300">24 Exhibits</div>
            <div class="mt-1 text-xs text-slate-400">Story-driven Invention Dossiers</div>
          </div>
          <div class="museum-glass rounded-2xl p-4">
            <div class="font-mono-tech text-2xl font-bold text-amber-300">4 Labs</div>
            <div class="mt-1 text-xs text-slate-400">What-If Simulator, Impact, Quiz & Capsule</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Honest Framing Banner -->
    <section class="border-b border-slate-800/70 bg-[#070C1A]">
      <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div class="flex items-center gap-3 text-sm text-slate-300">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-400"></span>
          <span><strong class="text-white">2006–2025:</strong> Grounded in real scientific & cultural milestones.</span>
        </div>
        <div class="flex items-center gap-3 text-sm text-slate-300">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400"></span>
          <span><strong class="text-white">2026–2046:</strong> Explicitly marked creative fictional foresight—never presented as verified fact.</span>
        </div>
      </div>
    </section>

    <!-- 8 Exhibition Wings Preview -->
    <section class="hairline-grid py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div class="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">Architectural Floorplan</div>
            <h2 class="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Eight Thematic Exhibition Wings</h2>
          </div>
          <a routerLink="/museum" class="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200">
            Explore full museum directory <lucide-icon [img]="ArrowRightIcon" class="h-4 w-4" />
          </a>
        </div>

        @if (loading()) {
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (item of [1,2,3,4,5,6,7,8]; track item) {
              <div class="h-72 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"></div>
            }
          </div>
        } @else if (errorMsg()) {
          <div class="mt-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
            {{ errorMsg() }}
          </div>
        } @else {
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (room of exhibitions(); track room.id) {
              <a
                [routerLink]="['/museum', room.slug]"
                class="group relative flex h-80 flex-col justify-end overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/50">
                <img
                  [src]="room.heroImageUrl"
                  [alt]="room.title"
                  class="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/70 to-transparent"></div>
                <div class="relative z-10">
                  <div class="flex items-center justify-between">
                    <span class="font-mono-tech text-[11px] text-slate-400">WING 0{{ room.displayOrder }}</span>
                    <span class="h-2 w-2 rounded-full" [style.background]="room.themeColor"></span>
                  </div>
                  <h3 class="mt-2 font-display text-lg font-semibold text-white group-hover:text-cyan-200">
                    {{ room.title }}
                  </h3>
                  <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {{ room.subtitle }}
                  </p>
                </div>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- Featured Artifacts & Interactive Labs -->
    <section class="border-t border-slate-800/80 bg-[#070B18] py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-12 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <div class="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-300">Interactive Experiences</div>
            <h2 class="mt-2 font-display text-3xl font-bold text-white">Beyond Passive Reading</h2>
            <p class="mt-4 text-sm leading-relaxed text-slate-300">
              Test hypothetical policies in the What-If Machine, compare observed vs. simulated indicators in the Hall of Human Impact, and seal your own reflection inside the 2046 Time Capsule.
            </p>

            <div class="mt-8 space-y-3">
              <a routerLink="/simulator" class="museum-panel flex items-center justify-between rounded-2xl p-4 transition hover:border-violet-400/50">
                <div class="flex items-center gap-3.5">
                  <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <lucide-icon [img]="FlaskIcon" class="h-5 w-5" />
                  </div>
                  <div>
                    <div class="font-display text-sm font-semibold text-white">What-If Future Simulator</div>
                    <div class="text-xs text-slate-400">Test positive impacts & systemic risks</div>
                  </div>
                </div>
                <lucide-icon [img]="ArrowRightIcon" class="h-4 w-4 text-slate-400" />
              </a>

              <a routerLink="/impact" class="museum-panel flex items-center justify-between rounded-2xl p-4 transition hover:border-cyan-400/50">
                <div class="flex items-center gap-3.5">
                  <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <lucide-icon [img]="BarChartIcon" class="h-5 w-5" />
                  </div>
                  <div>
                    <div class="font-display text-sm font-semibold text-white">Hall of Human Impact</div>
                    <div class="text-xs text-slate-400">Observed trends & labeled 2046 projections</div>
                  </div>
                </div>
                <lucide-icon [img]="ArrowRightIcon" class="h-4 w-4 text-slate-400" />
              </a>

              <a routerLink="/capsule" class="museum-panel flex items-center justify-between rounded-2xl p-4 transition hover:border-amber-400/50">
                <div class="flex items-center gap-3.5">
                  <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                    <lucide-icon [img]="CapsuleIcon" class="h-5 w-5" />
                  </div>
                  <div>
                    <div class="font-display text-sm font-semibold text-white">2046 Future Message Capsule</div>
                    <div class="text-xs text-slate-400">Leave a collective note for humanity</div>
                  </div>
                </div>
                <lucide-icon [img]="ArrowRightIcon" class="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>

          <div class="lg:col-span-7">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-xl font-semibold text-white">Curated Breakthroughs</h3>
              <a routerLink="/portal" class="text-xs font-medium text-cyan-300 hover:underline">View full 2006–2046 timeline →</a>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              @for (inv of featuredInventions(); track inv.id) {
                <a
                  [routerLink]="['/discovery', inv.slug]"
                  class="museum-panel group flex flex-col justify-between rounded-2xl p-5 transition hover:border-cyan-400/45">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-mono-tech text-xs font-semibold text-cyan-300">{{ inv.discoveryYear }}</span>
                      <app-era-badge [era]="inv.eraType" />
                    </div>
                    <h4 class="mt-3 font-display text-base font-semibold text-white group-hover:text-cyan-200">
                      {{ inv.title }}
                    </h4>
                    <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {{ inv.summary }}
                    </p>
                  </div>
                  <div class="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                    <span>{{ inv.exhibition.title }}</span>
                    <span class="text-cyan-300 group-hover:translate-x-0.5 transition">Read story →</span>
                  </div>
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class LandingPageComponent implements OnInit, OnDestroy {
  private readonly api = inject(MuseumApiService);
  private readonly router = inject(Router);
  readonly curator = inject(CuratorUiService);

  readonly ArrowRightIcon = ArrowRight;
  readonly SparklesIcon = Sparkles;
  readonly ClockIcon = Clock;
  readonly CompassIcon = Compass;
  readonly BotIcon = Bot;
  readonly FlaskIcon = FlaskConical;
  readonly BarChartIcon = BarChart3;
  readonly CapsuleIcon = MessageSquareQuote;

  readonly exhibitions = signal<Exhibition[]>([]);
  readonly featuredInventions = signal<Invention[]>([]);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);

  readonly portalActive = signal(false);
  readonly portalYear = signal(2026);
  private portalTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit() {
    this.api.getExhibitions().subscribe({
      next: (rooms) => {
        this.exhibitions.set(rooms);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load museum wings. Ensure the backend service is running.');
        this.loading.set(false);
      }
    });

    this.api.getInventions().subscribe({
      next: (items) => {
        this.featuredInventions.set(items.filter((i) => i.featured).slice(0, 4));
      }
    });
  }

  launchTimePortal() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.router.navigate(['/portal']);
      return;
    }

    this.portalYear.set(2026);
    this.portalActive.set(true);
    this.portalTimer = setInterval(() => {
      const next = this.portalYear() + 1;
      if (next >= 2046) {
        this.portalYear.set(2046);
        this.clearPortalTimer();
        setTimeout(() => this.completePortalNow(), 450);
      } else {
        this.portalYear.set(next);
      }
    }, 85);
  }

  completePortalNow() {
    this.clearPortalTimer();
    this.portalActive.set(false);
    this.router.navigate(['/portal']);
  }

  private clearPortalTimer() {
    if (this.portalTimer) {
      clearInterval(this.portalTimer);
      this.portalTimer = null;
    }
  }

  ngOnDestroy() {
    this.clearPortalTimer();
  }
}
