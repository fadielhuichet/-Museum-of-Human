import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowRight, Clock, Compass, Sparkles } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage, resolveRoomImage } from '../core/museum-media';
import { Exhibition, Invention, TimelineEvent } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';
import { PinguGameComponent } from '../shared/pingu-game.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent, PinguGameComponent],
  template: `
    <!-- Cinematic Cyberpunk Hero -->
    <section class="relative flex min-h-[calc(100vh-65px)] items-center overflow-hidden border-b border-white/10">
      <img
        src="/assets/images/hero-museum-atrium.jpg"
        alt="HUMANITY 2046 Futuristic Digital Museum Atrium"
        class="absolute inset-0 h-full w-full scale-105 object-cover opacity-30 saturate-150" />
      <div class="absolute inset-0 bg-gradient-to-b from-[#08080D]/80 via-[#08080D]/65 to-[#08080D]"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-[#08080D]/95 via-[#08080D]/60 to-transparent"></div>

      <div class="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#00F5FF]/12 blur-[120px]"></div>
      <div class="pointer-events-none absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-[#FF2E93]/12 blur-[130px]"></div>

      <div class="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div class="max-w-3xl">
          

          <h1 class="mt-7 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F1F5F9] sm:text-6xl lg:text-7xl">
            THE FUTURE IS
            <span class="block bg-gradient-to-r from-[#00F5FF] via-[#F1F5F9] to-[#FF2E93] bg-clip-text text-transparent">
              OUR HISTORY.
            </span>
          </h1>

          <p class="mt-6 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-xl">
            Explore 40 years of human achievements, scientific discoveries and technological revolutions.
          </p>
          <p class="mt-3 max-w-2xl font-mono text-xs leading-relaxed text-[#94A3B8]/85">
            NUIT DE L’INFO 2026 // Returned from a brief glimpse of 2046 before memories fade—preserving the breakthroughs of visionary scientists, Concours Lépine inventors, engaged collectives, and happy accidents.
          </p>

          <div class="mt-10 flex flex-wrap items-center gap-4">
            <a
              routerLink="/museum"
              data-game-platform
              class="group inline-flex items-center gap-3 rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#00F5FF] shadow-[0_0_25px_-5px_rgba(0,245,255,0.45)] backdrop-blur-md transition duration-200 hover:bg-[#00F5FF] hover:text-[#08080D]">
              ENTER THE MUSEUM
              <lucide-icon [img]="ArrowIcon" class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>

            <a
              routerLink="/timeline"
              data-game-platform
              class="group inline-flex items-center gap-3 rounded-xl border border-[#FF2E93]/50 bg-[#11111B]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#F1F5F9] backdrop-blur-md transition duration-200 hover:border-[#FF2E93] hover:bg-[#FF2E93]/15 hover:text-[#FF2E93]">
              <lucide-icon [img]="ClockIcon" class="h-4 w-4 text-[#FF2E93]" />
              EXPLORE THE TIMELINE
            </a>

            <app-pingu-game />
          </div>

          <div class="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div data-game-platform class="relative rounded-lg p-1">
              <span data-game-item class="mb-1 inline-block rounded-full border border-[#00F5FF]/50 bg-[#00F5FF]/15 px-2 py-0.5 font-mono text-[10px] text-[#00F5FF]">
                ★ MEMORY 01
              </span>
              <div class="font-display text-xl font-bold text-[#00F5FF] sm:text-2xl">2006–2025</div>
              <div class="mt-1 font-mono text-[11px] tracking-wider text-[#94A3B8]">VERIFIED HISTORY</div>
            </div>
            <div data-game-platform class="rounded-lg p-1">
              <div class="font-display text-xl font-bold text-[#FF2E93] sm:text-2xl">2026–2046</div>
              <div class="mt-1 font-mono text-[11px] tracking-wider text-[#94A3B8]">FUTURE SCENARIOS</div>
            </div>
            <div data-game-platform class="relative rounded-lg p-1">
              <button type="button" data-game-shield class="mb-1 rounded-full border border-[#8B5CF6]/50 bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-[10px] text-[#8B5CF6]">
                ⛨ HTML SHIELD
              </button>
              <div class="font-display text-xl font-bold text-[#8B5CF6] sm:text-2xl">{{ exhibitions().length || 8 }} ROOMS</div>
              <div class="mt-1 font-mono text-[11px] tracking-wider text-[#94A3B8]">VIRTUAL WINGS</div>
            </div>
          </div>

          <!-- HTML <ul> Ladder + <button> Bounce Pad for Pingu -->
          <div class="mt-6 flex flex-wrap items-center gap-4">
            <ul data-game-ladder class="flex items-center gap-2 rounded-xl border border-white/10 bg-[#11111B]/70 px-3 py-1.5 font-mono text-[10px] text-[#94A3B8]">
              <li class="text-[#00F5FF]">≡ &lt;ul&gt; LADDER</li>
              <li>·</li>
              <li>2006</li>
              <li>·</li>
              <li>2026</li>
              <li>·</li>
              <li>2046</li>
            </ul>
            <button type="button" data-game-bounce class="rounded-xl border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#FF2E93]">
              ▲ &lt;button&gt; BOOST PAD
            </button>
            <span data-game-item class="rounded-full border border-[#FF2E93]/50 bg-[#FF2E93]/15 px-2.5 py-1 font-mono text-[10px] text-[#FF2E93]">
              ★ MEMORY 02
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Introduction + Featured Inventions -->
    @if (featuredInventions().length > 0) {
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p class="font-mono text-xs tracking-[0.2em] text-[#00F5FF]">CURATED HIGHLIGHTS</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-wide text-[#F1F5F9] sm:text-3xl">
              Featured Discoveries
            </h2>
          </div>
          <a routerLink="/collections" class="inline-flex items-center gap-1.5 font-mono text-xs text-[#00F5FF] hover:underline">
            BROWSE ALL COLLECTIONS <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
          </a>
        </div>

        <div class="mt-8 grid gap-6 md:grid-cols-3">
          @for (inv of featuredInventions(); track inv.id; let idx = $index) {
            <a
              [routerLink]="['/discovery', inv.slug]"
              data-game-platform
              class="cyber-glass group flex flex-col overflow-hidden rounded-2xl border border-white/10 transition duration-300 hover:-translate-y-1 hover:border-[#00F5FF]/50">
              <div class="relative h-44 overflow-hidden bg-[#08080D]">
                <img [src]="getInventionImage(inv)" [alt]="inv.title" class="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#11111B] via-transparent to-transparent"></div>
                <span class="absolute top-3 left-3 rounded-md border border-white/20 bg-[#08080D]/85 px-2.5 py-1 font-mono text-xs font-bold text-[#00F5FF]">
                  {{ inv.discoveryYear }}
                </span>
                @if (idx === 1) {
                  <span data-game-item class="absolute top-3 right-3 rounded-full border border-[#00F5FF]/60 bg-[#08080D]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#00F5FF]">
                    ★ MEMORY 03
                  </span>
                }
              </div>
              <div class="flex flex-1 flex-col p-5">
                <app-era-badge [era]="inv.eraType" />
                <h3 class="mt-3 font-display text-lg font-bold text-[#F1F5F9] group-hover:text-[#00F5FF]">
                  {{ inv.title }}
                </h3>
                <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
                  {{ inv.summary }}
                </p>
              </div>
            </a>
          }
        </div>
      </section>
    }

    <!-- Exhibition Categories / Rooms Preview -->
    @if (exhibitions().length > 0) {
      <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p class="font-mono text-xs tracking-[0.2em] text-[#8B5CF6]">VIRTUAL MUSEUM WINGS</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-wide text-[#F1F5F9] sm:text-3xl">
              Thematic Exhibition Rooms
            </h2>
          </div>
          <a routerLink="/museum" class="inline-flex items-center gap-1.5 font-mono text-xs text-[#8B5CF6] hover:underline">
            ENTER VIRTUAL TOUR <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
          </a>
        </div>

        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (room of exhibitions().slice(0, 8); track room.id; let rIdx = $index) {
            <a
              [routerLink]="['/museum', room.slug]"
              data-game-platform
              class="group relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#11111B] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6]/60">
              <img [src]="getRoomImage(room)" [alt]="room.title" class="absolute inset-0 h-full w-full object-cover opacity-30 transition duration-500 group-hover:scale-105 group-hover:opacity-45" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#08080D] via-[#08080D]/70 to-transparent"></div>
              <div class="relative z-10 flex items-center justify-between">
                <span class="font-mono text-[10px] tracking-widest text-[#00F5FF]">
                  ROOM 0{{ room.displayOrder }}
                </span>
                @if (rIdx === 2) {
                  <span data-game-item class="rounded-full border border-[#8B5CF6]/60 bg-[#08080D]/85 px-2 py-0.5 font-mono text-[10px] text-[#8B5CF6]">
                    ★ MEMORY 04
                  </span>
                }
              </div>
              <div class="relative z-10">
                <h3 class="font-display text-base font-bold text-[#F1F5F9] group-hover:text-[#00F5FF]">
                  {{ room.title }}
                </h3>
                <p class="mt-1 line-clamp-1 text-xs text-[#94A3B8]">{{ room.subtitle }}</p>
              </div>
            </a>
          }
        </div>
      </section>
    }

    <!-- 2006–2046 Timeline Preview -->
    @if (timelinePreview().length > 0) {
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="cyber-glass rounded-2xl border border-white/10 p-6 sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p class="font-mono text-xs tracking-[0.2em] text-[#FF2E93]">CHRONOLOGY PREVIEW // 2006–2046</p>
              <h2 class="mt-1.5 font-display text-2xl font-bold text-[#F1F5F9]">
                Forty Years of Evolution
              </h2>
            </div>
            <a
              routerLink="/timeline"
              class="inline-flex items-center gap-2 rounded-xl border border-[#FF2E93]/50 bg-[#FF2E93]/15 px-4 py-2.5 font-mono text-xs font-semibold text-[#FF2E93] transition hover:bg-[#FF2E93] hover:text-[#08080D]">
              FULL TIMELINE <lucide-icon [img]="ArrowIcon" class="h-3.5 w-3.5" />
            </a>
          </div>

          <div class="mt-6 grid gap-4 md:grid-cols-4">
            @for (ev of timelinePreview(); track ev.id; let tIdx = $index) {
              <div data-game-platform class="relative rounded-xl border border-white/10 bg-[#08080D]/70 p-4">
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="font-display text-lg font-bold"
                    [class]="ev.eraType === 'HISTORICAL_FACT' ? 'text-[#00F5FF]' : 'text-[#FF2E93]'">
                    {{ ev.year }}
                  </span>
                  @if (tIdx === 3) {
                    <span data-game-item class="rounded-full border border-[#FF2E93]/60 bg-[#FF2E93]/15 px-2 py-0.5 font-mono text-[10px] text-[#FF2E93]">
                      ★ MEMORY 05
                    </span>
                  } @else {
                    <span class="font-mono text-[10px] text-[#94A3B8]">
                      {{ ev.eraType === 'HISTORICAL_FACT' ? 'HISTORY' : '2046' }}
                    </span>
                  }
                </div>
                <h3 class="mt-2 font-display text-sm font-semibold text-[#F1F5F9]">{{ ev.title }}</h3>
                <p class="mt-1.5 line-clamp-2 text-xs text-[#94A3B8]">{{ ev.description }}</p>
              </div>
            }
          </div>
        </div>
      </section>
    }
  `
})
export class LandingPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly ArrowIcon = ArrowRight;
  readonly ClockIcon = Clock;
  readonly CompassIcon = Compass;
  readonly SparklesIcon = Sparkles;

  readonly featuredInventions = signal<Invention[]>([]);
  readonly exhibitions = signal<Exhibition[]>([]);
  readonly timelinePreview = signal<TimelineEvent[]>([]);

  getInventionImage = resolveInventionImage;
  getRoomImage = resolveRoomImage;

  ngOnInit() {
    this.api.getInventions().subscribe({
      next: (list) => {
        const featured = list.filter((i) => i.featured).slice(0, 3);
        this.featuredInventions.set(featured.length > 0 ? featured : list.slice(0, 3));
      }
    });
    this.api.getExhibitions().subscribe({
      next: (rooms) => this.exhibitions.set(rooms)
    });
    this.api.getTimeline().subscribe({
      next: (events) => {
        if (events.length <= 4) {
          this.timelinePreview.set(events);
        } else {
          const indices = [0, Math.floor(events.length / 3), Math.floor((events.length * 2) / 3), events.length - 1];
          this.timelinePreview.set(indices.map((i) => events[i]));
        }
      }
    });
  }
}
