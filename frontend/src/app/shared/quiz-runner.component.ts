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
    <div class="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span class="font-mono text-xs font-medium uppercase tracking-wider text-accent-700">
            {{ quiz().difficulty }} Check
          </span>
          <h3 class="mt-1 font-serif text-2xl font-medium tracking-tight text-slate-900">{{ quiz().title }}</h3>
          <p class="mt-1 text-sm text-slate-600">{{ quiz().description }}</p>
        </div>
        @if (result()) {
          <button
            type="button"
            (click)="resetQuiz()"
            class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800">
            <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" /> Retake
          </button>
        }
      </div>

      <div class="mt-6 space-y-6">
        @for (q of quiz().questions; track q.id; let qIdx = $index) {
          <div class="rounded-lg border border-slate-200 bg-slate-50/60 p-5">
            <div class="text-sm font-semibold text-slate-900">
              {{ qIdx + 1 }}. {{ q.prompt }}
            </div>
            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              @for (opt of q.options; track opt; let oIdx = $index) {
                <button
                  type="button"
                  [disabled]="result() !== null"
                  (click)="selectOption(qIdx, oIdx)"
                  class="rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800"
                  [class]="optionClass(qIdx, oIdx)">
                  {{ opt }}
                </button>
              }
            </div>

            @if (result(); as res) {
              <div class="mt-3 flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed"
                   [class]="res.feedback[qIdx].correct
                     ? 'border-primary-200 bg-primary-50 text-primary-900'
                     : 'border-accent-200 bg-accent-50 text-accent-900'">
                <lucide-icon [img]="res.feedback[qIdx].correct ? CheckIcon : XIcon" class="mt-0.5 h-4 w-4 shrink-0" />
                <div>{{ res.feedback[qIdx].explanation }}</div>
              </div>
            }
          </div>
        }
      </div>

      @if (!result()) {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <p class="text-xs text-slate-500">
            @if (!auth.isAuthenticated()) {
              Guest session: instant grading below. <a routerLink="/auth" class="font-medium text-primary-800 underline">Sign in</a> to record badges.
            } @else {
              Signed in as {{ auth.user()?.displayName }} — score saves to your Passport.
            }
          </p>
          <button
            type="button"
            [disabled]="!allAnswered() || submitting()"
            (click)="submit()"
            class="rounded-md bg-primary-800 px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-primary-900 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 focus-visible:ring-offset-2">
            {{ submitting() ? 'Grading...' : 'Submit Answers' }}
          </button>
        </div>
      } @else {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-5">
          <div>
            <div class="font-mono text-xs uppercase text-slate-500">Result</div>
            <div class="mt-1 font-serif text-2xl font-medium text-slate-900">
              {{ result()!.score }} / {{ result()!.totalQuestions }} correct ({{ result()!.percentage }}%)
            </div>
          </div>
          @if (result()!.newlyEarnedBadges.length > 0) {
            <div class="inline-flex items-center gap-2 rounded-md border border-accent-200 bg-accent-50 px-3.5 py-2 text-xs font-medium text-accent-900">
              <lucide-icon [img]="AwardIcon" class="h-4 w-4 text-accent-600" />
              Badge Unlocked: {{ result()!.newlyEarnedBadges.join(', ') }}
            </div>
          }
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
        ? 'border-primary-700 bg-primary-50 text-primary-900 font-medium'
        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300';
    }
    const isCorrect = res.feedback[qIdx].correctIndex === oIdx;
    if (isCorrect) return 'border-primary-600 bg-primary-50 font-medium text-primary-900';
    if (chosen && !isCorrect) return 'border-accent-500 bg-accent-50 text-accent-900';
    return 'border-slate-200 bg-slate-50 text-slate-400';
  }
}
