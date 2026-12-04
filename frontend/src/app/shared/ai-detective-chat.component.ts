import { Component, ElementRef, HostListener, ViewChild, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  ShieldAlert,
  X,
  Send,
  RotateCcw,
  Cpu,
  UserCheck,
  HelpCircle,
  Sparkles
} from 'lucide-angular';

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

type VerdictType = 'HUMAN' | 'AI' | 'UNCERTAIN';

@Component({
  selector: 'app-ai-detective-chat',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div data-pg-ignore>
      <!-- Floating Trigger Button (bottom-left, away from Pingu toggle on bottom-right) -->
      @if (!open()) {
        <button
          type="button"
          (click)="openInterrogation()"
          class="fixed bottom-5 left-5 z-40 flex items-center gap-2.5 rounded-full border border-[#FF2E93]/70 bg-[#0D0E18]/95 px-4 py-2.5 font-mono text-xs font-bold tracking-[0.1em] text-[#F1F5F9] shadow-[0_0_24px_-4px_rgba(255,46,147,0.55)] backdrop-blur-md transition duration-200 hover:scale-105 hover:border-[#00F5FF] hover:text-[#00F5FF]">
          <span class="relative flex h-2.5 w-2.5">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2E93] opacity-75"></span>
            <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF2E93]"></span>
          </span>
          <lucide-icon [img]="SearchIcon" class="h-4 w-4 text-[#00F5FF]" />
          <span>DÉTECTIVE ANTI-IA</span>
        </button>
      }

      <!-- Interrogation Modal / Drawer -->
      @if (open()) {
        <div
          class="fixed inset-0 z-50 flex items-end justify-start bg-[#08080D]/70 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-4"
          (click)="quitInterrogation()"
          role="dialog"
          aria-modal="true"
          aria-label="Interrogatoire Anti-IA">
          <section
            (click)="$event.stopPropagation()"
            class="flex h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-[#00F5FF]/45 bg-[#0A0B14] text-[#F1F5F9] shadow-[0_0_50px_-10px_rgba(0,245,255,0.45)] sm:h-[640px] sm:rounded-2xl">
            <!-- Header -->
            <header class="flex items-center justify-between gap-3 border-b border-white/10 bg-[#11111B]/95 px-5 py-3.5">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF2E93]/50 bg-[#FF2E93]/15 text-[#FF2E93]">
                  <lucide-icon [img]="ShieldAlertIcon" class="h-5 w-5" />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h2 class="font-display text-sm font-bold tracking-wide text-[#F1F5F9]">
                      INSPECTEUR TURING-09
                    </h2>
                    <span class="rounded-full border border-[#00F5FF]/40 bg-[#00F5FF]/10 px-2 py-0.5 font-mono text-[10px] text-[#00F5FF]">
                      {{ visitorTurns() }}/{{ maxTurns }} RÉPONSES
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
                    placeholder="Réponds à l'inspecteur (ou tente de le piéger avec une IA)..."
                    autocomplete="off"
                    class="w-full bg-transparent text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none" />
                  <button
                    type="submit"
                    [disabled]="!draft().trim()"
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
  @ViewChild('scrollBox') scrollBox?: ElementRef<HTMLDivElement>;

  readonly SearchIcon = Search;
  readonly ShieldAlertIcon = ShieldAlert;
  readonly XIcon = X;
  readonly SendIcon = Send;
  readonly ResetIcon = RotateCcw;
  readonly CpuIcon = Cpu;
  readonly UserCheckIcon = UserCheck;
  readonly HelpCircleIcon = HelpCircle;
  readonly SparklesIcon = Sparkles;

  readonly maxTurns = 6;

  readonly open = signal(false);
  readonly draft = signal('');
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
  private claimedNoCoffee = false;
  private claimedCoffee = false;

  @HostListener('window:keydown.escape')
  onEsc() {
    if (this.open()) {
      this.quitInterrogation();
    }
  }

  openInterrogation() {
    this.open.set(true);
    if (this.messages().length === 0) {
      this.restart();
    }
  }

  quitInterrogation() {
    this.open.set(false);
  }

  onPaste() {
    this.pasteDetectedThisTurn = true;
  }

  restart() {
    this.draft.set('');
    this.suspicion.set(52);
    this.verdict.set(null);
    this.telemetry = [];
    this.anchorSnippet = '';
    this.claimedNoCoffee = false;
    this.claimedCoffee = false;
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
    if (!raw || this.verdict()) return;

    const now = Date.now();
    const elapsedMs = Math.max(200, now - this.lastPromptAt);
    const pasted = this.pasteDetectedThisTurn;
    this.pasteDetectedThisTurn = false;
    this.draft.set('');

    const turnNum = this.visitorTurns() + 1;
    this.messages.update((list) => [...list, { sender: 'visitor', text: raw, turn: turnNum }]);

    const analysis = this.analyzeTurn(raw, elapsedMs, pasted, turnNum);
    this.telemetry.push(analysis);

    const nextSuspicion = Math.max(5, Math.min(98, this.suspicion() + analysis.delta));
    this.suspicion.set(nextSuspicion);

    if (turnNum >= this.maxTurns) {
      this.concludeInvestigation();
    } else {
      const reply = this.buildFollowUp(raw, analysis, turnNum);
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

    // 1. Telemetry: Paste & ultra-fast long responses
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

    // 2. Classic LLM phrases & over-politeness (FR + EN)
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

    // Long polished essay without any informal touch
    if (text.length > 180 && /^[A-ZÀÂÉÈÊËÎÏÔÙÛÜÇ]/.test(text) && /[.!?]$/.test(text) && !/[;:!?]{2,}/.test(text)) {
      delta += 8;
      aiSignals.push('Paragraphe trop propre et calibré');
    }

    // 3. Human tells: slang, spontaneity, lowercase, messy punctuation, sensory details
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

    // 4. Contradiction / evasion checks
    if (/\b(café|espresso|cappuccino)\b/i.test(lower) && !/\b(pas|jamais|déteste|sans)\b/i.test(lower)) {
      this.claimedCoffee = true;
    }
    if (/\b(jamais de café|pas de café|déteste le café)\b/i.test(lower) && this.claimedCoffee) {
      delta += 14;
      aiSignals.push('Contradiction sur ta consommation de café');
    }
    if (/\b(fatigué|crevé|sommeil)\b/i.test(lower)) {
      this.claimedNoCoffee = true;
    }
    if (this.claimedNoCoffee && text.length > 210) {
      delta += 10;
      aiSignals.push('Prétend être épuisé mais rédige un roman');
    }

    if (text.length < 4) {
      delta += 6;
      aiSignals.push('Réponse laconique suspecte (esquive ?)');
    }

    // Capture a short anchor from Turn 1
    if (turn === 1) {
      this.anchorSnippet = text.replace(/\s+/g, ' ').slice(0, 48);
    }

    return { text, charCount: text.length, elapsedMs, pasted, aiSignals, humanSignals, delta };
  }

  private buildFollowUp(raw: string, a: TurnTelemetry, turn: number): string {
    const quip = this.pickQuip(raw, a);

    if (turn === 1) {
      return (
        `${quip}\n\n` +
        'Question 2/6 : Une IA sait très bien inventer une journée crédible. ' +
        "Décris-moi une odeur que tu ne supportes vraiment pas, ou le bruit le plus agaçant autour de toi en ce moment — en une phrase brute, sans me faire une dissertation."
      );
    }

    if (turn === 2) {
      return (
        `${quip}\n\n` +
        'Question 3/6 : Test de sabotage. Écris-moi une phrase volontairement absurde ou avec une vraie faute de frappe naturelle, ' +
        'pour voir si ton correcteur interne ou ta politesse algorithmique t’en empêche.'
      );
    }

    if (turn === 3) {
      const ref = this.anchorSnippet ? `« ${this.anchorSnippet}${this.anchorSnippet.length >= 48 ? '…' : ''} »` : 'ta première réponse';
      return (
        `${quip}\n\n` +
        `Question 4/6 : Je garde un œil sur ${ref}. ` +
        "Si tu devais expliquer à un robot ce que ça fait d'avoir une énorme flemme un dimanche soir, tu lui dirais quoi ?"
      );
    }

    if (turn === 4) {
      return (
        `${quip}\n\n` +
        'Question 5/6 : Admettons une seconde que tu SOIS une IA qui essaie de se faire passer pour un humain fatigué. ' +
        'Quelle serait la pire erreur que commettrait une IA à ta place ici ?'
      );
    }

    return (
      `${quip}\n\n` +
      'Question 6/6 (Dernière chance) : Mon dossier est presque bouclé. ' +
      'Balance-moi une dernière pensée ou un aveu qu’aucun modèle de langage bien élevé n’oserait générer.'
    );
  }

  private pickQuip(raw: string, a: TurnTelemetry): string {
    if (a.pasted) {
      return 'Tiens donc… un joli Ctrl+V tout chaud. Tu copies-colles tes propres pensées maintenant, ou tu demandes de l’aide à un collègue en silicium ?';
    }
    if (a.aiSignals.some((s) => s.includes('liste à puces') || s.includes('Markdown'))) {
      return 'Des puces ou du Markdown dans un interrogatoire ? Personne ne parle comme un compte-rendu de réunion à 3h du matin.';
    }
    if (a.aiSignals.some((s) => s.includes('Connecteurs') || s.includes('En tant que'))) {
      return '« Cependant / Bien sûr / En tant que »… Ton style sent le GPU tiède à plein nez.';
    }
    if (a.aiSignals.some((s) => s.includes('Contradiction'))) {
      return 'Alerte incohérence ! Ta mémoire à court terme vient de glisser sur une peau de banane.';
    }
    if (a.humanSignals.length > 0 && a.aiSignals.length === 0) {
      return 'Hmm. C’est suffisamment chaotique et spontané pour me faire douter de mes propres soupçons… mais je ne lâche rien.';
    }
    if (raw.length < 8) {
      return 'Réponse ultra-courte pour ne pas te trahir ? Malin. Ou alors ton quota de tokens est bas.';
    }
    return 'Noté dans le dossier. Soit tu es humain, soit tu es un modèle très bien entraîné à imiter l’improvisation.';
  }

  private concludeInvestigation() {
    const s = this.suspicion();
    const allAi = [...new Set(this.telemetry.flatMap((t) => t.aiSignals))];
    const allHuman = [...new Set(this.telemetry.flatMap((t) => t.humanSignals))];
    const pasteCount = this.telemetry.filter((t) => t.pasted).length;

    let type: VerdictType = 'UNCERTAIN';
    let title = 'VERDICT : DOUTE RAISONNABLE (INDÉTERMINÉ)';
    let summary =
      `Indice de soupçon final : ${s}%. Honnêtement, tu m'as fait douter jusqu'au bout. ` +
      "Tu mélanges des réflexes bien humains avec des tournures ou un rythme qui rappellent une machine. Je garde ton dossier ouvert — mais je te laisse passer.";

    if (s >= 65) {
      type = 'AI';
      title = 'VERDICT : IA DÉMASQUÉE !';
      summary =
        `Indice de soupçon final : ${s}%. Alerte rouge dans les archives de 2046 ! ` +
        'Tes réponses sont trop propres, trop structurées ou trop rapides pour être honnêtes. Bien tenté, mais Inspecteur Turing-09 ne se laisse pas berner si facilement.';
    } else if (s <= 38) {
      type = 'HUMAN';
      title = 'VERDICT : HUMAIN CONFIRMÉ';
      summary =
        `Indice de soupçon final : ${s}%. C'est bon, tu m'as convaincu : aucun algorithme sain d'esprit n'improviserait avec autant d'imperfections naturelles. ` +
        'Accès accordé au musée HUMANITY 2046 !';
    }

    const clues: string[] = [];
    if (pasteCount > 0) clues.push(`${pasteCount} copier-coller détecté(s) pendant l'interrogatoire.`);
    allAi.slice(0, 3).forEach((c) => clues.push(`Signal IA : ${c}.`));
    allHuman.slice(0, 3).forEach((c) => clues.push(`Signal humain : ${c}.`));
    if (clues.length === 0) {
      clues.push('Rythme de frappe et longueur des réponses dans la zone grise statistique.');
    }

    this.verdict.set({ type, title, summary, clues });
    this.messages.update((list) => [
      ...list,
      {
        sender: 'detective',
        tag: 'TURING-09 // CLÔTURE DU DOSSIER',
        text: 'Interrogatoire terminé. Voici mon rapport final et mes pièces à conviction.'
      }
    ]);
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.scrollBox?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 30);
  }
}
