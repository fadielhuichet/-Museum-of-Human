import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, ShieldCheck, Plus, Pencil, Trash2, Star, Users, Search, X, HelpCircle } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import {
  AdminStats,
  Category,
  EraType,
  Exhibition,
  Invention,
  Quiz,
  TimeCapsuleMessage,
  UserSummary
} from '../models/museum.models';
import { EraBadgeComponent } from '../shared/era-badge.component';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, EraBadgeComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <div class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#FF2E93]">
          <lucide-icon [img]="ShieldIcon" class="h-4 w-4" />
          ADMINISTRATION // COLLECTION MANAGEMENT
        </div>
        <h1 class="mt-3 font-display text-3xl font-bold tracking-wide text-[#F1F5F9]">
          MUSEUM CONSOLE
        </h1>
      </div>

      <!-- KPI Overview -->
      @if (stats(); as st) {
        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="cyber-glass rounded-2xl border border-white/10 p-4">
            <div class="font-mono text-xs text-[#94A3B8]">EXHIBITION ROOMS</div>
            <div class="mt-1 font-display text-2xl font-bold text-[#F1F5F9]">{{ st.totalExhibitions }}</div>
          </div>
          <div class="cyber-glass rounded-2xl border border-white/10 p-4">
            <div class="font-mono text-xs text-[#94A3B8]">INVENTIONS (REAL / 2046)</div>
            <div class="mt-1 font-display text-2xl font-bold text-[#00F5FF]">
              {{ st.totalInventions }}
              <span class="font-mono text-xs font-normal text-[#94A3B8]">({{ st.historicalInventions }} / {{ st.fictionalInventions }})</span>
            </div>
          </div>
          <div class="cyber-glass rounded-2xl border border-white/10 p-4">
            <div class="font-mono text-xs text-[#94A3B8]">VISITOR ACCOUNTS</div>
            <div class="mt-1 font-display text-2xl font-bold text-[#8B5CF6]">{{ st.totalUsers }}</div>
          </div>
          <div class="cyber-glass rounded-2xl border border-white/10 p-4">
            <div class="font-mono text-xs text-[#94A3B8]">FAVORITES / CAPSULE</div>
            <div class="mt-1 font-display text-2xl font-bold text-[#FF2E93]">
              {{ st.totalFavorites }} / {{ st.totalTimeCapsuleMessages }}
            </div>
          </div>
        </div>
      }

      <!-- Tabs -->
      <div class="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        @for (tab of tabs; track tab.id) {
          <button
            type="button"
            (click)="activeTab.set(tab.id)"
            class="rounded-xl border px-4 py-2 font-mono text-xs font-semibold transition"
            [class]="activeTab() === tab.id
              ? 'border-[#00F5FF]/60 bg-[#00F5FF]/15 text-[#00F5FF]'
              : 'border-white/10 bg-[#11111B] text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]'">
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- TAB: Inventions CRUD + Search/Filter -->
      @if (activeTab() === 'inventions') {
        <div class="mt-8 grid gap-8 lg:grid-cols-12">
          <!-- Add / Edit Form -->
          <form
            (ngSubmit)="saveInvention()"
            class="cyber-glass h-fit rounded-2xl border p-6 lg:col-span-5"
            [class]="editingId() !== null ? 'border-[#FF2E93]/50' : 'border-white/10'">
            <div class="flex items-center justify-between">
              <h2 class="flex items-center gap-2 font-display text-base font-bold text-[#F1F5F9]">
                <lucide-icon [img]="editingId() !== null ? EditIcon : PlusIcon" class="h-4 w-4 text-[#00F5FF]" />
                {{ editingId() !== null ? 'EDIT INVENTION' : 'ADD INVENTION' }}
              </h2>
              @if (editingId() !== null) {
                <button
                  type="button"
                  (click)="cancelEdit()"
                  class="inline-flex items-center gap-1 font-mono text-xs text-[#FF2E93] hover:underline">
                  <lucide-icon [img]="XIcon" class="h-3.5 w-3.5" /> CANCEL
                </button>
              }
            </div>

            <div class="mt-4 space-y-3 text-xs">
              <input
                [(ngModel)]="formInv.title"
                name="title"
                required
                placeholder="Invention Title"
                class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />

              <div class="grid grid-cols-2 gap-2">
                <input
                  [(ngModel)]="formInv.slug"
                  name="slug"
                  required
                  placeholder="url-slug"
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
                <input
                  type="number"
                  [(ngModel)]="formInv.discoveryYear"
                  name="discoveryYear"
                  min="2006"
                  max="2046"
                  required
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 font-mono text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none" />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <select
                  [(ngModel)]="formInv.eraType"
                  name="eraType"
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
                  <option value="HISTORICAL_FACT">HISTORICAL_FACT (2006–2025)</option>
                  <option value="FICTIONAL_FUTURE">FICTIONAL_FUTURE (2026–2046)</option>
                </select>

                <select
                  [(ngModel)]="formInv.exhibitionId"
                  name="exhibitionId"
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
                  @for (ex of exhibitions(); track ex.id) {
                    <option [ngValue]="ex.id">{{ ex.title }}</option>
                  }
                </select>
              </div>

              <select
                [(ngModel)]="formInv.categoryId"
                name="categoryId"
                class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
                @for (cat of categories(); track cat.id) {
                  <option [ngValue]="cat.id">{{ cat.name }}</option>
                }
              </select>

              <!-- Image URL & Preset -->
              <div class="space-y-2 rounded-xl border border-white/10 bg-[#08080D]/60 p-3">
                <label class="block font-mono text-[10px] uppercase tracking-wider text-[#00F5FF]">Invention Image URL</label>
                <input
                  [(ngModel)]="formInv.imageUrl"
                  name="imageUrl"
                  required
                  placeholder="/assets/images/room-ai-robotics.jpg"
                  class="w-full rounded-lg border border-white/15 bg-[#11111B] px-3 py-2 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none" />
                @if (formInv.imageUrl) {
                  <img [src]="formInv.imageUrl" alt="Preview" class="h-24 w-full rounded-lg object-cover opacity-85" />
                }
              </div>

              <textarea [(ngModel)]="formInv.summary" name="summary" rows="2" required placeholder="Short description"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>
              <textarea [(ngModel)]="formInv.problemSolved" name="problemSolved" rows="2" required placeholder="Problem solved"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>
              <textarea [(ngModel)]="formInv.howItWorks" name="howItWorks" rows="2" required placeholder="How it works"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>
              <textarea [(ngModel)]="formInv.humanImpact" name="humanImpact" rows="2" required placeholder="Impact on humanity"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>
              <textarea [(ngModel)]="formInv.ethicsChallenges" name="ethicsChallenges" rows="2" required placeholder="Ethics & challenges"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>
              <textarea [(ngModel)]="formInv.story2046" name="story2046" rows="2" required placeholder="2046 perspective"
                        class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>

              @if (feedbackMsg()) {
                <div class="rounded-lg border border-[#00F5FF]/35 bg-[#00F5FF]/10 px-3 py-2 text-xs text-[#00F5FF]">
                  {{ feedbackMsg() }}
                </div>
              }

              <button
                type="submit"
                class="w-full rounded-xl border border-[#00F5FF]/60 bg-[#00F5FF]/15 px-4 py-3 font-mono text-xs font-semibold tracking-wider text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                {{ editingId() !== null ? 'UPDATE INVENTION' : 'PUBLISH INVENTION' }}
              </button>
            </div>
          </form>

          <!-- Searchable / Filterable Inventions List -->
          <div class="space-y-4 lg:col-span-7">
            <div class="cyber-glass grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-12">
              <div class="relative sm:col-span-6">
                <lucide-icon [img]="SearchIcon" class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#00F5FF]" />
                <input
                  type="text"
                  [ngModel]="searchText()"
                  (ngModelChange)="searchText.set($event)"
                  placeholder="Search inventions..."
                  class="w-full rounded-lg border border-white/15 bg-[#08080D]/80 py-2 pr-3 pl-9 text-xs text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none" />
              </div>
              <select
                [ngModel]="filterCategory()"
                (ngModelChange)="filterCategory.set($event)"
                class="rounded-lg border border-white/15 bg-[#08080D]/80 px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none sm:col-span-4">
                <option value="">All Categories</option>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.slug">{{ cat.name }}</option>
                }
              </select>
              <input
                type="number"
                [ngModel]="filterYear()"
                (ngModelChange)="filterYear.set($event)"
                placeholder="Year"
                min="2006"
                max="2046"
                class="rounded-lg border border-white/15 bg-[#08080D]/80 px-3 py-2 font-mono text-xs text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none sm:col-span-2" />
            </div>

            <div class="space-y-3">
              @for (inv of filteredInventions(); track inv.id) {
                <div class="cyber-glass flex items-center justify-between gap-4 rounded-2xl border border-white/10 p-4">
                  <div class="flex min-w-0 items-center gap-3.5">
                    <img [src]="inv.imageUrl" [alt]="inv.title" class="h-12 w-16 shrink-0 rounded-lg object-cover opacity-85" />
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-xs font-bold text-[#00F5FF]">{{ inv.discoveryYear }}</span>
                        <app-era-badge [era]="inv.eraType" />
                        <span class="font-mono text-[10px] text-[#94A3B8]">{{ inv.category.name }}</span>
                      </div>
                      <div class="mt-1 truncate font-display text-sm font-semibold text-[#F1F5F9]">{{ inv.title }}</div>
                    </div>
                  </div>

                  <div class="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      (click)="startEdit(inv)"
                      aria-label="Edit invention"
                      class="rounded-lg border border-[#00F5FF]/35 bg-[#00F5FF]/10 p-2 text-[#00F5FF] transition hover:bg-[#00F5FF] hover:text-[#08080D]">
                      <lucide-icon [img]="EditIcon" class="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      (click)="deleteInvention(inv.id)"
                      aria-label="Delete invention"
                      class="rounded-lg border border-[#FF2E93]/35 bg-[#FF2E93]/10 p-2 text-[#FF2E93] transition hover:bg-[#FF2E93] hover:text-[#08080D]">
                      <lucide-icon [img]="TrashIcon" class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- TAB: Exhibitions -->
      @if (activeTab() === 'exhibitions') {
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          @for (ex of exhibitions(); track ex.id) {
            <div class="cyber-glass rounded-2xl border border-white/10 p-5">
              <div class="flex items-center justify-between">
                <span class="font-mono text-xs font-medium text-[#00F5FF]">ROOM 0{{ ex.displayOrder }}</span>
                <span class="font-mono text-xs text-[#94A3B8]">{{ ex.category.name }}</span>
              </div>
              <h3 class="mt-2 font-display text-lg font-bold text-[#F1F5F9]">{{ ex.title }}</h3>
              <p class="mt-1 text-xs text-[#94A3B8]">{{ ex.subtitle }}</p>
            </div>
          }
        </div>
      }

      <!-- TAB: Users -->
      @if (activeTab() === 'users') {
        <div class="mt-8 space-y-3">
          @for (u of users(); track u.id) {
            <div class="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 p-4">
              <div class="flex items-center gap-3">
                <lucide-icon [img]="UsersIcon" class="h-5 w-5 text-[#00F5FF]" />
                <div>
                  <div class="font-display text-sm font-semibold text-[#F1F5F9]">{{ u.displayName }}</div>
                  <div class="font-mono text-xs text-[#94A3B8]">{{ u.email }}</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="rounded-full border px-3 py-1 font-mono text-xs"
                      [class]="u.role === 'ADMIN' ? 'border-[#FF2E93]/50 text-[#FF2E93]' : 'border-white/15 text-[#94A3B8]'">
                  {{ u.role }}
                </span>
              </div>
            </div>
          }
        </div>
      }

      <!-- TAB: Add Test / Quizzes -->
      @if (activeTab() === 'quizzes') {
        <div class="mt-8 grid gap-8 lg:grid-cols-12">
          <form (ngSubmit)="createQuiz()" class="cyber-glass h-fit rounded-2xl border border-white/10 p-6 lg:col-span-5">
            <h2 class="flex items-center gap-2 font-display text-base font-bold text-[#F1F5F9]">
              <lucide-icon [img]="QuizIcon" class="h-4 w-4 text-[#8B5CF6]" />
              ADD TEST / QUIZ
            </h2>

            <div class="mt-4 space-y-3 text-xs">
              <input
                [(ngModel)]="newQuiz.title"
                name="quizTitle"
                required
                placeholder="Test Title"
                class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
              <input
                [(ngModel)]="newQuiz.slug"
                name="quizSlug"
                required
                placeholder="test-url-slug"
                class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none" />
              <div class="grid grid-cols-2 gap-2">
                <select
                  [(ngModel)]="newQuiz.difficulty"
                  name="quizDifficulty"
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
                  <option value="Explorer">Explorer</option>
                  <option value="Curator">Curator</option>
                  <option value="2046 Pioneer">2046 Pioneer</option>
                </select>
                <select
                  [(ngModel)]="newQuiz.exhibitionId"
                  name="quizExhibitionId"
                  class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2.5 text-[#F1F5F9] focus:border-[#00F5FF] focus:outline-none">
                  @for (ex of exhibitions(); track ex.id) {
                    <option [ngValue]="ex.id">{{ ex.title }}</option>
                  }
                </select>
              </div>
              <textarea
                [(ngModel)]="newQuiz.description"
                name="quizDescription"
                rows="3"
                required
                placeholder="Short test description..."
                class="w-full rounded-xl border border-white/15 bg-[#08080D]/80 px-3 py-2 text-[#F1F5F9] placeholder-[#94A3B8]/50 focus:border-[#00F5FF] focus:outline-none"></textarea>

              @if (quizFeedback()) {
                <div class="rounded-lg border border-[#00F5FF]/35 bg-[#00F5FF]/10 px-3 py-2 text-xs text-[#00F5FF]">
                  {{ quizFeedback() }}
                </div>
              }

              <button
                type="submit"
                class="w-full rounded-xl border border-[#8B5CF6]/60 bg-[#8B5CF6]/20 px-4 py-3 font-mono text-xs font-semibold tracking-wider text-[#F1F5F9] transition hover:bg-[#8B5CF6] hover:text-[#08080D]">
                CREATE TEST
              </button>
            </div>
          </form>

          <div class="space-y-3 lg:col-span-7">
            @for (qz of quizzes(); track qz.id) {
              <div class="cyber-glass rounded-2xl border border-white/10 p-4">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-xs font-semibold text-[#8B5CF6]">{{ qz.difficulty }}</span>
                  <span class="font-mono text-[11px] text-[#94A3B8]">{{ qz.questions.length }} questions</span>
                </div>
                <div class="mt-1 font-display text-sm font-bold text-[#F1F5F9]">{{ qz.title }}</div>
                <p class="mt-1 text-xs text-[#94A3B8]">{{ qz.description }}</p>
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB: Time Capsule -->
      @if (activeTab() === 'capsule') {
        <div class="mt-8 space-y-3">
          @for (m of capsule(); track m.id) {
            <div class="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 p-4">
              <div class="max-w-2xl">
                <div class="font-mono text-xs font-semibold text-[#F1F5F9]">
                  {{ m.authorAlias }} · <span class="text-[#00F5FF]">{{ m.focusTheme }}</span>
                </div>
                <p class="mt-1 text-xs text-[#94A3B8]">“{{ m.message }}”</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="toggleFeatured(m.id)"
                  class="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-mono text-xs"
                  [class]="m.featured ? 'border-[#00F5FF]/50 bg-[#00F5FF]/15 text-[#00F5FF]' : 'border-white/15 text-[#94A3B8]'">
                  <lucide-icon [img]="StarIcon" class="h-3.5 w-3.5" />
                  {{ m.featured ? 'FEATURED' : 'FEATURE' }}
                </button>
                <button
                  type="button"
                  (click)="deleteCapsule(m.id)"
                  class="rounded-lg border border-[#FF2E93]/35 bg-[#FF2E93]/10 p-2 text-[#FF2E93] hover:bg-[#FF2E93] hover:text-[#08080D]">
                  <lucide-icon [img]="TrashIcon" class="h-4 w-4" />
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class AdminDashboardPageComponent implements OnInit {
  private readonly api = inject(MuseumApiService);

  readonly ShieldIcon = ShieldCheck;
  readonly PlusIcon = Plus;
  readonly EditIcon = Pencil;
  readonly TrashIcon = Trash2;
  readonly StarIcon = Star;
  readonly UsersIcon = Users;
  readonly SearchIcon = Search;
  readonly XIcon = X;
  readonly QuizIcon = HelpCircle;

  readonly tabs = [
    { id: 'inventions', label: 'INVENTIONS' },
    { id: 'exhibitions', label: 'EXHIBITION ROOMS' },
    { id: 'quizzes', label: 'ADD TEST' },
    { id: 'users', label: 'USERS' },
    { id: 'capsule', label: 'TIME CAPSULE' }
  ] as const;

  readonly activeTab = signal<'inventions' | 'exhibitions' | 'quizzes' | 'users' | 'capsule'>('inventions');
  readonly stats = signal<AdminStats | null>(null);
  readonly inventions = signal<Invention[]>([]);
  readonly exhibitions = signal<Exhibition[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly quizzes = signal<Quiz[]>([]);
  readonly users = signal<UserSummary[]>([]);
  readonly capsule = signal<TimeCapsuleMessage[]>([]);
  readonly feedbackMsg = signal<string | null>(null);
  readonly quizFeedback = signal<string | null>(null);

  newQuiz = {
    title: '',
    slug: '',
    description: '',
    difficulty: 'Explorer',
    exhibitionId: null as number | null
  };

  readonly editingId = signal<number | null>(null);
  readonly searchText = signal('');
  readonly filterCategory = signal('');
  readonly filterYear = signal<number | null>(null);

  readonly filteredInventions = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const cat = this.filterCategory();
    const yr = this.filterYear();
    return this.inventions().filter((inv) => {
      if (cat && inv.category.slug !== cat) return false;
      if (yr && inv.discoveryYear !== Number(yr)) return false;
      if (q && !`${inv.title} ${inv.summary} ${inv.discoveryYear}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  formInv = this.emptyForm();

  ngOnInit() {
    this.loadAll();
  }

  emptyForm() {
    return {
      title: '',
      slug: '',
      discoveryYear: 2042,
      eraType: 'FICTIONAL_FUTURE' as EraType,
      exhibitionId: this.exhibitions()[0]?.id ?? 1,
      categoryId: this.categories()[0]?.id ?? 1,
      summary: '',
      problemSolved: '',
      howItWorks: '',
      humanImpact: '',
      ethicsChallenges: '',
      story2046: '',
      imageUrl: '/assets/images/room-ai-robotics.jpg',
      featured: true
    };
  }

  loadAll() {
    this.api.getAdminStats().subscribe({ next: (s) => this.stats.set(s) });
    this.api.getInventions().subscribe({ next: (l) => this.inventions.set(l) });
    this.api.getExhibitions().subscribe({
      next: (l) => {
        this.exhibitions.set(l);
        if (l.length && this.editingId() === null) this.formInv.exhibitionId = l[0].id;
        if (l.length && this.newQuiz.exhibitionId === null) this.newQuiz.exhibitionId = l[0].id;
      }
    });
    this.api.getCategories().subscribe({
      next: (l) => {
        this.categories.set(l);
        if (l.length && this.editingId() === null) this.formInv.categoryId = l[0].id;
      }
    });
    this.api.getQuizzes().subscribe({ next: (l) => this.quizzes.set(l) });
    this.api.getAdminUsers().subscribe({ next: (l) => this.users.set(l) });
    this.api.getCapsuleMessages().subscribe({ next: (l) => this.capsule.set(l) });
  }

  startEdit(inv: Invention) {
    this.editingId.set(inv.id);
    this.feedbackMsg.set(null);
    this.formInv = {
      title: inv.title,
      slug: inv.slug,
      discoveryYear: inv.discoveryYear,
      eraType: inv.eraType,
      exhibitionId: inv.exhibition.id,
      categoryId: inv.category.id,
      summary: inv.summary,
      problemSolved: inv.problemSolved,
      howItWorks: inv.howItWorks,
      humanImpact: inv.humanImpact,
      ethicsChallenges: inv.ethicsChallenges,
      story2046: inv.story2046,
      imageUrl: inv.imageUrl,
      featured: inv.featured
    };
  }

  cancelEdit() {
    this.editingId.set(null);
    this.feedbackMsg.set(null);
    this.formInv = this.emptyForm();
  }

  saveInvention() {
    this.feedbackMsg.set(null);
    const editId = this.editingId();

    if (editId !== null) {
      this.api.updateInvention(editId, this.formInv).subscribe({
        next: (updated) => {
          this.inventions.update((list) => list.map((i) => (i.id === updated.id ? updated : i)));
          this.feedbackMsg.set(`Updated "${updated.title}".`);
          this.cancelEdit();
          this.loadAll();
        },
        error: () => this.feedbackMsg.set('Unable to update invention. Verify all fields.')
      });
    } else {
      this.api.createInvention(this.formInv).subscribe({
        next: (created) => {
          this.inventions.update((list) => [...list, created]);
          this.feedbackMsg.set(`Published "${created.title}" to the museum archive.`);
          this.formInv = this.emptyForm();
          this.loadAll();
        },
        error: () => this.feedbackMsg.set('Please verify all fields are filled with a unique slug.')
      });
    }
  }

  deleteInvention(id: number) {
    this.api.deleteInvention(id).subscribe({
      next: () => {
        this.inventions.update((list) => list.filter((i) => i.id !== id));
        if (this.editingId() === id) this.cancelEdit();
        this.loadAll();
      }
    });
  }

  createQuiz() {
    this.quizFeedback.set(null);
    this.api.createQuiz(this.newQuiz).subscribe({
      next: (created) => {
        this.quizzes.update((list) => [...list, created]);
        this.quizFeedback.set(`Created test "${created.title}".`);
        this.newQuiz.title = '';
        this.newQuiz.slug = '';
        this.newQuiz.description = '';
      },
      error: () => this.quizFeedback.set('Please fill all fields with a unique test slug.')
    });
  }

  toggleFeatured(id: number) {
    this.api.toggleCapsuleFeature(id).subscribe({
      next: (updated) => {
        this.capsule.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      }
    });
  }

  deleteCapsule(id: number) {
    this.api.deleteCapsuleMessage(id).subscribe({
      next: () => this.capsule.update((list) => list.filter((x) => x.id !== id))
    });
  }
}
