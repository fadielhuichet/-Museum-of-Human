import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, FlaskConical, ShieldAlert, Sparkles, SlidersHorizontal } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import { FutureScenario } from '../models/museum.models';

@Component({
  selector: 'app-future-simulator-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="max-w-3xl">
        <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-300">
          <lucide-icon [img]="FlaskIcon" class="h-4 w-4" />
          The What-If Machine · Speculative Lab
        </div>
        <h1 class="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
          The Future Simulator
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Explore hypothetical 2046 worlds. Adjust civic governance and global access parameters to inspect how breakthroughs amplify benefits—or trigger unintended risks.
        </p>
      </div>

      <!-- Explicit Hypothetical Banner -->
      <div class="mt-6 rounded-2xl border border-violet-400/35 bg-violet-500/10 px-5 py-3.5 text-xs text-violet-100">
        <strong>Hypothetical Simulation Disclaimer:</strong> Every scenario and indicator inside the What-If Machine is a creative thought experiment—not a verified prediction or historical claim.
      </div>

      @if (loading()) {
        <div class="mt-10 h-80 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"></div>
      } @else {
        <div class="mt-8 grid gap-8 lg:grid-cols-12">
          <!-- Scenario Selector -->
          <div class="space-y-3 lg:col-span-4">
            <h2 class="font-mono-tech text-xs uppercase tracking-wider text-slate-400">Select a Hypothetical Question</h2>
            @for (sc of scenarios(); track sc.id) {
              <button
                type="button"
                (click)="activeScenario.set(sc)"
                class="block w-full rounded-2xl border p-4 text-left transition"
                [class]="activeScenario()?.id === sc.id
                  ? 'border-violet-400/70 bg-violet-500/15 text-white'
                  : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-600'">
                <div class="font-mono-tech text-[10px] uppercase tracking-wider text-violet-300">{{ sc.domainTag }}</div>
                <div class="mt-1.5 font-display text-sm font-semibold">{{ sc.promptQuestion }}</div>
              </button>
            }
          </div>

          <!-- Interactive Machine Console -->
          @if (activeScenario(); as sc) {
            <div class="space-y-6 lg:col-span-8">
              <div class="museum-panel rounded-3xl p-6 sm:p-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-[11px] font-medium text-violet-200">
                    Hypothetical Scenario · 2046 Simulation
                  </span>
                  <span class="font-mono-tech text-xs text-slate-400">{{ sc.domainTag }}</span>
                </div>

                <h2 class="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">{{ sc.title }}</h2>
                <p class="mt-3 text-sm leading-relaxed text-slate-300">{{ sc.summary }}</p>

                <!-- Interactive Sliders -->
                <div class="mt-7 rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                  <div class="mb-4 flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-cyan-300">
                    <lucide-icon [img]="SlidersIcon" class="h-4 w-4" />
                    Adjust Scenario Governance & Adoption Levers
                  </div>

                  <div class="grid gap-5 sm:grid-cols-2">
                    <div>
                      <div class="flex justify-between text-xs text-slate-300">
                        <span>Equitable Global Access</span>
                        <span class="font-mono-tech text-cyan-300">{{ equityLever() }}%</span>
                      </div>
                      <input type="range" min="10" max="100" [value]="equityLever()"
                             (input)="onEquityChange($event)"
                             class="mt-2 h-1.5 w-full cursor-pointer accent-cyan-400" />
                    </div>

                    <div>
                      <div class="flex justify-between text-xs text-slate-300">
                        <span>Ecological & Ethics Guardrails</span>
                        <span class="font-mono-tech text-violet-300">{{ guardrailLever() }}%</span>
                      </div>
                      <input type="range" min="10" max="100" [value]="guardrailLever()"
                             (input)="onGuardrailChange($event)"
                             class="mt-2 h-1.5 w-full cursor-pointer accent-violet-400" />
                    </div>
                  </div>

                  <!-- Simulated Outcome Bars -->
                  <div class="mt-6 grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-2">
                    <div>
                      <div class="flex justify-between text-xs">
                        <span class="text-emerald-300">Simulated Societal Resilience</span>
                        <span class="font-mono-tech text-white">{{ simulatedBenefitIndex() }}/100</span>
                      </div>
                      <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div class="h-full rounded-full bg-emerald-400 transition-all duration-300"
                             [style.width.%]="simulatedBenefitIndex()"></div>
                      </div>
                    </div>

                    <div>
                      <div class="flex justify-between text-xs">
                        <span class="text-amber-300">Simulated Unintended Risk Exposure</span>
                        <span class="font-mono-tech text-white">{{ simulatedRiskIndex() }}/100</span>
                      </div>
                      <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div class="h-full rounded-full bg-amber-400 transition-all duration-300"
                             [style.width.%]="simulatedRiskIndex()"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Positive vs Risk Columns -->
                <div class="mt-6 grid gap-5 md:grid-cols-2">
                  <div class="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5">
                    <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-emerald-300">
                      <lucide-icon [img]="SparklesIcon" class="h-4 w-4" />
                      Potential Positive Impacts
                    </div>
                    <ul class="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
                      @for (item of splitPoints(sc.positiveImpacts); track item) {
                        <li class="flex gap-2">
                          <span class="text-emerald-400">•</span>
                          <span>{{ item }}</span>
                        </li>
                      }
                    </ul>
                  </div>

                  <div class="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5">
                    <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-amber-300">
                      <lucide-icon [img]="AlertIcon" class="h-4 w-4" />
                      Risks & Governance Challenges
                    </div>
                    <ul class="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
                      @for (item of splitPoints(sc.risksAndChallenges); track item) {
                        <li class="flex gap-2">
                          <span class="text-amber-400">•</span>
                          <span>{{ item }}</span>
                        </li>
                      }
                    </ul>
                  </div>
                </div>

                <div class="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span class="font-semibold text-slate-300">Key Variables:</span>
                  @for (v of sc.keyVariables.split('|'); track v) {
                    <span class="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] text-slate-200">{{ v }}</span>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class FutureSimulatorPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly FlaskIcon = FlaskConical;
  readonly AlertIcon = ShieldAlert;
  readonly SparklesIcon = Sparkles;
  readonly SlidersIcon = SlidersHorizontal;

  readonly scenarios = signal<FutureScenario[]>([]);
  readonly activeScenario = signal<FutureScenario | null>(null);
  readonly loading = signal(true);

  readonly equityLever = signal(72);
  readonly guardrailLever = signal(68);

  readonly simulatedBenefitIndex = computed(() =>
    Math.min(98, Math.round(this.equityLever() * 0.55 + this.guardrailLever() * 0.42))
  );

  readonly simulatedRiskIndex = computed(() =>
    Math.max(8, Math.round(100 - (this.guardrailLever() * 0.65 + this.equityLever() * 0.25)))
  );

  ngOnInit() {
    this.api.getScenarios().subscribe({
      next: (list) => {
        this.scenarios.set(list);
        if (list.length > 0) this.activeScenario.set(list[0]);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onEquityChange(e: Event) {
    this.equityLever.set(Number((e.target as HTMLInputElement).value));
  }

  onGuardrailChange(e: Event) {
    this.guardrailLever.set(Number((e.target as HTMLInputElement).value));
  }

  splitPoints(raw: string): string[] {
    return raw.split(';').map((s) => s.trim()).filter(Boolean);
  }
}
