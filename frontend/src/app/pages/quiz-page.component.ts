import { Component, OnInit, inject, signal } from '@angular/core';
import { LucideAngularModule, HelpCircle } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { Quiz } from '../models/museum.models';
import { QuizRunnerComponent } from '../shared/quiz-runner.component';

@Component({
  selector: 'app-quiz-page',
  standalone: true,
  imports: [LucideAngularModule, QuizRunnerComponent],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#8B5CF6]">
          <lucide-icon [img]="QuizIcon" class="h-4 w-4" />
          KNOWLEDGE CHALLENGES // 2006–2046
        </div>
        <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9] sm:text-5xl">
          MUSEUM QUIZZES
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
          Test your knowledge of historical breakthroughs (2006–2025) and future 2046 scenarios.
        </p>
      </div>

      @if (loading()) {
        <div class="mt-10 h-72 animate-pulse rounded-2xl border border-white/10 bg-[#11111B]"></div>
      } @else if (quizzes().length === 0) {
        <div class="cyber-glass mt-10 rounded-2xl border border-white/10 p-10 text-center text-sm text-[#94A3B8]">
          No quizzes available right now.
        </div>
      } @else {
        <!-- Quiz Selector Tabs -->
        <div class="mt-8 flex flex-wrap gap-2">
          @for (q of quizzes(); track q.id; let idx = $index) {
            <button
              type="button"
              (click)="activeIndex.set(idx)"
              class="rounded-xl border px-4 py-2 font-mono text-xs transition"
              [class]="activeIndex() === idx
                ? 'border-[#8B5CF6]/70 bg-[#8B5CF6]/20 text-[#F1F5F9]'
                : 'border-white/10 bg-[#11111B] text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]'">
              {{ q.title }}
            </button>
          }
        </div>

        <div class="mt-6">
          <app-quiz-runner [quiz]="quizzes()[activeIndex()]" />
        </div>
      }
    </div>
  `
})
export class QuizPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly QuizIcon = HelpCircle;

  readonly quizzes = signal<Quiz[]>([]);
  readonly loading = signal(true);
  readonly activeIndex = signal(0);

  ngOnInit() {
    this.api.getQuizzes().subscribe({
      next: (list) => {
        this.quizzes.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
