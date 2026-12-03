import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Ticket,
  Award,
  Bookmark,
  Compass,
  Sparkles,
  ArrowRight,
  Lock
} from 'lucide-angular';
import { AuthService } from '../core/auth.service';
import { PassportService } from '../core/passport.service';
import { MuseumApiService } from '../core/museum-api.service';
import { Badge, Exhibition, Invention, Quiz } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';
import { QuizRunnerComponent } from '../shared/quiz-runner.component';

@Component({
  selector: 'app-passport-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent, QuizRunnerComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-amber-300">
            <lucide-icon [img]="TicketIcon" class="h-4 w-4" />
            Digital Museum Passport
          </div>
          <h1 class="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
            {{ auth.isAuthenticated() ? auth.user()?.displayName + '’s Passport' : 'Guest Explorer Passport' }}
          </h1>
          <p class="mt-2 text-sm text-slate-300">
            Track visited wings, saved discoveries, earned badges, and unlock your personalized 2046 Final Synthesis.
          </p>
        </div>

        @if (!auth.isAuthenticated()) {
          <a routerLink="/auth"
             class="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-300">
            Sign In to Sync Progress & Earn Badges
            <lucide-icon [img]="ArrowIcon" class="h-4 w-4" />
          </a>
        }
      </div>

      <!-- Progress Stats -->
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="museum-panel rounded-2xl p-5">
          <div class="font-mono-tech text-xs text-slate-400">DISCOVERIES EXPLORED</div>
          <div class="mt-2 font-display text-3xl font-bold text-cyan-300">
            {{ passport.visitedInventionIds().length }} <span class="text-base font-normal text-slate-500">/ {{ allInventions().length || 24 }}</span>
          </div>
        </div>

        <div class="museum-panel rounded-2xl p-5">
          <div class="font-mono-tech text-xs text-slate-400">WINGS VISITED</div>
          <div class="mt-2 font-display text-3xl font-bold text-white">
            {{ passport.visitedExhibitionIds().length }} <span class="text-base font-normal text-slate-500">/ {{ allExhibitions().length || 8 }}</span>
          </div>
        </div>

        <div class="museum-panel rounded-2xl p-5">
          <div class="font-mono-tech text-xs text-slate-400">SAVED FAVORITES</div>
          <div class="mt-2 font-display text-3xl font-bold text-amber-300">
            {{ passport.favoriteInventionIds().length }}
          </div>
        </div>

        <div class="museum-panel rounded-2xl p-5">
          <div class="font-mono-tech text-xs text-slate-400">EXPLORER RANK</div>
          <div class="mt-2 font-display text-lg font-bold text-violet-300">
            {{ passport.passport()?.explorerTitle || guestRank() }}
          </div>
        </div>
      </div>

      <!-- Badges Collection -->
      <section class="mt-12">
        <div class="flex items-center gap-2 font-display text-xl font-semibold text-white">
          <lucide-icon [img]="AwardIcon" class="h-5 w-5 text-amber-400" />
          Digital Museum Badges
        </div>

        <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (badge of displayBadges(); track badge.code) {
            <div class="museum-panel flex items-start gap-4 rounded-2xl p-5 transition"
                 [class.opacity-55]="!badge.earned"
                 [class.border-amber-400/50]="badge.earned">
              <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                   [style.border-color]="badge.earned ? badge.accentColor : 'rgba(148,163,184,0.2)'"
                   [style.color]="badge.earned ? badge.accentColor : '#64748B'">
                <lucide-icon [img]="badge.earned ? AwardIcon : LockIcon" class="h-5 w-5" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-display text-sm font-semibold text-white">{{ badge.title }}</h3>
                  @if (badge.earned) {
                    <span class="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">Earned</span>
                  }
                </div>
                <p class="mt-1 text-xs leading-relaxed text-slate-400">{{ badge.description }}</p>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Saved Favorites & Personalized Recommendations -->
      <div class="mt-12 grid gap-8 lg:grid-cols-2">
        <section>
          <div class="flex items-center gap-2 font-display text-xl font-semibold text-white">
            <lucide-icon [img]="BookmarkIcon" class="h-5 w-5 text-cyan-300" />
            Saved Favorites
          </div>

          @if (favoriteInventions().length === 0) {
            <div class="mt-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              No favorites saved yet. Open any discovery card and click <strong>Save Favorite</strong> to bookmark it here.
            </div>
          } @else {
            <div class="mt-4 space-y-3">
              @for (inv of favoriteInventions(); track inv.id) {
                <a [routerLink]="['/discovery', inv.slug]"
                   class="museum-panel flex items-center justify-between rounded-2xl p-4 transition hover:border-cyan-400/45">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono-tech text-xs text-cyan-300">{{ inv.discoveryYear }}</span>
                      <app-era-badge [era]="inv.eraType" />
                    </div>
                    <div class="mt-1.5 font-display text-sm font-semibold text-white">{{ inv.title }}</div>
                  </div>
                  <lucide-icon [img]="ArrowIcon" class="h-4 w-4 text-slate-400" />
                </a>
              }
            </div>
          }
        </section>

        <section>
          <div class="flex items-center gap-2 font-display text-xl font-semibold text-white">
            <lucide-icon [img]="CompassIcon" class="h-5 w-5 text-violet-300" />
            Recommended Next Discoveries
          </div>

          <div class="mt-4 space-y-3">
            @for (rec of recommendedList(); track rec.slug) {
              <a [routerLink]="['/discovery', rec.slug]"
                 class="museum-panel flex items-center justify-between rounded-2xl p-4 transition hover:border-violet-400/45">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono-tech text-xs text-violet-300">{{ rec.discoveryYear }}</span>
                    <app-era-badge [era]="rec.eraType" />
                  </div>
                  <div class="mt-1.5 font-display text-sm font-semibold text-white">{{ rec.title }}</div>
                  <div class="mt-0.5 text-xs text-slate-400">{{ rec.exhibitionTitle }}</div>
                </div>
                <lucide-icon [img]="ArrowIcon" class="h-4 w-4 text-slate-400" />
              </a>
            }
          </div>
        </section>
      </div>

      <!-- Featured Quiz -->
      @if (quizzes().length > 0) {
        <section class="mt-12">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-display text-xl font-semibold text-white">Interactive Museum Quiz</h2>
            <div class="flex flex-wrap gap-2">
              @for (q of quizzes(); track q.slug; let i = $index) {
                <button
                  type="button"
                  (click)="activeQuizIndex.set(i)"
                  class="rounded-lg border px-3 py-1 text-xs transition"
                  [class]="activeQuizIndex() === i
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'">
                  {{ q.title }}
                </button>
              }
            </div>
          </div>
          <app-quiz-runner [quiz]="quizzes()[activeQuizIndex()]" />
        </section>
      }

      <!-- The Final Experience -->
      <section class="mt-14 rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#0B162C] via-[#091124] to-[#1A1033] p-8 text-center sm:p-12">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-amber-300">
          <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
          The Final Experience · 2046 Synthesis
        </div>
        <h2 class="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          What future will YOU help build?
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          You have explored <strong class="text-cyan-300">{{ passport.visitedInventionIds().length }}</strong> breakthroughs across
          <strong class="text-white">{{ passport.visitedExhibitionIds().length }}</strong> exhibition wings.
          Every imagined 2046 achievement in this museum begins with choices, curiosity, and civic courage in 2026.
        </p>

        <div class="mt-7 flex flex-wrap justify-center gap-4">
          <a routerLink="/capsule"
             class="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300">
            Write Your 2046 Future Message
          </a>
          <a routerLink="/simulator"
             class="rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-400">
            Test Another What-If Scenario
          </a>
        </div>
      </section>
    </div>
  `
})
export class PassportPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly passport = inject(PassportService);
  private readonly api = inject(MuseumApiService);

  readonly TicketIcon = Ticket;
  readonly AwardIcon = Award;
  readonly BookmarkIcon = Bookmark;
  readonly CompassIcon = Compass;
  readonly SparklesIcon = Sparkles;
  readonly ArrowIcon = ArrowRight;
  readonly LockIcon = Lock;

  readonly allInventions = signal<Invention[]>([]);
  readonly allExhibitions = signal<Exhibition[]>([]);
  readonly allBadges = signal<Badge[]>([]);
  readonly quizzes = signal<Quiz[]>([]);
  readonly activeQuizIndex = signal(0);

  readonly favoriteInventions = computed(() => {
    const favIds = new Set(this.passport.favoriteInventionIds());
    return this.allInventions().filter((i) => favIds.has(i.id));
  });

  readonly recommendedList = computed(() => {
    const serverRecs = this.passport.passport()?.recommendedInventions;
    if (serverRecs && serverRecs.length > 0) return serverRecs;
    const visited = new Set(this.passport.visitedInventionIds());
    return this.allInventions()
      .filter((i) => !visited.has(i.id))
      .slice(0, 4)
      .map((i) => ({
        id: i.id,
        slug: i.slug,
        title: i.title,
        discoveryYear: i.discoveryYear,
        eraType: i.eraType,
        summary: i.summary,
        imageUrl: i.imageUrl,
        exhibitionSlug: i.exhibition.slug,
        exhibitionTitle: i.exhibition.title,
        categoryName: i.category.name,
        accentColor: i.category.accentColor
      }));
  });

  readonly displayBadges = computed(() => {
    const serverBadges = this.passport.passport()?.earnedBadges;
    if (serverBadges && serverBadges.length > 0) return serverBadges;
    const visitedCount = this.passport.visitedInventionIds().length;
    const roomCount = this.passport.visitedExhibitionIds().length;
    const favCount = this.passport.favoriteInventionIds().length;
    return this.allBadges().map((b) => ({
      code: b.code,
      title: b.title,
      description: b.description,
      iconKey: b.iconKey,
      accentColor: b.accentColor,
      earned:
        (b.code === 'FIRST_DISCOVERY' && visitedCount >= 1) ||
        (b.code === 'GALLERY_VOYAGER' && roomCount >= 4) ||
        (b.code === 'GRAND_CURATOR' && roomCount >= 8) ||
        (b.code === 'MEMORY_KEEPER' && favCount >= 3),
      earnedAt: null
    }));
  });

  ngOnInit() {
    this.api.getInventions().subscribe({ next: (list) => this.allInventions.set(list) });
    this.api.getExhibitions().subscribe({ next: (list) => this.allExhibitions.set(list) });
    this.api.getBadges().subscribe({ next: (list) => this.allBadges.set(list) });
    this.api.getQuizzes().subscribe({ next: (list) => this.quizzes.set(list) });
    if (this.auth.isAuthenticated()) {
      this.passport.refresh();
    }
  }

  guestRank(): string {
    const count = this.passport.visitedInventionIds().length;
    if (count >= 8) return 'Chronicle Navigator';
    if (count >= 3) return 'Temporal Explorer';
    return 'Time Portal Initiate';
  }
}
