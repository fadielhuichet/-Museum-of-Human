import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowLeft, ArrowUpRight, Bot, Bookmark, CheckCircle2, HelpCircle } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { PassportService } from '../core/passport.service';
import { CuratorUiService } from '../core/curator-ui.service';
import { Exhibition, Invention, Quiz } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';
import { QuizRunnerComponent } from '../shared/quiz-runner.component';

@Component({
  selector: 'app-exhibition-room-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent, QuizRunnerComponent],
  template: `
    @if (loading()) {
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="h-72 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"></div>
      </div>
    } @else if (!exhibition()) {
      <div class="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 class="font-display text-2xl font-bold text-white">Exhibition Wing Not Found</h1>
        <a routerLink="/museum" class="mt-4 inline-block text-sm text-cyan-300 hover:underline">← Back to Virtual Museum</a>
      </div>
    } @else {
      <!-- Room Hero -->
      <section class="relative overflow-hidden border-b border-slate-800/80">
        <img
          [src]="exhibition()!.heroImageUrl"
          [alt]="exhibition()!.title"
          class="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div class="absolute inset-0 bg-gradient-to-b from-[#050814]/85 via-[#050814]/80 to-[#050814]"></div>

        <div class="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <a routerLink="/museum" class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300">
            <lucide-icon [img]="BackIcon" class="h-4 w-4" /> All Exhibition Wings
          </a>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <span class="rounded-full border px-3 py-1 font-mono-tech text-xs"
                  [style.border-color]="exhibition()!.themeColor + '66'"
                  [style.color]="exhibition()!.themeColor">
              WING 0{{ exhibition()!.displayOrder }} · {{ exhibition()!.category.name }}
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              <lucide-icon [img]="CheckIcon" class="h-3.5 w-3.5" />
              Stamped in Passport
            </span>
          </div>

          <h1 class="mt-4 font-display text-3xl font-bold text-white sm:text-5xl">
            {{ exhibition()!.title }}
          </h1>
          <p class="mt-2 text-lg text-cyan-200">{{ exhibition()!.subtitle }}</p>
          <p class="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {{ exhibition()!.atmosphereSummary }}
          </p>

          <div class="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              (click)="curator.openDrawer('Summarize the key breakthroughs in ' + exhibition()!.title)"
              class="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              Ask Curator About This Wing
            </button>
          </div>
        </div>
      </section>

      <!-- Collection Grid -->
      <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 class="font-display text-2xl font-bold text-white">Curated Exhibits in This Wing</h2>
        <div class="mt-6 grid gap-6 md:grid-cols-3">
          @for (inv of inventions(); track inv.id) {
            <article class="museum-panel flex flex-col justify-between rounded-2xl p-6 transition hover:border-cyan-400/45">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono-tech text-sm font-bold text-cyan-300">{{ inv.discoveryYear }}</span>
                  <app-era-badge [era]="inv.eraType" />
                </div>

                <h3 class="mt-4 font-display text-xl font-semibold text-white">
                  {{ inv.title }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">
                  {{ inv.summary }}
                </p>

                <div class="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs text-slate-300">
                  <span class="font-semibold text-slate-200">Human Impact:</span>
                  {{ inv.humanImpact }}
                </div>
              </div>

              <div class="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                <button
                  type="button"
                  (click)="passport.toggleFavorite(inv.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition"
                  [class]="passport.isFavorite(inv.id)
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'">
                  <lucide-icon [img]="BookmarkIcon" class="h-3.5 w-3.5" />
                  {{ passport.isFavorite(inv.id) ? 'Saved' : 'Save' }}
                </button>

                <a
                  [routerLink]="['/discovery', inv.slug]"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200">
                  Read Full Story <lucide-icon [img]="ArrowIcon" class="h-4 w-4" />
                </a>
              </div>
            </article>
          }
        </div>

        <!-- Room Quiz -->
        @if (quizzes().length > 0) {
          <div class="mt-16">
            <div class="mb-4 flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-amber-300">
              <lucide-icon [img]="QuizIcon" class="h-4 w-4" />
              Wing Knowledge Challenge
            </div>
            <app-quiz-runner [quiz]="quizzes()[0]" />
          </div>
        }
      </section>
    }
  `
})
export class ExhibitionRoomPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(MuseumApiService);
  readonly passport = inject(PassportService);
  readonly curator = inject(CuratorUiService);

  readonly BackIcon = ArrowLeft;
  readonly ArrowIcon = ArrowUpRight;
  readonly BotIcon = Bot;
  readonly BookmarkIcon = Bookmark;
  readonly CheckIcon = CheckCircle2;
  readonly QuizIcon = HelpCircle;

  readonly loading = signal(true);
  readonly exhibition = signal<Exhibition | null>(null);
  readonly inventions = signal<Invention[]>([]);
  readonly quizzes = signal<Quiz[]>([]);

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) return;
      this.loading.set(true);
      this.curator.setContext(slug, null);
      this.api.getExhibition(slug).subscribe({
        next: (res) => {
          this.exhibition.set(res.exhibition);
          this.inventions.set(res.inventions);
          this.quizzes.set(res.quizzes);
          this.loading.set(false);
          this.passport.markExhibitionVisited(res.exhibition.id);
        },
        error: () => {
          this.exhibition.set(null);
          this.loading.set(false);
        }
      });
    });
  }

  ngOnDestroy() {
    this.curator.setContext(null, null);
  }
}
