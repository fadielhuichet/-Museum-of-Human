import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, KeyRound, UserPlus, Sparkles } from 'lucide-angular';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="mx-auto flex max-w-lg flex-col px-4 py-16 sm:px-6">
      <div class="museum-panel rounded-3xl p-7 sm:p-9">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-cyan-300">
          <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
          HUMANITY 2046 Access
        </div>
        <h1 class="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {{ mode() === 'login' ? 'Sign In to Your Passport' : 'Create Your Museum Passport' }}
        </h1>
        <p class="mt-2 text-xs text-slate-400">
          Any discoveries or favorites you collected as a guest will automatically sync to your account.
        </p>

        <!-- Toggle -->
        <div class="mt-6 grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          <button
            type="button"
            (click)="mode.set('login'); errorMsg.set(null)"
            class="rounded-lg py-2 text-xs font-semibold transition"
            [class]="mode() === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'">
            Sign In
          </button>
          <button
            type="button"
            (click)="mode.set('register'); errorMsg.set(null)"
            class="rounded-lg py-2 text-xs font-semibold transition"
            [class]="mode() === 'register' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'">
            Create Account
          </button>
        </div>

        <form (ngSubmit)="submit()" class="mt-6 space-y-4">
          @if (mode() === 'register') {
            <div>
              <label for="displayName" class="block text-xs font-medium text-slate-300">Display Name</label>
              <input
                id="displayName"
                type="text"
                [(ngModel)]="displayName"
                name="displayName"
                required
                minlength="2"
                placeholder="Your Explorer Name"
                class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none" />
            </div>
          }

          <div>
            <label for="email" class="block text-xs font-medium text-slate-300">Email Address</label>
            <input
              id="email"
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              placeholder="explorer@humanity2046.org"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none" />
          </div>

          <div>
            <label for="password" class="block text-xs font-medium text-slate-300">Password</label>
            <input
              id="password"
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              minlength="6"
              placeholder="••••••••"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none" />
          </div>

          @if (errorMsg()) {
            <div class="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              {{ errorMsg() }}
            </div>
          }

          <button
            type="submit"
            [disabled]="loading()"
            class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40">
            <lucide-icon [img]="mode() === 'login' ? KeyIcon : UserPlusIcon" class="h-4 w-4" />
            {{ loading() ? 'Authenticating...' : (mode() === 'login' ? 'Sign In' : 'Create Passport') }}
          </button>
        </form>

        <!-- Demo Credentials Helper -->
        <div class="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-400">
          <div class="font-semibold text-slate-200">Competition Demo Accounts</div>
          <div class="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              (click)="fillDemo('visitor@humanity2046.org', 'visitor2046')"
              class="rounded-lg border border-slate-700 px-3 py-1.5 text-[11px] text-cyan-300 hover:border-cyan-400">
              Fill Visitor Demo
            </button>
            <button
              type="button"
              (click)="fillDemo('curator@humanity2046.org', 'curator2046')"
              class="rounded-lg border border-slate-700 px-3 py-1.5 text-[11px] text-violet-300 hover:border-violet-400">
              Fill Admin Curator Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuthPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly KeyIcon = KeyRound;
  readonly UserPlusIcon = UserPlus;
  readonly SparklesIcon = Sparkles;

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  email = '';
  password = '';
  displayName = '';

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
        this.router.navigate([res.user.role === 'ADMIN' ? '/admin' : '/passport']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.error || 'Authentication failed. Check your credentials.');
      }
    });
  }
}
