import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Menu,
  X,
  Bookmark,
  ShieldCheck,
  User,
  LogOut,
  Bot
} from 'lucide-angular';
import { AuthService } from '../core/auth.service';
import { DetectiveUiService } from '../core/detective-ui.service';
import { PassportService } from '../core/passport.service';
import { LogoComponent } from './logo.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, LogoComponent],
  template: `
    <header class="sticky top-0 z-40 border-b border-white/10 bg-[#08080D]/85 backdrop-blur-md">
      <nav
        class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
        aria-label="Main Navigation">
        <!-- Professional Logo -->
        <a
          routerLink="/"
          (click)="mobileOpen.set(false)"
          class="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5FF]">
          <app-logo />
        </a>

        <!-- Desktop Navigation -->
        <div class="hidden items-center gap-1 lg:flex">
          <a
            routerLink="/"
            [routerLinkActiveOptions]="{ exact: true }"
            routerLinkActive="border-[#00F5FF]/50 bg-[#00F5FF]/10 text-[#00F5FF]"
            class="rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            HOME
          </a>
          <a
            routerLink="/museum"
            routerLinkActive="border-[#00F5FF]/50 bg-[#00F5FF]/10 text-[#00F5FF]"
            class="rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            MUSEUM
          </a>
          <a
            routerLink="/timeline"
            routerLinkActive="border-[#00F5FF]/50 bg-[#00F5FF]/10 text-[#00F5FF]"
            class="rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            TIMELINE
          </a>
          <a
            routerLink="/collections"
            routerLinkActive="border-[#00F5FF]/50 bg-[#00F5FF]/10 text-[#00F5FF]"
            class="rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            COLLECTIONS
          </a>
          <a
            routerLink="/quiz"
            routerLinkActive="border-[#8B5CF6]/50 bg-[#8B5CF6]/15 text-[#8B5CF6]"
            class="rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            QUIZ
          </a>
          <a
            routerLink="/favorites"
            routerLinkActive="border-[#FF2E93]/50 bg-[#FF2E93]/10 text-[#FF2E93]"
            class="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 font-mono text-xs font-medium tracking-[0.12em] text-[#94A3B8] transition hover:bg-[#11111B] hover:text-[#F1F5F9]">
            <lucide-icon [img]="BookmarkIcon" class="h-3.5 w-3.5 text-[#FF2E93]" />
            FAVORITES
            <span class="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#F1F5F9]">
              {{ passport.favoriteInventionIds().length }}
            </span>
          </a>
        </div>

        <!-- Account / Admin -->
        <div class="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            (click)="detectiveUi.openInterrogation()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-[#FF2E93]/60 bg-[#FF2E93]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#FF2E93] shadow-[0_0_16px_-4px_rgba(255,46,147,0.5)] transition hover:bg-[#FF2E93] hover:text-[#08080D]">
            <lucide-icon [img]="BotIcon" class="h-3.5 w-3.5" />
            ANTI-IA CHAT
          </button>

          @if (auth.isAdmin()) {
            <a
              routerLink="/admin"
              routerLinkActive="border-[#FF2E93]/60 bg-[#FF2E93]/15 text-[#FF2E93]"
              class="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11111B] px-3 py-1.5 font-mono text-xs font-medium text-[#F1F5F9] transition hover:border-[#FF2E93]/50 hover:text-[#FF2E93]">
              <lucide-icon [img]="ShieldIcon" class="h-3.5 w-3.5" />
              ADMIN
            </a>
          }

          @if (auth.isAuthenticated()) {
            <div class="flex items-center gap-2 border-l border-white/10 pl-2">
              <span class="font-mono text-xs text-[#94A3B8]">{{ auth.user()?.displayName }}</span>
              <button
                type="button"
                (click)="auth.logout()"
                title="Sign out"
                aria-label="Sign out"
                class="rounded-lg border border-white/15 bg-[#11111B] p-1.5 text-[#94A3B8] transition hover:border-[#FF2E93]/50 hover:text-[#FF2E93]">
                <lucide-icon [img]="LogOutIcon" class="h-3.5 w-3.5" />
              </button>
            </div>
          } @else {
            <a
              routerLink="/auth"
              class="inline-flex items-center gap-1.5 rounded-lg border border-[#00F5FF]/45 bg-[#00F5FF]/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
              <lucide-icon [img]="UserIcon" class="h-3.5 w-3.5" />
              SIGN IN
            </a>
          }
        </div>

        <!-- Mobile Menu Toggle -->
        <button
          type="button"
          (click)="mobileOpen.set(!mobileOpen())"
          [attr.aria-expanded]="mobileOpen()"
          aria-label="Toggle navigation menu"
          class="rounded-lg border border-white/15 bg-[#11111B] p-2 text-[#F1F5F9] transition hover:border-[#00F5FF]/50 hover:text-[#00F5FF] lg:hidden">
          <lucide-icon [img]="mobileOpen() ? XIcon : MenuIcon" class="h-5 w-5" />
        </button>
      </nav>

      <!-- Mobile Drawer -->
      @if (mobileOpen()) {
        <div class="border-t border-white/10 bg-[#08080D]/95 px-4 py-4 backdrop-blur-lg lg:hidden">
          <div class="flex flex-col gap-1.5">
            <a routerLink="/" [routerLinkActiveOptions]="{ exact: true }" routerLinkActive="bg-[#00F5FF]/10 text-[#00F5FF]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">HOME</a>
            <a routerLink="/museum" routerLinkActive="bg-[#00F5FF]/10 text-[#00F5FF]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">MUSEUM</a>
            <a routerLink="/timeline" routerLinkActive="bg-[#00F5FF]/10 text-[#00F5FF]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">TIMELINE</a>
            <a routerLink="/collections" routerLinkActive="bg-[#00F5FF]/10 text-[#00F5FF]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">COLLECTIONS</a>
            <a routerLink="/quiz" routerLinkActive="bg-[#8B5CF6]/15 text-[#8B5CF6]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">QUIZ</a>
            <a routerLink="/favorites" routerLinkActive="bg-[#FF2E93]/10 text-[#FF2E93]"
               (click)="mobileOpen.set(false)"
               class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#94A3B8] hover:bg-[#11111B] hover:text-[#F1F5F9]">
              FAVORITES ({{ passport.favoriteInventionIds().length }})
            </a>

            @if (auth.isAdmin()) {
              <a routerLink="/admin" routerLinkActive="bg-[#FF2E93]/15 text-[#FF2E93]"
                 (click)="mobileOpen.set(false)"
                 class="rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-widest text-[#FF2E93] hover:bg-[#11111B]">ADMIN CONSOLE</a>
            }

            <button
              type="button"
              (click)="detectiveUi.openInterrogation(); mobileOpen.set(false)"
              class="mt-1 inline-flex items-center gap-2 rounded-lg border border-[#FF2E93]/50 bg-[#FF2E93]/15 px-3.5 py-2.5 text-left font-mono text-xs font-semibold text-[#FF2E93]">
              <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              DÉTECTIVE ANTI-IA (QWEN 2.5)
            </button>

            <div class="mt-2 border-t border-white/10 pt-2">
              @if (auth.isAuthenticated()) {
                <button
                  type="button"
                  (click)="auth.logout(); mobileOpen.set(false)"
                  class="w-full rounded-lg border border-white/15 px-3.5 py-2 text-left font-mono text-xs text-[#94A3B8] hover:text-[#FF2E93]">
                  SIGN OUT ({{ auth.user()?.displayName }})
                </button>
              } @else {
                <a routerLink="/auth" (click)="mobileOpen.set(false)"
                   class="block rounded-lg border border-[#00F5FF]/40 bg-[#00F5FF]/10 px-3.5 py-2.5 text-center font-mono text-xs font-semibold text-[#00F5FF]">
                  SIGN IN / REGISTER
                </a>
              }
            </div>
          </div>
        </div>
      }
    </header>
  `
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly passport = inject(PassportService);
  readonly detectiveUi = inject(DetectiveUiService);

  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly BookmarkIcon = Bookmark;
  readonly ShieldIcon = ShieldCheck;
  readonly UserIcon = User;
  readonly LogOutIcon = LogOut;
  readonly BotIcon = Bot;

  readonly mobileOpen = signal(false);
}
