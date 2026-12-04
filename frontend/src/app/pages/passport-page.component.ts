import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Bookmark, Award, Compass, ArrowUpRight, Trash2 } from 'lucide-angular';
import { AuthService } from '../core/auth.service';
import { PassportService } from '../core/passport.service';
import { MuseumApiService } from '../core/museum-api.service';
import { resolveInventionImage } from '../core/museum-media';
import { Badge, Exhibition, Invention } from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-passport-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
        <div>
          <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#FF2E93]">
            <lucide-icon [img]="BookmarkIcon" class="h-4 w-4" />
            PERSONAL ARCHIVE // SAVED DISCOVERIES
          </div>
          <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
            MY FAVORITES
          </h1>
          <p class="mt-3 text-sm text-[#94A3B8] sm:text-base">
            Your saved inventions, visited museum rooms, and unlocked exploration badges.
          </p>
        </div>

        @if (!auth.isAuthenticated()) {
          <a
            routerLink="/auth"
            class="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#00F5FF]/50 bg-[#00F5FF]/10 px-5 py-3 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
            SIGN IN TO SYNC FAVORITES
          </a>
        }
      </div>

      <!-- Progress Stats -->
      <div class="mt-8 grid gap-4 sm:grid-cols-3">
        <div class="cyber-glass rounded-2xl border border-white/10 p-5">
          <div class="font-mono text-xs text-[#94A3B8]">SAVED FAVORITES</div>
          <div class="mt-2 font-display text-3xl font-bold text-[#FF2E93]">
            {{ favoriteInventions().length }}
          </div>
        </div>

        <div class="cyber-glass rounded-2xl border border-white/10 p-5">
          <div class="font-mono text-xs text-[#94A3B8]">DISCOVERIES EXPLORED</div>
          <div class="mt-2 font-display text-3xl font-bold text-[#00F5FF]">
            {{ passport.visitedInventionIds().length }}
            <span class="text-sm font-normal text-[#94A3B8]">/ {{ allInventions().length || 24 }}</span>
          </div>
        </div>

        <div class="cyber-glass rounded-2xl border border-white/10 p-5">
          <div class="font-mono text-xs text-[#94A3B8]">ROOMS VISITED</div>
          <div class="mt-2 font-display text-3xl font-bold text-[#8B5CF6]">
            {{ passport.visitedExhibitionIds().length }}
            <span class="text-sm font-normal text-[#94A3B8]">/ {{ allExhibitions().length || 8 }}</span>
          </div>
        </div>
      </div>

      <!-- Saved Favorites Grid -->
      <section class="mt-12">
        <h2 class="flex items-center gap-2 font-display text-xl font-bold text-[#F1F5F9]">
          <lucide-icon [img]="BookmarkIcon" class="h-5 w-5 text-[#FF2E93]" />
          Saved Inventions
        </h2>

        @if (!auth.isAuthenticated()) {
          <div class="cyber-glass mt-6 rounded-2xl border border-[#FF2E93]/35 p-10 text-center">
            <p class="text-sm text-[#F1F5F9]">
              Only signed-in visitors can save inventions to their favorites.
            </p>
            <div class="mt-5 flex justify-center gap-3">
              <a routerLink="/auth" class="rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                SIGN IN / REGISTER
              </a>
              <a routerLink="/museum" class="rounded-xl border border-white/15 bg-[#11111B] px-5 py-2.5 font-mono text-xs font-semibold text-[#F1F5F9]">
                EXPLORE MUSEUM
              </a>
            </div>
          </div>
        } @else if (favoriteInventions().length === 0) {
          <div class="cyber-glass mt-6 rounded-2xl border border-white/10 p-10 text-center">
            <p class="text-sm text-[#94A3B8]">
              You haven’t saved any inventions yet. Explore the museum or collections to bookmark discoveries.
            </p>
            <div class="mt-5 flex justify-center gap-3">
              <a routerLink="/museum" class="rounded-xl border border-[#00F5FF]/50 bg-[#00F5FF]/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#00F5FF]">
                ENTER MUSEUM
              </a>
              <a routerLink="/collections" class="rounded-xl border border-white/15 bg-[#11111B] px-5 py-2.5 font-mono text-xs font-semibold text-[#F1F5F9]">
                BROWSE COLLECTIONS
              </a>
            </div>
          </div>
        } @else {
          <div class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            @for (inv of favoriteInventions(); track inv.id) {
              <article class="cyber-glass group flex flex-col overflow-hidden rounded-2xl border border-[#FF2E93]/30 transition hover:border-[#FF2E93]/70">
                <div class="relative h-40 overflow-hidden bg-[#08080D]">
                  <img [src]="getInventionImage(inv)" [alt]="inv.title" class="h-full w-full object-cover opacity-80 transition group-hover:scale-105 group-hover:opacity-100" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#11111B] via-transparent to-transparent"></div>
                  <span class="absolute top-3 left-3 rounded-md border border-white/20 bg-[#08080D]/85 px-2.5 py-1 font-mono text-xs font-bold text-[#00F5FF]">
                    {{ inv.discoveryYear }}
                  </span>
                </div>

                <div class="flex flex-1 flex-col p-5">
                  <app-era-badge [era]="inv.eraType" />
                  <h3 class="mt-3 font-display text-lg font-bold text-[#F1F5F9]">{{ inv.title }}</h3>
                  <p class="mt-2 line-clamp-2 text-xs text-[#94A3B8]">{{ inv.summary }}</p>

                  <div class="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
                    <button
                      type="button"
                      (click)="passport.toggleFavorite(inv.id)"
                      class="inline-flex items-center gap-1.5 font-mono text-xs text-[#94A3B8] transition hover:text-[#FF2E93]">
                      <lucide-icon [img]="TrashIcon" class="h-3.5 w-3.5" /> REMOVE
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
      </section>

      <!-- Earned Badges -->
      @if (displayBadges().length > 0) {
        <section class="mt-14 border-t border-white/10 pt-10">
          <h2 class="flex items-center gap-2 font-display text-xl font-bold text-[#F1F5F9]">
            <lucide-icon [img]="AwardIcon" class="h-5 w-5 text-[#00F5FF]" />
            Museum Badges
          </h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (b of displayBadges(); track b.code) {
              <div
                class="cyber-glass flex items-start gap-3.5 rounded-2xl border p-4"
                [class]="b.earned ? 'border-[#00F5FF]/45' : 'border-white/10 opacity-60'">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#08080D] text-[#00F5FF]">
                  <lucide-icon [img]="b.earned ? AwardIcon : CompassIcon" class="h-4 w-4" />
                </div>
                <div>
                  <div class="font-display text-sm font-bold text-[#F1F5F9]">{{ b.title }}</div>
                  <p class="mt-1 text-xs text-[#94A3B8]">{{ b.description }}</p>
                </div>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `
})
export class PassportPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly passport = inject(PassportService);
  private readonly api = inject(MuseumApiService);

  readonly BookmarkIcon = Bookmark;
  readonly AwardIcon = Award;
  readonly CompassIcon = Compass;
  readonly ArrowIcon = ArrowUpRight;
  readonly TrashIcon = Trash2;

  readonly allInventions = signal<Invention[]>([]);
  readonly allExhibitions = signal<Exhibition[]>([]);
  readonly allBadges = signal<Badge[]>([]);

  getInventionImage = resolveInventionImage;

  readonly favoriteInventions = computed(() => {
    const ids = new Set(this.passport.favoriteInventionIds());
    return this.allInventions().filter((inv) => ids.has(inv.id));
  });

  readonly displayBadges = computed(() => {
    const earned = this.passport.passport()?.earnedBadges;
    if (earned && earned.length > 0) return earned;
    return this.allBadges().map((b) => ({
      code: b.code,
      title: b.title,
      description: b.description,
      earned: false
    }));
  });

  ngOnInit() {
    this.api.getInventions().subscribe({ next: (list) => this.allInventions.set(list) });
    this.api.getExhibitions().subscribe({ next: (list) => this.allExhibitions.set(list) });
    this.api.getBadges().subscribe({ next: (list) => this.allBadges.set(list) });
  }
}
