import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Compass,
  Bot,
  Ticket,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  User
} from 'lucide-angular';
import { AuthService } from '../core/auth.service';
import { PassportService } from '../core/passport.service';
import { CuratorUiService } from '../core/curator-ui.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <header class="sticky top-0 z-40 border-b border-slate-800/70 bg-[#050814]/85 backdrop-blur-xl">
      <nav class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8" aria-label="Main Navigation">
        <!-- Brand -->
        <a routerLink="/" class="group flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 transition group-hover:border-cyan-300">
            <lucide-icon [img]="CompassIcon" class="h-5 w-5" />
          </div>
          <div>
            <div class="font-display text-sm font-bold tracking-[0.16em] text-white">HUMANITY 2046</div>
            <div class="text-[10px] tracking-widest text-slate-400 uppercase">Museum of Human Achievements</div>
          </div>
        </a>

        <!-- Desktop Links -->
        <div class="hidden items-center gap-1 lg:flex">
          <a routerLink="/portal" routerLinkActive="text-cyan-300 bg-cyan-500/10 border-cyan-400/30"
             class="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white">
            Time Portal
          </a>
          <a routerLink="/museum" routerLinkActive="text-cyan-300 bg-cyan-500/10 border-cyan-400/30"
             class="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white">
            Exhibitions
          </a>
          <a routerLink="/simulator" routerLinkActive="text-cyan-300 bg-cyan-500/10 border-cyan-400/30"
             class="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white">
            Future Simulator
          </a>
          <a routerLink="/impact" routerLinkActive="text-cyan-300 bg-cyan-500/10 border-cyan-400/30"
             class="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white">
            Impact Hall
          </a>
          <a routerLink="/capsule" routerLinkActive="text-cyan-300 bg-cyan-500/10 border-cyan-400/30"
             class="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white">
            Time Capsule
          </a>
        </div>

        <!-- Right Controls -->
        <div class="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            (click)="curator.openDrawer()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20">
            <lucide-icon [img]="BotIcon" class="h-4 w-4" />
            Ask Curator
          </button>

          <a routerLink="/passport" routerLinkActive="border-amber-400/50 bg-amber-500/15 text-amber-200"
             class="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/40">
            <lucide-icon [img]="TicketIcon" class="h-4 w-4 text-amber-400" />
            Passport
            <span class="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono-tech text-[10px] text-cyan-300">
              {{ passport.visitedInventionIds().length }}
            </span>
          </a>

          @if (auth.isAdmin()) {
            <a routerLink="/admin" routerLinkActive="border-violet-400/50 bg-violet-500/15 text-violet-200"
               class="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-violet-300 transition hover:border-violet-400/50">
              <lucide-icon [img]="ShieldIcon" class="h-4 w-4" />
              Admin
            </a>
          }

          @if (auth.isAuthenticated()) {
            <div class="flex items-center gap-2 pl-1">
              <span class="text-xs text-slate-300">{{ auth.user()?.displayName }}</span>
              <button
                type="button"
                (click)="auth.logout()"
                title="Sign out"
                aria-label="Sign out"
                class="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-white">
                <lucide-icon [img]="LogOutIcon" class="h-4 w-4" />
              </button>
            </div>
          } @else {
            <a routerLink="/auth"
               class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-200">
              <lucide-icon [img]="UserIcon" class="h-3.5 w-3.5" />
              Sign In
            </a>
          }
        </div>

        <!-- Mobile Toggle -->
        <div class="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            (click)="curator.openDrawer()"
            aria-label="Ask AI Curator"
            class="rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-2 text-cyan-200">
            <lucide-icon [img]="BotIcon" class="h-4 w-4" />
          </button>
          <button
            type="button"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Toggle Menu"
            class="rounded-lg border border-slate-700/70 p-2 text-slate-300">
            <lucide-icon [img]="mobileOpen() ? XIcon : MenuIcon" class="h-5 w-5" />
          </button>
        </div>
      </nav>

      <!-- Mobile Drawer -->
      @if (mobileOpen()) {
        <div class="border-t border-slate-800/80 bg-[#050814] px-4 py-4 lg:hidden">
          <div class="flex flex-col space-y-2">
            <a routerLink="/portal" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900">Time Portal (2006–2046)</a>
            <a routerLink="/museum" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900">Virtual Museum (8 Rooms)</a>
            <a routerLink="/simulator" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900">Future Simulator</a>
            <a routerLink="/impact" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900">Hall of Human Impact</a>
            <a routerLink="/capsule" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900">Time Capsule</a>
            <a routerLink="/passport" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-amber-300 hover:bg-slate-900">
              Museum Passport ({{ passport.visitedInventionIds().length }} discoveries)
            </a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2 text-sm text-violet-300 hover:bg-slate-900">Curator Admin</a>
            }
            <div class="border-t border-slate-800 pt-2">
              @if (auth.isAuthenticated()) {
                <button type="button" (click)="auth.logout(); mobileOpen.set(false)"
                        class="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-slate-900">
                  Sign Out ({{ auth.user()?.displayName }})
                </button>
              } @else {
                <a routerLink="/auth" (click)="mobileOpen.set(false)"
                   class="block rounded-lg bg-cyan-400 px-3 py-2 text-center text-sm font-semibold text-slate-950">
                  Sign In / Create Passport Account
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
  readonly curator = inject(CuratorUiService);
  readonly mobileOpen = signal(false);

  readonly CompassIcon = Compass;
  readonly BotIcon = Bot;
  readonly TicketIcon = Ticket;
  readonly ShieldIcon = ShieldCheck;
  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly LogOutIcon = LogOut;
  readonly UserIcon = User;
}
