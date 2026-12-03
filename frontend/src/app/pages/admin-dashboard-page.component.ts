import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, ShieldCheck, Plus, Trash2, Star, Users } from 'lucide-angular';
import { MuseumApiService } from '../core/museum-api.service';
import {
  AdminStats,
  Category,
  EraType,
  Exhibition,
  Invention,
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
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-300">
            <lucide-icon [img]="ShieldIcon" class="h-4 w-4" />
            Curator Administration Console
          </div>
          <h1 class="mt-2 font-display text-3xl font-bold text-white">Museum Management & Telemetry</h1>
        </div>
      </div>

      <!-- KPI Overview -->
      @if (stats(); as st) {
        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div class="museum-panel rounded-2xl p-4">
            <div class="text-xs text-slate-400">Exhibitions</div>
            <div class="mt-1 font-display text-2xl font-bold text-white">{{ st.totalExhibitions }}</div>
          </div>
          <div class="museum-panel rounded-2xl p-4">
            <div class="text-xs text-slate-400">Inventions (Real / 2046)</div>
            <div class="mt-1 font-display text-2xl font-bold text-cyan-300">
              {{ st.totalInventions }}
              <span class="text-xs font-normal text-slate-400">({{ st.historicalInventions }} / {{ st.fictionalInventions }})</span>
            </div>
          </div>
          <div class="museum-panel rounded-2xl p-4">
            <div class="text-xs text-slate-400">Registered Visitors</div>
            <div class="mt-1 font-display text-2xl font-bold text-white">{{ st.totalUsers }}</div>
          </div>
          <div class="museum-panel rounded-2xl p-4">
            <div class="text-xs text-slate-400">Discovery Visits / Saves</div>
            <div class="mt-1 font-display text-2xl font-bold text-amber-300">{{ st.totalVisitedEvents }} / {{ st.totalFavorites }}</div>
          </div>
          <div class="museum-panel rounded-2xl p-4">
            <div class="text-xs text-slate-400">Capsule Notes & Quizzes</div>
            <div class="mt-1 font-display text-2xl font-bold text-violet-300">{{ st.totalTimeCapsuleMessages }} / {{ st.totalQuizAttempts }}</div>
          </div>
        </div>
      }

      <!-- Tabs -->
      <div class="mt-8 flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        @for (tab of tabs; track tab.id) {
          <button
            type="button"
            (click)="activeTab.set(tab.id)"
            class="rounded-xl border px-4 py-2 text-xs font-semibold transition"
            [class]="activeTab() === tab.id
              ? 'border-violet-400 bg-violet-500/15 text-violet-200'
              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'">
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- TAB: Inventions -->
      @if (activeTab() === 'inventions') {
        <div class="mt-8 grid gap-8 lg:grid-cols-12">
          <form (ngSubmit)="createInvention()" class="museum-panel h-fit rounded-2xl p-6 lg:col-span-5">
            <h2 class="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <lucide-icon [img]="PlusIcon" class="h-4 w-4 text-cyan-300" />
              Add Museum Invention
            </h2>

            <div class="mt-4 space-y-3 text-xs">
              <input [(ngModel)]="newInv.title" name="title" required placeholder="Invention Title"
                     class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <div class="grid grid-cols-2 gap-2">
                <input [(ngModel)]="newInv.slug" name="slug" required placeholder="url-slug"
                       class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                <input type="number" [(ngModel)]="newInv.discoveryYear" name="discoveryYear" min="2006" max="2046" required
                       class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <select [(ngModel)]="newInv.eraType" name="eraType"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  <option value="HISTORICAL_FACT">HISTORICAL_FACT (2006–2025)</option>
                  <option value="FICTIONAL_FUTURE">FICTIONAL_FUTURE (2026–2046)</option>
                </select>
                <select [(ngModel)]="newInv.exhibitionId" name="exhibitionId"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  @for (ex of exhibitions(); track ex.id) {
                    <option [ngValue]="ex.id">{{ ex.title }}</option>
                  }
                </select>
              </div>

              <select [(ngModel)]="newInv.categoryId" name="categoryId"
                      class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                @for (cat of categories(); track cat.id) {
                  <option [ngValue]="cat.id">{{ cat.name }}</option>
                }
              </select>

              <textarea [(ngModel)]="newInv.summary" name="summary" rows="2" required placeholder="Concise summary"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>
              <textarea [(ngModel)]="newInv.problemSolved" name="problemSolved" rows="2" required placeholder="Problem it solves"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>
              <textarea [(ngModel)]="newInv.howItWorks" name="howItWorks" rows="2" required placeholder="How it works"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>
              <textarea [(ngModel)]="newInv.humanImpact" name="humanImpact" rows="2" required placeholder="Impact on humanity"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>
              <textarea [(ngModel)]="newInv.ethicsChallenges" name="ethicsChallenges" rows="2" required placeholder="Challenges & ethics"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>
              <textarea [(ngModel)]="newInv.story2046" name="story2046" rows="2" required placeholder="2046 human story"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"></textarea>

              @if (feedbackMsg()) {
                <div class="text-xs text-cyan-300">{{ feedbackMsg() }}</div>
              }

              <button type="submit"
                      class="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300">
                Publish Invention to Archive
              </button>
            </div>
          </form>

          <div class="space-y-3 lg:col-span-7">
            @for (inv of inventions(); track inv.id) {
              <div class="museum-panel flex items-center justify-between gap-4 rounded-2xl p-4">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono-tech text-xs font-bold text-cyan-300">{{ inv.discoveryYear }}</span>
                    <app-era-badge [era]="inv.eraType" />
                    <span class="text-[11px] text-slate-400">{{ inv.exhibition.title }}</span>
                  </div>
                  <div class="mt-1 font-display text-sm font-semibold text-white">{{ inv.title }}</div>
                </div>
                <button
                  type="button"
                  (click)="deleteInvention(inv.id)"
                  aria-label="Delete invention"
                  class="rounded-lg border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15">
                  <lucide-icon [img]="TrashIcon" class="h-4 w-4" />
                </button>
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB: Exhibitions & Categories -->
      @if (activeTab() === 'exhibitions') {
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          @for (ex of exhibitions(); track ex.id) {
            <div class="museum-panel rounded-2xl p-5">
              <div class="flex items-center justify-between">
                <span class="font-mono-tech text-xs" [style.color]="ex.themeColor">WING 0{{ ex.displayOrder }}</span>
                <span class="text-xs text-slate-400">{{ ex.category.name }}</span>
              </div>
              <h3 class="mt-2 font-display text-lg font-semibold text-white">{{ ex.title }}</h3>
              <p class="mt-1 text-xs text-slate-300">{{ ex.subtitle }}</p>
            </div>
          }
        </div>
      }

      <!-- TAB: Users -->
      @if (activeTab() === 'users') {
        <div class="mt-8 space-y-3">
          @for (u of users(); track u.id) {
            <div class="museum-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div class="flex items-center gap-3">
                <lucide-icon [img]="UsersIcon" class="h-5 w-5 text-cyan-300" />
                <div>
                  <div class="font-display text-sm font-semibold text-white">{{ u.displayName }}</div>
                  <div class="text-xs text-slate-400">{{ u.email }}</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="rounded-full border px-3 py-1 text-xs"
                      [class]="u.role === 'ADMIN' ? 'border-violet-400/50 text-violet-200' : 'border-slate-700 text-slate-300'">
                  {{ u.role }}
                </span>
                <button
                  type="button"
                  (click)="toggleRole(u)"
                  class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400">
                  Switch Role
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- TAB: Time Capsule Moderation -->
      @if (activeTab() === 'capsule') {
        <div class="mt-8 space-y-3">
          @for (m of capsule(); track m.id) {
            <div class="museum-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div class="max-w-2xl">
                <div class="text-xs font-semibold text-white">{{ m.authorAlias }} · <span class="text-cyan-300">{{ m.focusTheme }}</span></div>
                <p class="mt-1 text-xs text-slate-300">“{{ m.message }}”</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="toggleFeatured(m.id)"
                  class="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs"
                  [class]="m.featured ? 'border-amber-400/50 bg-amber-500/15 text-amber-200' : 'border-slate-700 text-slate-300'">
                  <lucide-icon [img]="StarIcon" class="h-3.5 w-3.5" />
                  {{ m.featured ? 'Featured' : 'Feature' }}
                </button>
                <button
                  type="button"
                  (click)="deleteCapsule(m.id)"
                  class="rounded-lg border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15">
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
  readonly TrashIcon = Trash2;
  readonly StarIcon = Star;
  readonly UsersIcon = Users;

  readonly tabs = [
    { id: 'inventions', label: 'Inventions Catalog' },
    { id: 'exhibitions', label: 'Exhibition Wings' },
    { id: 'users', label: 'Visitor Accounts' },
    { id: 'capsule', label: 'Time Capsule Moderation' }
  ] as const;

  readonly activeTab = signal<'inventions' | 'exhibitions' | 'users' | 'capsule'>('inventions');
  readonly stats = signal<AdminStats | null>(null);
  readonly inventions = signal<Invention[]>([]);
  readonly exhibitions = signal<Exhibition[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly users = signal<UserSummary[]>([]);
  readonly capsule = signal<TimeCapsuleMessage[]>([]);
  readonly feedbackMsg = signal<string | null>(null);

  newInv = {
    title: '',
    slug: '',
    discoveryYear: 2042,
    eraType: 'FICTIONAL_FUTURE' as EraType,
    exhibitionId: 1,
    categoryId: 1,
    summary: '',
    problemSolved: '',
    howItWorks: '',
    humanImpact: '',
    ethicsChallenges: '',
    story2046: '',
    imageUrl: '/assets/images/room-ai-robotics.jpg',
    featured: true
  };

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.api.getAdminStats().subscribe({ next: (s) => this.stats.set(s) });
    this.api.getInventions().subscribe({ next: (l) => this.inventions.set(l) });
    this.api.getExhibitions().subscribe({
      next: (l) => {
        this.exhibitions.set(l);
        if (l.length) this.newInv.exhibitionId = l[0].id;
      }
    });
    this.api.getCategories().subscribe({
      next: (l) => {
        this.categories.set(l);
        if (l.length) this.newInv.categoryId = l[0].id;
      }
    });
    this.api.getAdminUsers().subscribe({ next: (l) => this.users.set(l) });
    this.api.getCapsuleMessages().subscribe({ next: (l) => this.capsule.set(l) });
  }

  createInvention() {
    this.feedbackMsg.set(null);
    this.api.createInvention(this.newInv).subscribe({
      next: (created) => {
        this.inventions.update((list) => [...list, created]);
        this.feedbackMsg.set(`Published "${created.title}" to the museum archive.`);
        this.newInv.title = '';
        this.newInv.slug = '';
        this.newInv.summary = '';
        this.loadAll();
      },
      error: () => this.feedbackMsg.set('Please verify all fields are filled with a unique slug.')
    });
  }

  deleteInvention(id: number) {
    this.api.deleteInvention(id).subscribe({
      next: () => {
        this.inventions.update((list) => list.filter((i) => i.id !== id));
        this.loadAll();
      }
    });
  }

  toggleRole(u: UserSummary) {
    const nextRole = u.role === 'ADMIN' ? 'VISITOR' : 'ADMIN';
    this.api.updateUserRole(u.id, nextRole).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      }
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
