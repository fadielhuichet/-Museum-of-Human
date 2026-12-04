import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, MessageSquareQuote, Send, Star, CheckCircle2 } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { AuthService } from '../core/auth.service';
import { TimeCapsuleMessage } from '../models/museum.models';

@Component({
  selector: 'app-time-capsule-page',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent-800">
          <lucide-icon [img]="CapsuleIcon" class="h-4 w-4" />
          The Future Message · Collective Time Capsule
        </div>
        <h1 class="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-5xl">
          Write a Message to Humanity in 2046
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          What values, warnings, or hopes should endure across the next twenty years? Seal your reflection into the HUMANITY 2046 collective archive.
        </p>
      </div>

      <div class="mt-10 grid gap-8 lg:grid-cols-12">
        <!-- Composer -->
        <form (ngSubmit)="submit()" class="bg-white border border-slate-200 shadow-sm h-fit rounded-3xl p-6 sm:p-7 lg:col-span-5">
          <h2 class="font-serif text-xl font-semibold text-slate-900">Seal Your Entry</h2>

          <div class="mt-5 space-y-4">
            <div>
              <label for="alias" class="block text-xs font-medium text-slate-700">Your Name / City</label>
              <input
                id="alias"
                type="text"
                [(ngModel)]="authorAlias"
                name="authorAlias"
                required
                minlength="2"
                maxlength="60"
                placeholder="e.g., Maya R. — Montreal"
                class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-100" />
            </div>

            <div>
              <label for="theme" class="block text-xs font-medium text-slate-700">Focus Theme</label>
              <select
                id="theme"
                [(ngModel)]="focusTheme"
                name="focusTheme"
                class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-100">
                <option value="Climate & Oceans">Climate & Oceans</option>
                <option value="Equitable Science">Equitable Science</option>
                <option value="Culture & AI">Culture & AI</option>
                <option value="Space & Peace">Space & Peace</option>
                <option value="Cities & Dignity">Cities & Dignity</option>
              </select>
            </div>

            <div>
              <label for="capsule-msg" class="block text-xs font-medium text-slate-700">Message to 2046</label>
              <textarea
                id="capsule-msg"
                [(ngModel)]="message"
                name="message"
                rows="4"
                required
                minlength="10"
                maxlength="800"
                placeholder="Write at least 10 characters to humanity in 2046..."
                class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-100"></textarea>
            </div>

            @if (errorMsg()) {
              <p class="text-xs text-rose-800">{{ errorMsg() }}</p>
            }
            @if (submittedSuccess()) {
              <div class="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <lucide-icon [img]="CheckIcon" class="h-4 w-4" />
                Sealed into the 2046 Time Capsule!
              </div>
            }

            <button
              type="submit"
              [disabled]="submitting() || authorAlias.trim().length < 2 || message.trim().length < 10"
              class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary-800 bg-primary-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-700 disabled:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 focus-visible:ring-offset-2">
              <lucide-icon [img]="SendIcon" class="h-4 w-4" />
              {{ submitting() ? 'Sealing...' : 'Seal Message to 2046' }}
            </button>
          </div>
        </form>

        <!-- Wall -->
        <div class="space-y-4 lg:col-span-7">
          @if (loading()) {
            @for (n of [1,2,3]; track n) {
              <div class="h-32 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"></div>
            }
          } @else {
            @for (item of messages(); track item.id) {
              <article class="bg-white border border-slate-200 shadow-sm rounded-2xl p-6"
                       [class.border-accent-200]="item.featured">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="font-serif text-sm font-semibold text-slate-900">{{ item.authorAlias }}</span>
                    <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-primary-800">
                      {{ item.focusTheme }}
                    </span>
                  </div>
                  @if (item.featured) {
                    <span class="inline-flex items-center gap-1 text-[11px] font-medium text-accent-800">
                      <lucide-icon [img]="StarIcon" class="h-3.5 w-3.5" /> Curated Highlight
                    </span>
                  }
                </div>
                <p class="mt-3 text-sm leading-relaxed text-slate-700">“{{ item.message }}”</p>
              </article>
            }
          }
        </div>
      </div>
    </div>
  `
})
export class TimeCapsulePageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);
  private readonly auth = inject(AuthService);

  readonly CapsuleIcon = MessageSquareQuote;
  readonly SendIcon = Send;
  readonly StarIcon = Star;
  readonly CheckIcon = CheckCircle2;

  readonly messages = signal<TimeCapsuleMessage[]>([]);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly submittedSuccess = signal(false);

  authorAlias = this.auth.user()?.displayName ?? '';
  focusTheme = 'Equitable Science';
  message = '';

  ngOnInit() {
    this.api.getCapsuleMessages().subscribe({
      next: (list) => {
        this.messages.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  submit() {
    this.errorMsg.set(null);
    this.submittedSuccess.set(false);
    this.submitting.set(true);

    this.api
      .postCapsuleMessage({
        authorAlias: this.authorAlias.trim(),
        focusTheme: this.focusTheme,
        message: this.message.trim()
      })
      .subscribe({
        next: (created) => {
          this.messages.update((list) => [created, ...list]);
          this.message = '';
          this.submitting.set(false);
          this.submittedSuccess.set(true);
        },
        error: () => {
          this.errorMsg.set('Please check your message length (min 10 characters) and try again.');
          this.submitting.set(false);
        }
      });
  }
}
