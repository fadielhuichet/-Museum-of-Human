import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeft,
  Bookmark,
  Bot,
  Share2,
  Check,
  ShieldAlert,
  Cpu,
  Globe2,
  Sparkles
} from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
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
        <div class="h-80 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"></div>
      </div>
    } @else if (!invention()) {
      <div class="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 class="font-display text-2xl font-bold text-white">Discovery Archive Not Found</h1>
        <a routerLink="/museum" class="mt-4 inline-block text-sm text-cyan-300 hover:underline">← Return to Museum</a>
      </div>
    } @else {
      <article class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <!-- Back & Actions -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <a
            [routerLink]="['/museum', invention()!.exhibition.slug]"
            class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300">
            <lucide-icon [img]="BackIcon" class="h-4 w-4" />
            Back to {{ invention()!.exhibition.title }}
          </a>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              (click)="passport.toggleFavorite(invention()!.id)"
              class="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition"
              [class]="passport.isFavorite(invention()!.id)
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-amber-400/40'">
              <lucide-icon [img]="BookmarkIcon" class="h-4 w-4" />
              {{ passport.isFavorite(invention()!.id) ? 'Saved in Passport' : 'Save Favorite' }}
            </button>

            <button
              type="button"
              (click)="copyShareLink()"
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40">
              <lucide-icon [img]="copied() ? CheckIcon : ShareIcon" class="h-4 w-4 text-cyan-300" />
              {{ copied() ? 'Link Copied' : 'Share Discovery' }}
            </button>

            <button
              type="button"
              (click)="curator.openDrawer('Tell me more about ' + invention()!.title + ' and its ethical implications.')"
              class="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              Ask Curator
            </button>
          </div>
        </div>

        <!-- Visual Banner -->
        <div class="relative mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950">
          <img
            [src]="invention()!.imageUrl"
            [alt]="invention()!.title"
            class="h-64 w-full object-cover opacity-55 sm:h-80" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/65 to-transparent"></div>

          <div class="relative z-10 -mt-28 px-6 pb-8 sm:px-10">
            <div class="flex flex-wrap items-center gap-3">
              <span class="rounded-lg border border-cyan-400/40 bg-[#050814]/85 px-3 py-1 font-mono-tech text-sm font-bold text-cyan-300">
                {{ invention()!.discoveryYear }}
              </span>
              <app-era-badge [era]="invention()!.eraType" />
              <span class="rounded-full bg-slate-900/85 px-3 py-1 text-xs text-slate-300">
                {{ invention()!.category.name }}
              </span>
            </div>

            <h1 class="mt-4 font-display text-3xl font-bold text-white sm:text-5xl">
              {{ invention()!.title }}
            </h1>
            <p class="mt-3 max-w-3xl text-base leading-relaxed text-slate-200">
              {{ invention()!.summary }}
            </p>
          </div>
        </div>

        <!-- Explicit Historical vs Fictional Framing -->
        @if (invention()!.eraType === 'FICTIONAL_FUTURE') {
          <div class="mt-6 rounded-2xl border border-violet-400/35 bg-violet-500/10 px-5 py-3.5 text-xs leading-relaxed text-violet-100">
            <strong>Creative Future Scenario (2026–2046):</strong> This exhibit explores a speculative future possibility imagined by the HUMANITY 2046 curators—not a verified historical event.
          </div>
        }

        <!-- Narrative Dossier Grid -->
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          <section class="museum-panel rounded-2xl p-6">
            <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-cyan-300">
              <lucide-icon [img]="GlobeIcon" class="h-4 w-4" />
              The Problem It Solves
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-200">{{ invention()!.problemSolved }}</p>
          </section>

          <section class="museum-panel rounded-2xl p-6">
            <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-cyan-300">
              <lucide-icon [img]="CpuIcon" class="h-4 w-4" />
              How It Works
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-200">{{ invention()!.howItWorks }}</p>
          </section>

          <section class="museum-panel rounded-2xl p-6">
            <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-emerald-300">
              <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
              Impact on Humanity
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-200">{{ invention()!.humanImpact }}</p>
          </section>

          <section class="museum-panel rounded-2xl p-6">
            <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-amber-300">
              <lucide-icon [img]="EthicsIcon" class="h-4 w-4" />
              Challenges & Ethics
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-200">{{ invention()!.ethicsChallenges }}</p>
          </section>
        </div>

        <!-- 2046 Living Story -->
        <section class="mt-8 rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-cyan-950/35 via-slate-900/80 to-violet-950/30 p-7 sm:p-9">
          <div class="font-mono-tech text-xs uppercase tracking-[0.2em] text-amber-300">
            Fictional Narrative · A Moment in 2046
          </div>
          <p class="mt-4 font-display text-lg leading-relaxed text-white sm:text-xl">
            “{{ invention()!.story2046 }}”
          </p>
        </section>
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
  readonly BookmarkIcon = Bookmark;
  readonly BotIcon = Bot;
  readonly ShareIcon = Share2;
  readonly CheckIcon = Check;
  readonly EthicsIcon = ShieldAlert;
  readonly CpuIcon = Cpu;
  readonly GlobeIcon = Globe2;
  readonly SparklesIcon = Sparkles;

  readonly loading = signal(true);
  readonly invention = signal<Invention | null>(null);
  readonly copied = signal(false);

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
        },
        error: () => {
          this.invention.set(null);
          this.loading.set(false);
        }
      });
    });
  }

  copyShareLink() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2000);
      });
    }
  }

  ngOnDestroy() {
    this.curator.setContext(null, null);
  }
}
