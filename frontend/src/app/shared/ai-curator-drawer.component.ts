import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Bot, X, Send, Sparkles, BookOpen, ArrowUpRight } from 'lucide-angular';
import { CuratorUiService } from '../core/curator-ui.service';
import { MuseumApiService } from '../core/museum-api.service';
import { CuratorAskResponse } from '../models/museum.models';
import { EraBadgeComponent } from './era-badge.component';

interface ChatTurn {
  role: 'visitor' | 'curator';
  text: string;
  response?: CuratorAskResponse;
}

@Component({
  selector: 'app-ai-curator-drawer',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, EraBadgeComponent],
  template: `
    @if (ui.open()) {
      <div class="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
           (click)="ui.closeDrawer()"
           role="dialog"
           aria-modal="true"
           aria-label="AI Museum Curator">
        <aside
          class="relative flex h-full w-full max-w-lg flex-col border-l border-slate-700/60 bg-[#070B18] shadow-2xl"
          (click)="$event.stopPropagation()">
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                <lucide-icon [img]="BotIcon" class="h-5 w-5" />
              </div>
              <div>
                <h2 class="font-display text-base font-semibold text-white">ARIA — Museum Curator</h2>
                <p class="text-xs text-slate-400">Archive-grounded guide · 2006–2046</p>
              </div>
            </div>
            <button
              type="button"
              (click)="ui.closeDrawer()"
              aria-label="Close curator guide"
              class="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white">
              <lucide-icon [img]="XIcon" class="h-5 w-5" />
            </button>
          </div>

          <!-- Transparent Mode Notice -->
          <div class="border-b border-slate-800/70 bg-slate-900/60 px-6 py-2.5 text-[11px] leading-relaxed text-slate-300">
            <span class="font-mono-tech text-cyan-300">ARCHIVE MODE:</span>
            Responses are retrieved directly from the HUMANITY 2046 museum database—never fabricated external AI claims.
          </div>

          <!-- Conversation -->
          <div class="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            @if (turns().length === 0) {
              <div class="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <div class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-cyan-300">
                  <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
                  Welcome to the Archive
                </div>
                <p class="text-sm leading-relaxed text-slate-300">
                  Ask me about any breakthrough across our 8 exhibition wings—from real 2006–2025 milestones to our fictional 2026–2046 scenarios.
                </p>
                <div class="mt-4 space-y-2">
                  @for (q of quickQuestions; track q) {
                    <button
                      type="button"
                      (click)="submitQuestion(q)"
                      class="block w-full rounded-xl border border-slate-700/60 bg-slate-950/60 px-3.5 py-2.5 text-left text-xs text-slate-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/10">
                      {{ q }}
                    </button>
                  }
                </div>
              </div>
            }

            @for (turn of turns(); track $index) {
              @if (turn.role === 'visitor') {
                <div class="flex justify-end">
                  <div class="max-w-[85%] rounded-2xl rounded-tr-sm border border-cyan-400/30 bg-cyan-500/15 px-4 py-2.5 text-sm text-cyan-50">
                    {{ turn.text }}
                  </div>
                </div>
              } @else {
                <div class="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <div class="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                    {{ turn.text }}
                  </div>

                  @if (turn.response?.citations?.length) {
                    <div class="border-t border-slate-800 pt-3">
                      <p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        <lucide-icon [img]="BookOpenIcon" class="h-3.5 w-3.5" />
                        Museum Sources Cited
                      </p>
                      <div class="space-y-2">
                        @for (cite of turn.response!.citations; track cite.slug) {
                          <a
                            [routerLink]="['/discovery', cite.slug]"
                            (click)="ui.closeDrawer()"
                            class="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs transition hover:border-cyan-400/50">
                            <div>
                              <div class="font-medium text-white">{{ cite.title }} ({{ cite.year }})</div>
                              <div class="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                                <span>{{ cite.exhibitionTitle }}</span>
                                <app-era-badge [era]="cite.eraType" />
                              </div>
                            </div>
                            <lucide-icon [img]="ArrowUpRightIcon" class="h-4 w-4 shrink-0 text-cyan-400" />
                          </a>
                        }
                      </div>
                    </div>
                  }

                  @if (turn.response?.suggestedFollowUps?.length) {
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      @for (follow of turn.response!.suggestedFollowUps.slice(0, 2); track follow) {
                        <button
                          type="button"
                          (click)="submitQuestion(follow)"
                          class="rounded-full border border-slate-700/70 bg-slate-950/70 px-3 py-1 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200">
                          {{ follow }}
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            }

            @if (loading()) {
              <div class="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-xs text-slate-400">
                <span class="h-2 w-2 animate-ping rounded-full bg-cyan-400"></span>
                Searching museum archive records...
              </div>
            }

            @if (errorMsg()) {
              <div class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {{ errorMsg() }}
              </div>
            }
          </div>

          <!-- Input -->
          <form (ngSubmit)="submitQuestion(draft())" class="border-t border-slate-800/80 p-4">
            <div class="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/90 px-3 py-2 focus-within:border-cyan-400/60">
              <input
                type="text"
                [(ngModel)]="draft"
                name="question"
                placeholder="Ask the curator about 2006–2046..."
                class="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                [disabled]="loading()" />
              <button
                type="submit"
                [disabled]="loading() || !draft().trim()"
                aria-label="Send question"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40">
                <lucide-icon [img]="SendIcon" class="h-4 w-4" />
              </button>
            </div>
          </form>
        </aside>
      </div>
    }
  `
})
export class AiCuratorDrawerComponent {
  readonly ui = inject(CuratorUiService);
  private readonly api = inject(MuseumApiService);

  readonly BotIcon = Bot;
  readonly XIcon = X;
  readonly SendIcon = Send;
  readonly SparklesIcon = Sparkles;
  readonly BookOpenIcon = BookOpen;
  readonly ArrowUpRightIcon = ArrowUpRight;

  readonly draft = signal('');
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly turns = signal<ChatTurn[]>([]);

  readonly quickQuestions = [
    'What was the most important invention of the last 40 years?',
    'How did artificial intelligence change medicine?',
    'What could humanity achieve by 2046?',
    'Show me inventions that protect the environment.'
  ];

  constructor() {
    effect(() => {
      const pre = this.ui.prefilledPrompt();
      if (pre && this.ui.open()) {
        this.ui.prefilledPrompt.set(null);
        this.submitQuestion(pre);
      }
    });
  }

  submitQuestion(raw: string) {
    const question = raw.trim();
    if (!question || this.loading()) return;

    this.errorMsg.set(null);
    this.draft.set('');
    this.turns.update((t) => [...t, { role: 'visitor', text: question }]);
    this.loading.set(true);

    this.api
      .askCurator({
        question,
        currentRoomSlug: this.ui.currentRoomSlug(),
        currentInventionSlug: this.ui.currentInventionSlug()
      })
      .subscribe({
        next: (res) => {
          this.turns.update((t) => [
            ...t,
            { role: 'curator', text: res.answer, response: res }
          ]);
          this.loading.set(false);
        },
        error: () => {
          this.errorMsg.set('Unable to reach the museum archive right now. Please try again.');
          this.loading.set(false);
        }
      });
  }
}
