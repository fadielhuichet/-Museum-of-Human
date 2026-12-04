import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Bot, X, Send, BookOpen, ArrowUpRight } from 'lucide-angular';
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
      <div class="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]"
           (click)="ui.closeDrawer()"
           role="dialog"
           aria-modal="true"
           aria-label="Museum Curator Guide">
        <aside
          class="relative flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white"
          (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-primary-800">
                <lucide-icon [img]="BotIcon" class="h-4 w-4" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-slate-900">ARIA — Archival Curator</h2>
                <p class="text-xs text-slate-500">Database-grounded museum index (2006–2046)</p>
              </div>
            </div>
            <button
              type="button"
              (click)="ui.closeDrawer()"
              aria-label="Close curator guide"
              class="rounded-md p-2 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
              <lucide-icon [img]="XIcon" class="h-4 w-4" />
            </button>
          </div>

          <div class="border-b border-slate-200 bg-slate-50 px-6 py-2.5 text-xs leading-relaxed text-slate-600">
            <span class="font-mono font-medium text-primary-800">ARCHIVE RETRIEVAL:</span>
            Answers cite stored museum records directly without external generative models.
          </div>

          <div class="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            @if (turns().length === 0) {
              <div class="rounded-lg border border-slate-200 bg-slate-50 p-5">
                <h3 class="text-sm font-semibold text-slate-900">Query the Exhibition Catalog</h3>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">
                  Ask about any invention, wing, ethical risk, or contrast between verified 2006–2025 records and 2046 fiction.
                </p>
                <div class="mt-4 space-y-2">
                  @for (q of quickQuestions; track q) {
                    <button
                      type="button"
                      (click)="submitQuestion(q)"
                      class="block w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-primary-300 hover:bg-primary-50/40 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
                      {{ q }}
                    </button>
                  }
                </div>
              </div>
            }

            @for (turn of turns(); track $index) {
              @if (turn.role === 'visitor') {
                <div class="flex justify-end">
                  <div class="max-w-[85%] rounded-lg bg-primary-800 px-4 py-2.5 text-sm text-white">
                    {{ turn.text }}
                  </div>
                </div>
              } @else {
                <div class="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div class="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                    {{ turn.text }}
                  </div>

                  @if (turn.response?.citations?.length) {
                    <div class="border-t border-slate-200 pt-3">
                      <p class="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <lucide-icon [img]="BookOpenIcon" class="h-3.5 w-3.5" />
                        Cited Catalog Entries
                      </p>
                      <div class="space-y-2">
                        @for (cite of turn.response!.citations; track cite.slug) {
                          <a
                            [routerLink]="['/discovery', cite.slug]"
                            (click)="ui.closeDrawer()"
                            class="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs transition-colors duration-150 hover:border-primary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
                            <div>
                              <div class="font-medium text-slate-900">{{ cite.title }} ({{ cite.year }})</div>
                              <div class="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                <span>{{ cite.exhibitionTitle }}</span>
                                <app-era-badge [era]="cite.eraType" />
                              </div>
                            </div>
                            <lucide-icon [img]="ArrowUpRightIcon" class="h-4 w-4 shrink-0 text-primary-800" />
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
                          class="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 transition-colors duration-150 hover:border-primary-300 hover:text-primary-800">
                          {{ follow }}
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            }

            @if (loading()) {
              <div class="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Searching catalog entries...
              </div>
            }

            @if (errorMsg()) {
              <div class="rounded-md border border-accent-300 bg-accent-50 px-4 py-3 text-xs text-accent-900">
                {{ errorMsg() }}
              </div>
            }
          </div>

          <form (ngSubmit)="submitQuestion(draft())" class="border-t border-slate-200 p-4">
            <div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-100">
              <input
                type="text"
                [(ngModel)]="draft"
                name="question"
                placeholder="Ask about 2006–2046 inventions..."
                class="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                [disabled]="loading()" />
              <button
                type="submit"
                [disabled]="loading() || !draft().trim()"
                aria-label="Send question"
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-800 text-white transition-colors duration-150 hover:bg-primary-900 disabled:opacity-40">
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

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.ui.open()) {
      this.ui.closeDrawer();
    }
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
