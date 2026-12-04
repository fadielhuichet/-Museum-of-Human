import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Bookmark,
  CheckCircle2,
  HelpCircle
} from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage, resolveRoomImage } from '../core/museum-media';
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
        <div class="h-72 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
      </div>
    } @else if (!exhibition()) {
      <div class="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 class="font-display text-2xl font-bold text-[#F1F5F9]">Exhibition Room Not Found</h1>
        <a routerLink="/museum" class="mt-4 inline-block font-mono text-xs text-[#00F5FF] hover:underline">
          ← BACK TO VIRTUAL MUSEUM
        </a>
      </div>
    } @else {
      <!-- Room Hero -->
      <section class="relative overflow-hidden border-b border-white/10">
        <img
          [src]="getRoomImage(exhibition()!)"
          [alt]="exhibition()!.title"
          class="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div class="absolute inset-0 bg-gradient-to-b from-[#08080D]/80 via-[#08080D]/75 to-[#08080D]"></div>

        <div class="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <a routerLink="/museum" class="inline-flex items-center gap-1.5 font-mono text-xs text-[#94A3B8] transition hover:text-[#00F5FF]">
              <lucide-icon [img]="BackIcon" class="h-4 w-4" /> ALL EXHIBITION ROOMS
            </a>

            <!-- Guided Tour Controls -->
            @if (allExhibitions().length > 1) {
              <div class="flex items-center gap-2 rounded-xl border border-white/10 bg-[#11111B]/80 p-1.5 backdrop-blur-md">
                @if (prevRoom(); as prev) {
                  <a
                    [routerLink]="['/museum', prev.slug]"
                    class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[11px] text-[#94A3B8] transition hover:bg-white/10 hover:text-[#F1F5F9]">
                    <lucide-icon [img]="BackIcon" class="h-3.5 w-3.5" /> PREV
                  </a>
                }
                <span class="px-2 font-mono text-[11px] text-[#00F5FF]">
                  TOUR {{ currentIndex() + 1 }} / {{ allExhibitions().length }}
                </span>
                @if (nextRoom(); as next) {
                  <a
                    [routerLink]="['/museum', next.slug]"
                    class="inline-flex items-center gap-1 rounded-lg bg-[#00F5FF]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                    NEXT ROOM <lucide-icon [img]="NextIcon" class="h-3.5 w-3.5" />
                  </a>
                }
              </div>
            }
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <span class="rounded-full border border-[#00F5FF]/40 bg-[#08080D]/80 px-3 py-1 font-mono text-xs text-[#00F5FF]">
              ROOM 0{{ exhibition()!.displayOrder }} · {{ exhibition()!.category.name }}
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 font-mono text-xs text-[#F1F5F9]">
              <lucide-icon [img]="CheckIcon" class="h-3.5 w-3.5 text-[#00F5FF]" />
              VISITED
            </span>
          </div>

          <h1 class="mt-4 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
            {{ exhibition()!.title }}
          </h1>
          <p class="mt-2 text-base font-medium text-[#00F5FF] sm:text-lg">{{ exhibition()!.subtitle }}</p>
          <p class="mt-4 max-w-3xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            {{ exhibition()!.atmosphereSummary }}
          </p>

          <div class="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              (click)="curator.openDrawer('Give me a guided tour summary of ' + exhibition()!.title)"
              class="inline-flex items-center gap-2 rounded-xl border border-[#00F5FF]/50 bg-[#00F5FF]/10 px-4 py-2.5 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              ASK AI GUIDE ABOUT THIS ROOM
            </button>
          </div>
        </div>
      </section>

      <!-- Collection Grid -->
      <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 class="font-display text-2xl font-bold text-[#F1F5F9]">Curated Exhibits</h2>
          <span class="font-mono text-xs text-[#94A3B8]">{{ inventions().length }} ARTIFACTS</span>
        </div>

        <div class="mt-8 grid gap-6 md:grid-cols-3">
          @for (inv of inventions(); track inv.id) {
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
              </div>

              <div class="flex flex-1 flex-col p-6">
                <div>
                  <app-era-badge [era]="inv.eraType" />
                  <h3 class="mt-3 font-display text-lg font-bold text-[#F1F5F9] group-hover:text-[#00F5FF]">
                    {{ inv.title }}
                  </h3>
                  <p class="mt-2 line-clamp-3 text-xs leading-relaxed text-[#94A3B8]">
                    {{ inv.summary }}
                  </p>

                  <div class="mt-4 rounded-xl border border-white/10 bg-[#08080D]/60 p-3 text-xs">
                    <span class="font-mono text-[10px] uppercase tracking-wider text-[#FF2E93]">Human Impact:</span>
                    <p class="mt-1 line-clamp-2 text-[#F1F5F9]/90">{{ inv.humanImpact }}</p>
                  </div>
                </div>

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
                    DETAILS <lucide-icon [img]="ArrowIcon" class="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          }
        </div>

        <!-- Room Quiz -->
        @if (quizzes().length > 0) {
          <div class="mt-16">
            <div class="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#8B5CF6]">
              <lucide-icon [img]="QuizIcon" class="h-4 w-4" />
              ROOM KNOWLEDGE QUIZ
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
  readonly NextIcon = ArrowRight;
  readonly ArrowIcon = ArrowUpRight;
  readonly BotIcon = Bot;
  readonly BookmarkIcon = Bookmark;
  readonly CheckIcon = CheckCircle2;
  readonly QuizIcon = HelpCircle;

  readonly loading = signal(true);
  readonly exhibition = signal<Exhibition | null>(null);
  readonly allExhibitions = signal<Exhibition[]>([]);
  readonly inventions = signal<Invention[]>([]);
  readonly quizzes = signal<Quiz[]>([]);

  getRoomImage = resolveRoomImage;
  getInventionImage = resolveInventionImage;

  readonly currentIndex = computed(() => {
    const cur = this.exhibition();
    if (!cur) return -1;
    return this.allExhibitions().findIndex((e) => e.slug === cur.slug);
  });

  readonly prevRoom = computed(() => {
    const idx = this.currentIndex();
    return idx > 0 ? this.allExhibitions()[idx - 1] : null;
  });

  readonly nextRoom = computed(() => {
    const idx = this.currentIndex();
    const list = this.allExhibitions();
    return idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  });

  ngOnInit() {
    this.api.getExhibitions().subscribe({
      next: (rooms) => this.allExhibitions.set(rooms)
    });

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
