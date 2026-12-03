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
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <nav class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Main Navigation">
        <a routerLink="/"
           class="group flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 focus-visible:ring-offset-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-primary-800 transition-colors duration-150 group-hover:border-primary-300 group-hover:bg-primary-50">
            <lucide-icon [img]="CompassIcon" class="h-4 w-4" />
          </span>
          <span class="flex flex-col">
            <span class="font-sans text-sm font-semibold tracking-tight text-slate-900">HUMANITY 2046</span>
            <span class="text-[11px] leading-none text-slate-500">Digital Archive & Museum</span>
          </span>
        </a>

        <div class="hidden items-center gap-1 lg:flex">
          <a routerLink="/portal"
             routerLinkActive="bg-slate-100 text-slate-900 font-semibold"
             class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            Time Portal
          </a>
          <a routerLink="/museum"
             routerLinkActive="bg-slate-100 text-slate-900 font-semibold"
             class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            Exhibitions
          </a>
          <a routerLink="/simulator"
             routerLinkActive="bg-slate-100 text-slate-900 font-semibold"
             class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            Simulator
          </a>
          <a routerLink="/impact"
             routerLinkActive="bg-slate-100 text-slate-900 font-semibold"
             class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            Impact Hall
          </a>
          <a routerLink="/capsule"
             routerLinkActive="bg-slate-100 text-slate-900 font-semibold"
             class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            Time Capsule
          </a>
        </div>

        <div class="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            (click)="curator.openDrawer()"
            class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            <lucide-icon [img]="BotIcon" class="h-3.5 w-3.5 text-primary-800" />
            Ask Curator
          </button>

          <a routerLink="/passport"
             routerLinkActive="border-primary-300 bg-primary-50 text-primary-900"
             class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            <lucide-icon [img]="TicketIcon" class="h-3.5 w-3.5 text-accent-600" />
            Passport
            <span class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
              {{ passport.visitedInventionIds().length }}
            </span>
          </a>

          @if (auth.isAdmin()) {
            <a routerLink="/admin"
               routerLinkActive="border-primary-300 bg-primary-50 text-primary-900"
               class="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
              <lucide-icon [img]="ShieldIcon" class="h-3.5 w-3.5 text-primary-800" />
              Admin
            </a>
          }

          @if (auth.isAuthenticated()) {
            <div class="flex items-center gap-2 border-l border-slate-200 pl-2">
              <span class="text-xs font-medium text-slate-700">{{ auth.user()?.displayName }}</span>
              <button
                type="button"
                (click)="auth.logout()"
                title="Sign out"
                aria-label="Sign out"
                class="rounded-md border border-slate-200 p-1.5 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
                <lucide-icon [img]="LogOutIcon" class="h-3.5 w-3.5" />
              </button>
            </div>
          } @else {
            <a routerLink="/auth"
               class="inline-flex items-center gap-1.5 rounded-md bg-primary-800 px-3.5 py-1.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 focus-visible:ring-offset-2">
              <lucide-icon [img]="UserIcon" class="h-3.5 w-3.5" />
              Sign In
            </a>
          }
        </div>

        <div class="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            (click)="curator.openDrawer()"
            aria-label="Ask Curator"
            class="rounded-md border border-slate-200 bg-white p-2 text-primary-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            <lucide-icon [img]="BotIcon" class="h-4 w-4" />
          </button>
          <button
            type="button"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Toggle Menu"
            class="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            <lucide-icon [img]="mobileOpen() ? XIcon : MenuIcon" class="h-5 w-5" />
          </button>
        </div>
      </nav>

      @if (mobileOpen()) {
        <div class="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div class="flex flex-col space-y-1">
            <a routerLink="/portal" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Time Portal (2006–2046)</a>
            <a routerLink="/museum" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Exhibitions (8 Wings)</a>
            <a routerLink="/simulator" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Future Simulator</a>
            <a routerLink="/impact" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Hall of Human Impact</a>
            <a routerLink="/capsule" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Time Capsule</a>
            <a routerLink="/passport" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100">
              Museum Passport ({{ passport.visitedInventionIds().length }} read)
            </a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" (click)="mobileOpen.set(false)" class="rounded-md px-3 py-2 text-sm font-medium text-primary-800 hover:bg-primary-50">Curator Admin</a>
            }
            <div class="border-t border-slate-200 pt-2">
              @if (auth.isAuthenticated()) {
                <button type="button" (click)="auth.logout(); mobileOpen.set(false)"
                        class="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Sign Out ({{ auth.user()?.displayName }})
                </button>
              } @else {
                <a routerLink="/auth" (click)="mobileOpen.set(false)"
                   class="block rounded-md bg-primary-800 px-3 py-2 text-center text-sm font-medium text-white">
                  Sign In / Create Passport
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
