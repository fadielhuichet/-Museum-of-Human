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
    <div class="museum-panel rounded-3xl p-6 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-300">
            {{ quiz().difficulty }} QUIZ
          </span>
          <h3 class="mt-1 font-display text-2xl font-bold text-white">{{ quiz().title }}</h3>
          <p class="mt-1 text-sm text-slate-400">{{ quiz().description }}</p>
        </div>
        @if (result()) {
          <button
            type="button"
            (click)="resetQuiz()"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs text-slate-200 hover:border-cyan-400">
            <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" /> Retake
          </button>
        }
      </div>

      <div class="mt-6 space-y-6">
        @for (q of quiz().questions; track q.id; let qIdx = $index) {
          <div class="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
            <div class="text-sm font-semibold text-white">
              {{ qIdx + 1 }}. {{ q.prompt }}
            </div>
            <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
              @for (opt of q.options; track opt; let oIdx = $index) {
                <button
                  type="button"
                  [disabled]="result() !== null"
                  (click)="selectOption(qIdx, oIdx)"
                  class="rounded-xl border px-4 py-2.5 text-left text-xs transition"
                  [class]="optionClass(qIdx, oIdx)">
                  {{ opt }}
                </button>
              }
            </div>

            @if (result(); as res) {
              <div class="mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
                   [class]="res.feedback[qIdx].correct
                     ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                     : 'border-rose-500/30 bg-rose-500/10 text-rose-200'">
                <lucide-icon [img]="res.feedback[qIdx].correct ? CheckIcon : XIcon" class="mt-0.5 h-4 w-4 shrink-0" />
                <div>{{ res.feedback[qIdx].explanation }}</div>
              </div>
            }
          </div>
        }
      </div>

      @if (!result()) {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p class="text-xs text-slate-400">
            @if (!auth.isAuthenticated()) {
              Guest mode: instant score below. <a routerLink="/auth" class="text-cyan-300 underline">Sign in</a> to record badges to your Passport.
            } @else {
              Signed in as {{ auth.user()?.displayName }} — results sync directly to your Museum Passport.
            }
          </p>
          <button
            type="button"
            [disabled]="!allAnswered() || submitting()"
            (click)="submit()"
            class="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-40">
            {{ submitting() ? 'Grading...' : 'Submit Answers' }}
          </button>
        </div>
      } @else {
        <div class="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-mono-tech text-xs uppercase text-amber-300">Quiz Complete</div>
              <div class="mt-1 font-display text-2xl font-bold text-white">
                Score: {{ result()!.score }} / {{ result()!.totalQuestions }} ({{ result()!.percentage }}%)
              </div>
            </div>
            @if (result()!.newlyEarnedBadges.length > 0) {
              <div class="flex items-center gap-2 rounded-xl border border-amber-400/40 bg-slate-950/70 px-4 py-2 text-xs text-amber-200">
                <lucide-icon [img]="AwardIcon" class="h-4 w-4 text-amber-400" />
                Badge Unlocked: {{ result()!.newlyEarnedBadges.join(', ') }}
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class QuizRunnerComponent {
  readonly quiz = input.required<Quiz>();

  private readonly api = inject(MuseumApiService);
  readonly auth = inject(AuthService);
  private readonly passport = inject(PassportService);

  readonly CheckIcon = CheckCircle2;
  readonly XIcon = XCircle;
  readonly AwardIcon = Award;
  readonly ResetIcon = RotateCcw;

  readonly selections = signal<Record<number, number>>({});
  readonly submitting = signal(false);
  readonly result = signal<QuizSubmissionResponse | null>(null);

  selectOption(qIdx: number, oIdx: number) {
    this.selections.update((map) => ({ ...map, [qIdx]: oIdx }));
  }

  allAnswered(): boolean {
    return this.quiz().questions.every((_, idx) => this.selections()[idx] !== undefined);
  }

  submit() {
    if (!this.allAnswered()) return;
    const indices = this.quiz().questions.map((_, idx) => this.selections()[idx]);

    if (this.auth.isAuthenticated()) {
      this.submitting.set(true);
      this.api.submitQuiz(this.quiz().slug, indices).subscribe({
        next: (res) => {
          this.result.set(res);
          this.submitting.set(false);
          this.passport.refresh();
        },
        error: () => this.submitting.set(false)
      });
    } else {
      // Honest local evaluation for unauthenticated guests
      const feedback = this.quiz().questions.map((q, idx) => ({
        questionId: q.id,
        selectedIndex: indices[idx],
        correctIndex: q.correctIndex,
        correct: indices[idx] === q.correctIndex,
        explanation: q.explanation
      }));
      const score = feedback.filter((f) => f.correct).length;
      const total = this.quiz().questions.length;
      this.result.set({
        score,
        totalQuestions: total,
        percentage: total ? Math.round((score * 100) / total) : 0,
        feedback,
        newlyEarnedBadges: []
      });
    }
  }

  resetQuiz() {
    this.selections.set({});
    this.result.set(null);
  }

  optionClass(qIdx: number, oIdx: number): string {
    const res = this.result();
    const chosen = this.selections()[qIdx] === oIdx;
    if (!res) {
      return chosen
        ? 'border-cyan-400 bg-cyan-500/15 text-white font-medium'
        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600';
    }
    const isCorrect = res.feedback[qIdx].correctIndex === oIdx;
    if (isCorrect) return 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
    if (chosen && !isCorrect) return 'border-rose-400 bg-rose-500/15 text-rose-100';
    return 'border-slate-800 bg-slate-900/40 text-slate-500';
  }
}
