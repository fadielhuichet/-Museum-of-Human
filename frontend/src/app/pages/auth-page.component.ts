import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, KeyRound, UserPlus, Sparkles } from 'lucide-angular';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="mx-auto flex max-w-lg flex-col px-4 py-16 sm:px-6">
      <div class="cyber-glass rounded-2xl border border-white/10 p-7 sm:p-9">
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#00F5FF]">
          <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
          HUMANITY 2046 ACCESS
        </div>
        <h1 class="mt-3 font-display text-2xl font-bold tracking-wide text-[#F1F5F9] sm:text-3xl">
          {{ mode() === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT' }}
        </h1>
        <p class="mt-2 text-xs text-[#94A3B8]">
          Sync your saved favorites, visited rooms, and quiz badges across sessions.
        </p>

        @if (favoriteNotice()) {
          <div class="mt-4 rounded-xl border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-2.5 font-mono text-xs text-[#FF2E93]">
            Sign in or create an account to save inventions to your favorites.
          </div>
        }

        <!-- Mode Switch -->
        <div class="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#08080D]/80 p-1">
          <button
            type="button"
            (click)="mode.set('login'); errorMsg.set(null)"
            class="rounded-lg py-2 font-mono text-xs font-semibold transition"
            [class]="mode() === 'login' ? 'bg-[#00F5FF]/15 text-[#00F5FF]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'">
            SIGN IN
          </button>
          <button
            type="button"
            (click)="mode.set('register'); errorMsg.set(null)"
            class="rounded-lg py-2 font-mono text-xs font-semibold transition"
            [class]="mode() === 'register' ? 'bg-[#00F5FF]/15 text-[#00F5FF]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'">
            REGISTER
          </button>
        </div>

        <form (ngSubmit)="submit()" class="mt-6 space-y-4">
          @if (mode() === 'register') {
            <div>
              <label for="displayName" class="block font-mono text-xs text-[#94A3B8]">DISPLAY NAME</label>
              <input
                id="displayName"
                type="text"
                [(ngModel)]="displayName"
                name="displayName"
                required
                minlength="2"
                placeholder="Your Explorer Name"
                class="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
            </div>
          }

          <div>
            <label for="email" class="block font-mono text-xs text-[#94A3B8]">EMAIL ADDRESS</label>
            <input
              id="email"
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              placeholder="explorer@humanity2046.org"
              class="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
          </div>

          <div>
            <label for="password" class="block font-mono text-xs text-[#94A3B8]">PASSWORD</label>
            <input
              id="password"
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              minlength="6"
              placeholder="••••••••"
              class="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
          </div>

          @if (errorMsg()) {
            <div class="rounded-xl border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-2.5 text-xs text-[#FF2E93]">
              {{ errorMsg() }}
            </div>
          }

          <button
            type="submit"
            [disabled]="loading()"
            class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-5 py-3 font-mono text-xs font-semibold tracking-wider text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D] disabled:opacity-50">
            <lucide-icon [img]="mode() === 'login' ? KeyIcon : UserPlusIcon" class="h-4 w-4" />
            {{ loading() ? 'AUTHENTICATING...' : (mode() === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT') }}
          </button>
        </form>

        <!-- Demo Accounts -->
        <div class="mt-6 rounded-xl border border-white/10 bg-[#08080D]/70 p-4 text-xs text-[#94A3B8]">
          <div class="font-mono text-[11px] uppercase tracking-wider text-[#F1F5F9]">Demo Accounts</div>
          <div class="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              (click)="fillDemo('visitor@humanity2046.org', 'visitor2046')"
              class="rounded-lg border border-[#00F5FF]/35 bg-[#00F5FF]/10 px-3 py-1.5 font-mono text-[11px] text-[#00F5FF] hover:bg-[#00F5FF]/20">
              Visitor Demo
            </button>
            <button
              type="button"
              (click)="fillDemo('curator@humanity2046.org', 'curator2046')"
              class="rounded-lg border border-[#FF2E93]/35 bg-[#FF2E93]/10 px-3 py-1.5 font-mono text-[11px] text-[#FF2E93] hover:bg-[#FF2E93]/20">
              Admin Curator Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuthPageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly KeyIcon = KeyRound;
  readonly UserPlusIcon = UserPlus;
  readonly SparklesIcon = Sparkles;

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly favoriteNotice = signal(false);

  email = '';
  password = '';
  displayName = '';

  ngOnInit() {
    this.route.queryParamMap.subscribe((q) => {
      this.favoriteNotice.set(q.get('reason') === 'favorite');
    });
  }

  fillDemo(email: string, password: string) {
    this.mode.set('login');
    this.email = email;
    this.password = password;
    this.errorMsg.set(null);
  }

  submit() {
    this.errorMsg.set(null);
    this.loading.set(true);

    const obs =
      this.mode() === 'login'
        ? this.auth.login(this.email, this.password)
        : this.auth.register(this.email, this.password, this.displayName);

    obs.subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate([res.user.role === 'ADMIN' ? '/admin' : '/favorites']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.error || 'Authentication failed. Check your credentials.');
      }
    });
  }
}
