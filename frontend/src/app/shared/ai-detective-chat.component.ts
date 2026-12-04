import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, HostListener, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  ShieldAlert,
  X,
  Send,
  RotateCcw,
  Cpu,
  UserCheck,
  HelpCircle,
  Sparkles,
  Loader2
} from 'lucide-angular';
import { DetectiveUiService } from '../core/detective-ui.service';

interface DetectiveMessage {
  sender: 'detective' | 'visitor';
  text: string;
  tag?: string;
  turn?: number;
}

interface TurnTelemetry {
  text: string;
  charCount: number;
  elapsedMs: number;
  pasted: boolean;
  aiSignals: string[];
  humanSignals: string[];
  delta: number;
}

interface DetectiveApiResponse {
  reply: string;
  suspicion: number;
  verdict: 'HUMAN' | 'AI' | 'UNCERTAIN' | null;
  clues: string[];
  model: string;
  fallback: boolean;
}

type VerdictType = 'HUMAN' | 'AI' | 'UNCERTAIN';

@Component({
  selector: 'app-ai-detective-chat',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div data-pg-ignore>
      @if (ui.open()) {
        <div
          class="fixed inset-0 z-50 flex items-end justify-center bg-[#08080D]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          (click)="quitInterrogation()"
          role="dialog"
          aria-modal="true"
          aria-label="Interrogatoire Anti-IA">
          <section
            (click)="$event.stopPropagation()"
            class="flex h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-[#00F5FF]/45 bg-[#0A0B14] text-[#F1F5F9] shadow-[0_0_50px_-10px_rgba(0,245,255,0.45)] sm:h-[650px] sm:rounded-2xl">
            <!-- Header -->
            <header class="flex items-center justify-between gap-3 border-b border-white/10 bg-[#11111B]/95 px-5 py-3.5">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF2E93]/50 bg-[#FF2E93]/15 text-[#FF2E93]">
                  <lucide-icon [img]="ShieldAlertIcon" class="h-5 w-5" />
                </div>
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h2 class="font-display text-sm font-bold tracking-wide text-[#F1F5F9]">
                      INSPECTEUR TURING-09
                    </h2>
                    <span class="rounded-full border border-[#00F5FF]/40 bg-[#00F5FF]/10 px-2 py-0.5 font-mono text-[10px] text-[#00F5FF]">
                      {{ visitorTurns() }}/{{ maxTurns }} RÉPONSES
                    </span>
                    <span class="rounded-full border border-[#8B5CF6]/50 bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-[10px] text-[#8B5CF6]">
                      {{ activeModel() }}
                    </span>
                  </div>
                  <p class="font-mono text-[11px] text-[#94A3B8]">
                    Brigade Anti-IA // Prouve que tu n'es pas une machine
                  </p>
                </div>
              </div>

              <button
                type="button"
                (click)="quitInterrogation()"
                class="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#08080D] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#94A3B8] transition hover:border-[#FF2E93]/60 hover:text-[#FF2E93]">
                <lucide-icon [img]="XIcon" class="h-3.5 w-3.5" />
                Quitter
              </button>
            </header>

            <!-- Live Suspicion Meter -->
            <div class="border-b border-white/10 bg-[#0D0E18] px-5 py-2.5">
              <div class="flex items-center justify-between font-mono text-[11px]">
                <span class="text-[#94A3B8]">INDICE DE SOUPÇON ALGORITHMIQUE</span>
                <span
                  class="font-bold"
                  [class]="suspicion() >= 65 ? 'text-[#FF2E93]' : suspicion() >= 40 ? 'text-[#F59E0B]' : 'text-[#00F5FF]'">
                  {{ suspicion() }}% — {{ suspicionLabel() }}
                </span>
              </div>
              <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  class="h-full transition-all duration-500"
                  [style.width.%]="suspicion()"
                  [class]="suspicion() >= 65 ? 'bg-[#FF2E93]' : suspicion() >= 40 ? 'bg-[#F59E0B]' : 'bg-[#00F5FF]'">
                </div>
              </div>
            </div>

            <!-- Messages -->
            <div #scrollBox class="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              @for (msg of messages(); track $index) {
                @if (msg.sender === 'visitor') {
                  <div class="flex justify-end">
                    <div class="max-w-[82%] rounded-2xl rounded-br-sm border border-[#00F5FF]/40 bg-[#00F5FF]/15 px-4 py-2.5 text-sm text-[#F1F5F9]">
                      <div class="mb-1 flex items-center justify-end gap-2 font-mono text-[10px] text-[#00F5FF]">
                        <span>SUSPECT #{{ msg.turn }}</span>
                      </div>
                      <p class="whitespace-pre-wrap leading-relaxed">{{ msg.text }}</p>
                    </div>
                  </div>
                } @else {
                  <div class="flex justify-start">
                    <div class="max-w-[88%] rounded-2xl rounded-bl-sm border border-white/10 bg-[#11111B] px-4 py-3 text-sm text-[#E2E8F0]">
                      <div class="mb-1 flex items-center gap-2 font-mono text-[10px] text-[#FF2E93]">
                        <lucide-icon [img]="SparklesIcon" class="h-3 w-3" />
                        <span>{{ msg.tag || 'TURING-09' }}</span>
                      </div>
                      <p class="whitespace-pre-line leading-relaxed">{{ msg.text }}</p>
                    </div>
                  </div>
                }
              }

              @if (loading()) {
                <div class="flex justify-start">
                  <div class="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[#8B5CF6]/40 bg-[#11111B] px-4 py-2.5 font-mono text-xs text-[#94A3B8]">
                    <lucide-icon [img]="LoaderIcon" class="h-3.5 w-3.5 animate-spin text-[#00F5FF]" />
                    <span>Inspecteur Turing-09 ({{ activeModel() }}) analyse ta réponse...</span>
                  </div>
                </div>
              }

              <!-- Final Verdict Card -->
              @if (verdict(); as v) {
                <div
                  class="rounded-2xl border p-5"
                  [class]="v.type === 'AI'
                    ? 'border-[#FF2E93]/60 bg-[#FF2E93]/10'
                    : v.type === 'HUMAN'
                      ? 'border-[#00F5FF]/60 bg-[#00F5FF]/10'
                      : 'border-[#F59E0B]/60 bg-[#F59E0B]/10'">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex h-10 w-10 items-center justify-center rounded-xl border"
                      [class]="v.type === 'AI'
                        ? 'border-[#FF2E93] bg-[#FF2E93]/20 text-[#FF2E93]'
                        : v.type === 'HUMAN'
                          ? 'border-[#00F5FF] bg-[#00F5FF]/20 text-[#00F5FF]'
                          : 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F59E0B]'">
                      @if (v.type === 'AI') {
                        <lucide-icon [img]="CpuIcon" class="h-5 w-5" />
                      } @else if (v.type === 'HUMAN') {
                        <lucide-icon [img]="UserCheckIcon" class="h-5 w-5" />
                      } @else {
                        <lucide-icon [img]="HelpCircleIcon" class="h-5 w-5" />
                      }
                    </div>
                    <div>
                      <p class="font-mono text-[10px] tracking-[0.2em] text-[#94A3B8]">VERDICT FINAL DE L'ENQUÊTE</p>
                      <h3 class="font-display text-lg font-bold text-[#F1F5F9]">{{ v.title }}</h3>
                    </div>
                  </div>

                  <p class="mt-3 text-sm leading-relaxed text-[#E2E8F0]">{{ v.summary }}</p>

                  @if (v.clues.length) {
                    <div class="mt-4 border-t border-white/10 pt-3">
                      <p class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        Pièces à conviction relevées :
                      </p>
                      <ul class="mt-2 space-y-1.5 text-xs text-[#CBD5E1]">
                        @for (clue of v.clues; track clue) {
                          <li class="flex items-start gap-2">
                            <span class="text-[#00F5FF]">›</span>
                            <span>{{ clue }}</span>
                          </li>
                        }
                      </ul>
                    </div>
                  }

                  <div class="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      (click)="restart()"
                      class="inline-flex items-center gap-1.5 rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-4 py-2 font-mono text-xs font-semibold text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                      <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" />
                      Nouvel interrogatoire
                    </button>
                    <button
                      type="button"
                      (click)="quitInterrogation()"
                      class="rounded-xl border border-white/15 bg-[#08080D] px-4 py-2 font-mono text-xs font-semibold text-[#F1F5F9] hover:border-white/30">
                      Quitter
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Input Area -->
            @if (!verdict()) {
              <form (ngSubmit)="submitAnswer()" class="border-t border-white/10 bg-[#0D0E18] p-4">
                <div class="flex items-center gap-2 rounded-xl border border-white/15 bg-[#08080D] px-3.5 py-2 focus-within:border-[#00F5FF]/70">
                  <input
                    type="text"
                    [(ngModel)]="draft"
                    name="detectiveAnswer"
                    (paste)="onPaste()"
                    [disabled]="loading()"
                    placeholder="Réponds à l'inspecteur (ou tente de le piéger avec une IA)..."
                    autocomplete="off"
                    class="w-full bg-transparent text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none disabled:opacity-60" />
                  <button
                    type="submit"
                    [disabled]="loading() || !draft().trim()"
                    aria-label="Envoyer la réponse"
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF2E93] text-[#08080D] transition hover:bg-[#00F5FF] disabled:opacity-40">
                    <lucide-icon [img]="SendIcon" class="h-4 w-4" />
                  </button>
                </div>
                <p class="mt-2 flex items-center justify-between font-mono text-[10px] text-[#64748B]">
                  <span>Réponses restantes : {{ maxTurns - visitorTurns() }}</span>
                  <span>Échap ou « Quitter » pour arrêter à tout moment</span>
                </p>
              </form>
            }
          </section>
        </div>
      }
    </div>
  `
})
export class AiDetectiveChatComponent {
  private readonly http = inject(HttpClient);
  readonly ui = inject(DetectiveUiService);

  @ViewChild('scrollBox') scrollBox?: ElementRef<HTMLDivElement>;

  readonly ShieldAlertIcon = ShieldAlert;
  readonly XIcon = X;
  readonly SendIcon = Send;
  readonly ResetIcon = RotateCcw;
  readonly CpuIcon = Cpu;
  readonly UserCheckIcon = UserCheck;
  readonly HelpCircleIcon = HelpCircle;
  readonly SparklesIcon = Sparkles;
  readonly LoaderIcon = Loader2;

  readonly maxTurns = 6;

  readonly draft = signal('');
  readonly loading = signal(false);
  readonly activeModel = signal('qwen2.5:3b');
  readonly suspicion = signal(52);
  readonly messages = signal<DetectiveMessage[]>([]);
  readonly verdict = signal<{ type: VerdictType; title: string; summary: string; clues: string[] } | null>(null);

  readonly visitorTurns = computed(() => this.messages().filter((m) => m.sender === 'visitor').length);
  readonly suspicionLabel = computed(() => {
    const s = this.suspicion();
    if (s >= 75) return 'TRÈS SUSPECT';
    if (s >= 55) return 'DOUTEUX';
    if (s >= 38) return 'MITIGÉ';
    return 'PLUTÔT HUMAIN';
  });

  private pasteDetectedThisTurn = false;
  private lastPromptAt = Date.now();
  private telemetry: TurnTelemetry[] = [];
  private anchorSnippet = '';
  private claimedCoffee = false;
  private claimedTired = false;

  constructor() {
    effect(() => {
      if (this.ui.open() && this.messages().length === 0) {
        this.restart();
      }
    });
  }

  @HostListener('window:keydown.escape')
  onEsc() {
    if (this.ui.open()) {
      this.quitInterrogation();
    }
  }

  quitInterrogation() {
    this.ui.closeInterrogation();
  }

  onPaste() {
    this.pasteDetectedThisTurn = true;
  }

  restart() {
    this.draft.set('');
    this.loading.set(false);
    this.activeModel.set('qwen2.5:3b');
    this.suspicion.set(52);
    this.verdict.set(null);
    this.telemetry = [];
    this.anchorSnippet = '';
    this.claimedCoffee = false;
    this.claimedTired = false;
    this.pasteDetectedThisTurn = false;
    this.lastPromptAt = Date.now();
    this.messages.set([
      {
        sender: 'detective',
        tag: 'TURING-09 // OUVERTURE',
        text:
          "Halte-là. Avant d'explorer HUMANITY 2046, contrôle d'identité obligatoire.\n" +
          'Mes capteurs détectent une prose… étrangement calibrée chez toi. Tu as 6 réponses pour me prouver que tu es humain — et pas un modèle de langage déguisé.\n\n' +
          "Question 1/6 : Quelle heure est-il dans ta tête là tout de suite, et quel est le dernier truc un peu stupide ou impulsif que tu as fait aujourd'hui ?"
      }
    ]);
    this.scrollToBottom();
  }

  submitAnswer() {
    const raw = this.draft().trim();
    if (!raw || this.verdict() || this.loading()) return;

    const now = Date.now();
    const elapsedMs = Math.max(200, now - this.lastPromptAt);
    const pasted = this.pasteDetectedThisTurn;
    this.pasteDetectedThisTurn = false;
    this.draft.set('');

    const turnNum = this.visitorTurns() + 1;
    this.messages.update((list) => [...list, { sender: 'visitor', text: raw, turn: turnNum }]);

    const analysis = this.analyzeTurn(raw, elapsedMs, pasted, turnNum);
    this.telemetry.push(analysis);
    const heuristicSuspicion = Math.max(5, Math.min(98, this.suspicion() + analysis.delta));

    const telemetryNotes = [
      pasted ? `COPIER-COLLER détecté (${raw.length} car.)` : '',
      `Temps de réponse: ${(elapsedMs / 1000).toFixed(1)}s (${raw.length} car.)`,
      ...analysis.aiSignals.map((s) => `Signal IA: ${s}`),
      ...analysis.humanSignals.map((s) => `Signal humain: ${s}`)
    ]
      .filter(Boolean)
      .join(' | ');

    const history = this.messages().map((m) => ({
      role: m.sender === 'visitor' ? 'user' : 'assistant',
      content: m.text
    }));

    this.loading.set(true);
    this.scrollToBottom();

    this.http
      .post<DetectiveApiResponse>('/api/detective/chat', {
        history,
        turn: turnNum,
        maxTurns: this.maxTurns,
        currentSuspicion: heuristicSuspicion,
        telemetryNotes
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          if (!res || res.fallback || !res.reply) {
            this.handleFallback(raw, analysis, heuristicSuspicion, turnNum);
            return;
          }

          this.activeModel.set(res.model || 'qwen2.5:3b');
          const finalSuspicion = Math.max(5, Math.min(98, res.suspicion));
          this.suspicion.set(finalSuspicion);

          if (turnNum >= this.maxTurns) {
            this.messages.update((list) => [
              ...list,
              { sender: 'detective', tag: 'TURING-09 // CLÔTURE DU DOSSIER', text: res.reply }
            ]);
            const vType: VerdictType =
              res.verdict === 'HUMAN' || res.verdict === 'AI' || res.verdict === 'UNCERTAIN'
                ? res.verdict
                : finalSuspicion >= 65
                  ? 'AI'
                  : finalSuspicion <= 38
                    ? 'HUMAN'
                    : 'UNCERTAIN';
            this.buildVerdictCard(vType, finalSuspicion, res.clues);
          } else {
            this.messages.update((list) => [
              ...list,
              {
                sender: 'detective',
                tag: `TURING-09 // QUESTION ${turnNum + 1}/${this.maxTurns}`,
                text: res.reply
              }
            ]);
            this.lastPromptAt = Date.now();
          }
          this.scrollToBottom();
        },
        error: () => {
          this.loading.set(false);
          this.handleFallback(raw, analysis, heuristicSuspicion, turnNum);
        }
      });
  }

  private handleFallback(raw: string, analysis: TurnTelemetry, heuristicSuspicion: number, turnNum: number) {
    this.activeModel.set('mode local');
    this.suspicion.set(heuristicSuspicion);

    if (turnNum >= this.maxTurns) {
      this.messages.update((list) => [
        ...list,
        {
          sender: 'detective',
          tag: 'TURING-09 // CLÔTURE DU DOSSIER',
          text: 'Interrogatoire terminé. Voici mon rapport final et mes pièces à conviction.'
        }
      ]);
      const vType: VerdictType = heuristicSuspicion >= 65 ? 'AI' : heuristicSuspicion <= 38 ? 'HUMAN' : 'UNCERTAIN';
      this.buildVerdictCard(vType, heuristicSuspicion, []);
    } else {
      const reply = this.buildFallbackFollowUp(raw, analysis, turnNum);
      this.messages.update((list) => [
        ...list,
        { sender: 'detective', tag: `TURING-09 // QUESTION ${turnNum + 1}/${this.maxTurns}`, text: reply }
      ]);
      this.lastPromptAt = Date.now();
    }
    this.scrollToBottom();
  }

  private analyzeTurn(text: string, elapsedMs: number, pasted: boolean, turn: number): TurnTelemetry {
    const lower = text.toLowerCase();
    const aiSignals: string[] = [];
    const humanSignals: string[] = [];
    let delta = 0;

    if (pasted && text.length > 35) {
      delta += 22;
      aiSignals.push(`Copier-coller détecté au tour ${turn} (${text.length} car.)`);
    }
    const charsPerSec = text.length / (elapsedMs / 1000);
    if (text.length > 90 && charsPerSec > 28) {
      delta += 14;
      aiSignals.push(`Débit surhumain au tour ${turn} (${Math.round(charsPerSec)} car/s)`);
    } else if (elapsedMs > 2500 && text.length < 110 && !pasted) {
      delta -= 4;
    }

    const aiPatterns: [RegExp, string][] = [
      [/\b(en tant qu['’](ia|intelligence artificielle|humain|être humain)|as an (ai|human))\b/i, 'Formule typique « En tant que… »'],
      [/\b(bien sûr|absolument|certainement|toutefois|néanmoins|cependant|par ailleurs|en conclusion|en résumé|il est important de noter|n'hésitez pas)\b/i, 'Connecteurs académiques de LLM'],
      [/\b(voici|je suis ravi|fascinant|multidimensionnel|nuancé|furthermore|moreover|in conclusion|delve|tapestry)\b/i, 'Vocabulaire lissé d’assistant virtuel'],
      [/(^|\n)\s*([-*•]|\d+\.)\s+/m, 'Réponse structurée en liste à puces'],
      [/\*\*[^*]+\*\*/, 'Formatage Markdown (**gras**)']
    ];
    for (const [rx, label] of aiPatterns) {
      if (rx.test(text)) {
        delta += 12;
        aiSignals.push(label);
      }
    }

    if (text.length > 180 && /^[A-ZÀÂÉÈÊËÎÏÔÙÛÜÇ]/.test(text) && /[.!?]$/.test(text) && !/[;:!?]{2,}/.test(text)) {
      delta += 8;
      aiSignals.push('Paragraphe trop propre et calibré');
    }

    const humanPatterns: [RegExp, string][] = [
      [/\b(mdr|ptdr|jsp|tkt|bah|ouais|nan|bof|genre|franchement|ouf|wsh|sah|grave|carrément|euh|lol|idk|wtf)\b/i, 'Tics de langage humains spontanés'],
      [/\b(flemme|fatigué|fatigue|dodo|dormir|café|pizza|dos|faim|nuit|matin|galère|bug)\b/i, 'Ancrage physique / fatigue réelle'],
      [/(\.\.\.|!!+|\?\?+)/, 'Ponctuation impulsive'],
      [/[\u{1F300}-\u{1FAFF}]/u, 'Usage spontané d’émojis']
    ];
    for (const [rx, label] of humanPatterns) {
      if (rx.test(text)) {
        delta -= 9;
        humanSignals.push(label);
      }
    }

    if (text.length >= 6 && text.length <= 90 && /^[a-zà-ÿ]/.test(text) && !pasted) {
      delta -= 6;
      humanSignals.push('Frappe directe sans majuscule ni chichi');
    }

    if (/\b(café|espresso|cappuccino)\b/i.test(lower) && !/\b(pas|jamais|déteste|sans)\b/i.test(lower)) {
      this.claimedCoffee = true;
    }
    if (/\b(jamais de café|pas de café|déteste le café)\b/i.test(lower) && this.claimedCoffee) {
      delta += 14;
      aiSignals.push('Contradiction sur ta consommation de café');
    }
    if (/\b(fatigué|crevé|sommeil)\b/i.test(lower)) {
      this.claimedTired = true;
    }
    if (this.claimedTired && text.length > 210) {
      delta += 10;
      aiSignals.push('Prétend être épuisé mais rédige un roman');
    }
    if (text.length < 4) {
      delta += 6;
      aiSignals.push('Réponse laconique suspecte');
    }
    if (turn === 1) {
      this.anchorSnippet = text.replace(/\s+/g, ' ').slice(0, 48);
    }

    return { text, charCount: text.length, elapsedMs, pasted, aiSignals, humanSignals, delta };
  }

  private buildFallbackFollowUp(raw: string, a: TurnTelemetry, turn: number): string {
    const quip = a.pasted
      ? 'Tiens donc… un joli Ctrl+V tout chaud. Tu demandes de l’aide à un collègue en silicium ?'
      : a.aiSignals.length > 0
        ? 'Ton style sent le GPU tiède à plein nez…'
        : a.humanSignals.length > 0
          ? 'Hmm. C’est suffisamment chaotique pour me faire douter… mais je ne lâche rien.'
          : raw.length < 8
            ? 'Réponse ultra-courte pour ne pas te trahir ? Malin.'
            : 'Noté dans le dossier.';

    if (turn === 1) {
      return `${quip}\n\nQuestion 2/6 : Décris-moi une odeur que tu détestes vraiment, ou le bruit le plus agaçant autour de toi — sans me faire une dissertation.`;
    }
    if (turn === 2) {
      return `${quip}\n\nQuestion 3/6 : Écris-moi une phrase volontairement absurde ou avec une faute naturelle, pour voir si ton filtre de politesse t’en empêche.`;
    }
    if (turn === 3) {
      const ref = this.anchorSnippet ? `« ${this.anchorSnippet}… »` : 'ta première réponse';
      return `${quip}\n\nQuestion 4/6 : Je garde un œil sur ${ref}. Comment expliquerais-tu à un robot ce que ça fait d'avoir la flemme un dimanche soir ?`;
    }
    if (turn === 4) {
      return `${quip}\n\nQuestion 5/6 : Si tu ÉTAIS une IA qui essaie d'imiter un humain fatigué, quelle serait sa pire erreur ici ?`;
    }
    return `${quip}\n\nQuestion 6/6 : Dernière chance — balance un aveu qu’aucun LLM bien élevé n’oserait générer.`;
  }

  private buildVerdictCard(type: VerdictType, score: number, modelClues: string[]) {
    const allAi = [...new Set(this.telemetry.flatMap((t) => t.aiSignals))];
    const allHuman = [...new Set(this.telemetry.flatMap((t) => t.humanSignals))];
    const pasteCount = this.telemetry.filter((t) => t.pasted).length;

    let title = 'VERDICT : DOUTE RAISONNABLE (INDÉTERMINÉ)';
    let summary =
      `Indice de soupçon final : ${score}%. Honnêtement, tu m'as fait douter jusqu'au bout. ` +
      "Tu mélanges des réflexes humains avec des tournures ou un rythme qui rappellent une machine.";

    if (type === 'AI') {
      title = 'VERDICT : IA DÉMASQUÉE !';
      summary =
        `Indice de soupçon final : ${score}%. Alerte rouge dans les archives de 2046 ! ` +
        'Tes réponses trahissent une patte algorithmique trop lisse ou assistée.';
    } else if (type === 'HUMAN') {
      title = 'VERDICT : HUMAIN CONFIRMÉ';
      summary =
        `Indice de soupçon final : ${score}%. C'est bon, tu m'as convaincu : aucun algorithme n'improviserait avec autant d'imperfections naturelles. Accès accordé !`;
    }

    const clues = [...modelClues];
    if (pasteCount > 0 && !clues.some((c) => c.toLowerCase().includes('copier'))) {
      clues.unshift(`${pasteCount} copier-coller détecté(s) pendant l'interrogatoire.`);
    }
    if (clues.length === 0) {
      allAi.slice(0, 2).forEach((c) => clues.push(`Signal IA : ${c}.`));
      allHuman.slice(0, 2).forEach((c) => clues.push(`Signal humain : ${c}.`));
    }
    if (clues.length === 0) {
      clues.push('Rythme de frappe et style dans la zone grise statistique.');
    }

    this.verdict.set({ type, title, summary, clues });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.scrollBox?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 30);
  }
}
