import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, CheckCircle2, XCircle, Award, RotateCcw } from 'lucide-angular';
import { Quiz, QuizSubmissionResponse } from '../models/museum.models';
import { MuseumApiService } from '../core/museum-api.service';
import { AuthService } from '../core/auth.service';
import { PassportService } from '../core/passport.service';

@Component({
  selector: 'app-quiz-runner',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="cyber-glass rounded-2xl border border-white/10 p-6 sm:p-8">
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span class="font-mono text-xs font-medium uppercase tracking-widest text-[#8B5CF6]">
            {{ quiz().difficulty }} QUIZ
          </span>
          <h3 class="mt-1 font-display text-xl font-bold tracking-wide text-[#F1F5F9] sm:text-2xl">
            {{ quiz().title }}
          </h3>
          <p class="mt-1 text-sm text-[#94A3B8]">{{ quiz().description }}</p>
        </div>
        @if (result()) {
          <button
            type="button"
            (click)="resetQuiz()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#08080D]/80 px-3 py-1.5 font-mono text-xs font-medium text-[#F1F5F9] transition hover:border-[#00F5FF]/50 hover:text-[#00F5FF]">
            <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" /> RETAKE
          </button>
        }
      </div>

      <div class="mt-6 space-y-5">
        @for (q of quiz().questions; track q.id; let qIdx = $index) {
          <div class="rounded-xl border border-white/10 bg-[#08080D]/70 p-5">
            <div class="text-sm font-semibold text-[#F1F5F9]">
              {{ qIdx + 1 }}. {{ q.prompt }}
            </div>
            <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
              @for (opt of q.options; track opt; let oIdx = $index) {
                <button
                  type="button"
                  [disabled]="result() !== null"
                  (click)="selectOption(qIdx, oIdx)"
                  class="rounded-xl border px-4 py-3 text-left text-xs transition disabled:cursor-not-allowed"
                  [class]="optionClass(qIdx, oIdx)">
                  {{ opt }}
                </button>
              }
            </div>

            @if (result(); as res) {
              <div
                class="mt-3 flex items-start gap-2 rounded-xl border px-4 py-3 text-xs leading-relaxed"
                [class]="res.feedback[qIdx].correct
                  ? 'border-[#00F5FF]/40 bg-[#00F5FF]/10 text-[#F1F5F9]'
                  : 'border-[#FF2E93]/40 bg-[#FF2E93]/10 text-[#F1F5F9]'">
                <lucide-icon
                  [img]="res.feedback[qIdx].correct ? CheckIcon : XIcon"
                  class="mt-0.5 h-4 w-4 shrink-0"
                  [class]="res.feedback[qIdx].correct ? 'text-[#00F5FF]' : 'text-[#FF2E93]'" />
                <div>{{ res.feedback[qIdx].explanation }}</div>
              </div>
            }
          </div>
        }
      </div>

      @if (!result()) {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p class="text-xs text-[#94A3B8]">
            @if (!auth.isAuthenticated()) {
              Guest mode: instant grading. <a routerLink="/auth" class="font-mono text-[#00F5FF] underline">Sign in</a> to save badges.
            } @else {
              Signed in as {{ auth.user()?.displayName }} — score syncs to your profile.
            }
          </p>
          <button
            type="button"
            [disabled]="!allAnswered() || submitting()"
            (click)="submit()"
            class="rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-[#94A3B8]/50">
            {{ submitting() ? 'GRADING...' : 'SUBMIT ANSWERS' }}
          </button>
        </div>
      } @else {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#00F5FF]/35 bg-[#00F5FF]/10 p-5">
          <div>
            <div class="font-mono text-xs uppercase tracking-wider text-[#00F5FF]">SCORE RESULT</div>
            <div class="mt-1 font-display text-2xl font-bold text-[#F1F5F9]">
              {{ result()!.score }} / {{ result()!.totalQuestions }} ({{ result()!.percentage }}%)
            </div>
          </div>
          @if (result()!.newlyEarnedBadges.length > 0) {
            <div class="inline-flex items-center gap-2 rounded-xl border border-[#FF2E93]/50 bg-[#FF2E93]/15 px-4 py-2 font-mono text-xs font-semibold text-[#FF2E93]">
              <lucide-icon [img]="AwardIcon" class="h-4 w-4" />
              Badge Unlocked: {{ result()!.newlyEarnedBadges.join(', ') }}
            </div>
          }
        </div>
      }
    </div>
  `
})
export class QuizRunnerComponent {
  private readonly api = inject(MuseumApiService);
  readonly auth = inject(AuthService);
  private readonly passport = inject(PassportService);

  readonly quiz = input.required<Quiz>();

  readonly CheckIcon = CheckCircle2;
  readonly XIcon = XCircle;
  readonly AwardIcon = Award;
  readonly ResetIcon = RotateCcw;

  readonly selected = signal<Record<number, number>>({});
  readonly submitting = signal(false);
  readonly result = signal<QuizSubmissionResponse | null>(null);

  selectOption(questionIndex: number, optionIndex: number) {
    this.selected.update((map) => ({ ...map, [questionIndex]: optionIndex }));
  }

  allAnswered(): boolean {
    const qCount = this.quiz().questions.length;
    const map = this.selected();
    for (let i = 0; i < qCount; i++) {
      if (map[i] === undefined) return false;
    }
    return true;
  }

  optionClass(qIdx: number, oIdx: number): string {
    const res = this.result();
    const chosen = this.selected()[qIdx];

    if (!res) {
      return chosen === oIdx
        ? 'border-[#00F5FF] bg-[#00F5FF]/15 text-[#00F5FF] font-semibold'
        : 'border-white/15 bg-[#11111B]/80 text-[#94A3B8] hover:border-white/30 hover:text-[#F1F5F9]';
    }

    const fb = res.feedback[qIdx];
    if (oIdx === fb.correctIndex) {
      return 'border-[#00F5FF] bg-[#00F5FF]/15 text-[#00F5FF] font-semibold';
    }
    if (oIdx === chosen && !fb.correct) {
      return 'border-[#FF2E93] bg-[#FF2E93]/15 text-[#FF2E93]';
    }
    return 'border-white/10 bg-[#11111B]/40 text-[#94A3B8]/60';
  }

  submit() {
    if (!this.allAnswered() || this.submitting()) return;
    this.submitting.set(true);
    const indices = this.quiz().questions.map((_, i) => this.selected()[i]);

    this.api.submitQuiz(this.quiz().slug, indices).subscribe({
      next: (res) => {
        this.result.set(res);
        this.submitting.set(false);
        this.passport.refresh();
      },
      error: () => {
        this.submitting.set(false);
      }
    });
  }

  resetQuiz() {
    this.selected.set({});
    this.result.set(null);
  }
}
