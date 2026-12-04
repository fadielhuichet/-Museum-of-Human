import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Bot,
  Cpu,
  Globe2,
  Lightbulb,
  ShieldAlert,
  Sparkles
} from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage } from '../core/museum-media';
import { PassportService } from '../core/passport.service';
import { CuratorUiService } from '../core/curator-ui.service';
import { Invention } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-discovery-detail-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    @if (loading()) {
      <div class="mx-auto max-w-5xl px-4 py-16">
        <div class="h-80 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
      </div>
    } @else if (!invention()) {
      <div class="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 class="font-display text-2xl font-bold text-[#F1F5F9]">Invention Record Not Found</h1>
        <a routerLink="/museum" class="mt-4 inline-block font-mono text-xs text-[#00F5FF] hover:underline">
          ← RETURN TO MUSEUM
        </a>
      </div>
    } @else {
      <article class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <!-- Top Actions -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <a
            [routerLink]="['/museum', invention()!.exhibition.slug]"
            class="inline-flex items-center gap-2 font-mono text-xs text-[#94A3B8] transition hover:text-[#00F5FF]">
            <lucide-icon [img]="BackIcon" class="h-4 w-4" />
            BACK TO {{ invention()!.exhibition.title.toUpperCase() }}
          </a>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              (click)="passport.toggleFavorite(invention()!.id)"
              class="inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-xs font-semibold transition"
              [class]="passport.isFavorite(invention()!.id)
                ? 'border-[#FF2E93]/60 bg-[#FF2E93]/15 text-[#FF2E93]'
                : 'border-white/15 bg-[#11111B] text-[#F1F5F9] hover:border-[#FF2E93]/50 hover:text-[#FF2E93]'">
              <lucide-icon [img]="BookmarkIcon" class="h-4 w-4" />
              {{ passport.isFavorite(invention()!.id) ? 'SAVED IN FAVORITES' : 'ADD TO FAVORITES' }}
            </button>

            <button
              type="button"
              (click)="curator.openDrawer('Tell me more about ' + invention()!.title + ' and its impact on humanity.')"
              class="inline-flex items-center gap-2 rounded-xl border border-[#00F5FF]/50 bg-[#00F5FF]/10 px-4 py-2 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              ASK AI GUIDE
            </button>
          </div>
        </div>

        <!-- Visual Banner -->
        <div class="cyber-glass relative mt-6 overflow-hidden rounded-2xl border border-white/10">
          <img
            [src]="getInventionImage(invention()!)"
            [alt]="invention()!.title"
            class="h-64 w-full object-cover opacity-60 sm:h-80" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#08080D] via-[#08080D]/60 to-transparent"></div>

          <div class="relative z-10 -mt-24 px-6 pb-8 sm:px-10">
            <div class="flex flex-wrap items-center gap-3">
              <span class="rounded-lg border border-[#00F5FF]/50 bg-[#08080D]/90 px-3 py-1 font-display text-sm font-bold text-[#00F5FF]">
                {{ invention()!.discoveryYear }}
              </span>
              <app-era-badge [era]="invention()!.eraType" />
              <span class="rounded-full border border-white/15 bg-[#11111B]/80 px-3 py-1 font-mono text-[11px] text-[#94A3B8]">
                {{ invention()!.category.name }}
              </span>
            </div>

            <h1 class="mt-4 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-4xl">
              {{ invention()!.title }}
            </h1>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              {{ invention()!.summary }}
            </p>
          </div>
        </div>

        <!-- Detailed Exhibition Panels -->
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          <section class="cyber-glass rounded-2xl border border-white/10 p-6">
            <h2 class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#FF2E93]">
              <lucide-icon [img]="ProblemIcon" class="h-4 w-4" />
              Problem Solved
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-[#F1F5F9]">
              {{ invention()!.problemSolved }}
            </p>
          </section>

          <section class="cyber-glass rounded-2xl border border-white/10 p-6">
            <h2 class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
              <lucide-icon [img]="CpuIcon" class="h-4 w-4" />
              How It Works
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              {{ invention()!.howItWorks }}
            </p>
          </section>

          <section class="cyber-glass rounded-2xl border border-[#00F5FF]/25 p-6">
            <h2 class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#00F5FF]">
              <lucide-icon [img]="GlobeIcon" class="h-4 w-4" />
              Impact on Humanity
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-[#F1F5F9]">
              {{ invention()!.humanImpact }}
            </p>
          </section>

          @if (invention()!.story2046 || invention()!.ethicsChallenges) {
            <section class="cyber-glass rounded-2xl border border-white/10 p-6">
              <h2 class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
                <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
                2046 Perspective & Ethics
              </h2>
              @if (invention()!.story2046) {
                <p class="mt-3 text-sm leading-relaxed text-[#94A3B8]">{{ invention()!.story2046 }}</p>
              }
              @if (invention()!.ethicsChallenges) {
                <p class="mt-3 flex items-start gap-2 rounded-xl border border-[#FF2E93]/20 bg-[#08080D]/60 p-3 text-xs text-[#94A3B8]">
                  <lucide-icon [img]="ShieldIcon" class="mt-0.5 h-4 w-4 shrink-0 text-[#FF2E93]" />
                  <span>{{ invention()!.ethicsChallenges }}</span>
                </p>
              }
            </section>
          }
        </div>

        <!-- Related Inventions -->
        @if (relatedInventions().length > 0) {
          <section class="mt-14 border-t border-white/10 pt-10">
            <h2 class="font-display text-xl font-bold text-[#F1F5F9]">Related Exhibits in {{ invention()!.exhibition.title }}</h2>
            <div class="mt-6 grid gap-5 md:grid-cols-2">
              @for (rel of relatedInventions(); track rel.id) {
                <a
                  [routerLink]="['/discovery', rel.slug]"
                  class="cyber-glass group flex items-center gap-4 rounded-2xl border border-white/10 p-4 transition hover:border-[#00F5FF]/50">
                  <img [src]="getInventionImage(rel)" [alt]="rel.title" class="h-20 w-24 shrink-0 rounded-xl object-cover opacity-80 group-hover:opacity-100" />
                  <div class="min-w-0 flex-1">
                    <div class="font-mono text-xs font-bold text-[#00F5FF]">{{ rel.discoveryYear }}</div>
                    <h3 class="mt-0.5 truncate font-display text-base font-bold text-[#F1F5F9] group-hover:text-[#00F5FF]">
                      {{ rel.title }}
                    </h3>
                    <p class="mt-1 line-clamp-1 text-xs text-[#94A3B8]">{{ rel.summary }}</p>
                  </div>
                  <lucide-icon [img]="ArrowIcon" class="h-4 w-4 shrink-0 text-[#00F5FF]" />
                </a>
              }
            </div>
          </section>
        }
      </article>
    }
  `
})
export class DiscoveryDetailPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(MuseumApiService);
  readonly passport = inject(PassportService);
  readonly curator = inject(CuratorUiService);

  readonly BackIcon = ArrowLeft;
  readonly ArrowIcon = ArrowUpRight;
  readonly BookmarkIcon = Bookmark;
  readonly BotIcon = Bot;
  readonly CpuIcon = Cpu;
  readonly GlobeIcon = Globe2;
  readonly ProblemIcon = Lightbulb;
  readonly ShieldIcon = ShieldAlert;
  readonly SparklesIcon = Sparkles;

  readonly invention = signal<Invention | null>(null);
  readonly relatedInventions = signal<Invention[]>([]);
  readonly loading = signal(true);

  getInventionImage = resolveInventionImage;

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) return;
      this.loading.set(true);
      this.api.getInvention(slug).subscribe({
        next: (inv) => {
          this.invention.set(inv);
          this.loading.set(false);
          this.curator.setContext(inv.exhibition.slug, inv.slug);
          this.passport.markInventionVisited(inv.id);

          this.api.getExhibition(inv.exhibition.slug).subscribe({
            next: (room) => {
              this.relatedInventions.set(
                room.inventions.filter((item) => item.slug !== inv.slug).slice(0, 2)
              );
            }
          });
        },
        error: () => {
          this.invention.set(null);
          this.loading.set(false);
        }
      });
    });
  }

  ngOnDestroy() {
    this.curator.setContext(null, null);
  }
}
