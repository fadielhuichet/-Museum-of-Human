import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { PassportSummary } from '../models/museum.models';

interface GuestPassportState {
  visitedInventionIds: number[];
  visitedExhibitionIds: number[];
  favoriteInventionIds: number[];
}

@Injectable({ providedIn: 'root' })
export class PassportService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly guestKey = 'humanity2046_guest_passport';

  private readonly _serverPassport = signal<PassportSummary | null>(null);
  private readonly _guestState = signal<GuestPassportState>(this.loadGuest());

  readonly passport = this._serverPassport.asReadonly();
  readonly guestState = this._guestState.asReadonly();

  readonly visitedInventionIds = computed(() =>
    this.auth.isAuthenticated()
      ? (this._serverPassport()?.visitedInventionIds ?? [])
      : this._guestState().visitedInventionIds
  );

  readonly visitedExhibitionIds = computed(() =>
    this.auth.isAuthenticated()
      ? (this._serverPassport()?.visitedExhibitionIds ?? [])
      : this._guestState().visitedExhibitionIds
  );

  // Only signed-in users can save/hold favorites
  readonly favoriteInventionIds = computed(() =>
    this.auth.isAuthenticated()
      ? (this._serverPassport()?.favoriteInventionIds ?? [])
      : []
  );

  constructor() {
    effect(() => {
      if (this.auth.isAuthenticated()) {
        this.syncAndFetch();
      } else {
        this._serverPassport.set(null);
      }
    });
  }

  refresh() {
    if (!this.auth.isAuthenticated()) return;
    this.http.get<PassportSummary>('/api/passport').subscribe({
      next: (p) => this._serverPassport.set(p)
    });
  }

  syncAndFetch() {
    const guest = this._guestState();
    const hasGuestActivity =
      guest.visitedInventionIds.length > 0 ||
      guest.visitedExhibitionIds.length > 0;

    if (hasGuestActivity) {
      this.http
        .post<PassportSummary>('/api/passport/sync', {
          visitedInventionIds: guest.visitedInventionIds,
          visitedExhibitionIds: guest.visitedExhibitionIds,
          favoriteInventionIds: []
        })
        .subscribe({
          next: (p) => {
            this._serverPassport.set(p);
            const empty = { visitedInventionIds: [], visitedExhibitionIds: [], favoriteInventionIds: [] };
            this._guestState.set(empty);
            localStorage.setItem(this.guestKey, JSON.stringify(empty));
          },
          error: () => this.refresh()
        });
    } else {
      this.refresh();
    }
  }

  markInventionVisited(inventionId: number) {
    if (this.auth.isAuthenticated()) {
      this.http.post<PassportSummary>(`/api/passport/visit/invention/${inventionId}`, {}).subscribe({
        next: (p) => this._serverPassport.set(p)
      });
    } else {
      const cur = this._guestState();
      if (!cur.visitedInventionIds.includes(inventionId)) {
        this.saveGuest({
          ...cur,
          visitedInventionIds: [...cur.visitedInventionIds, inventionId]
        });
      }
    }
  }

  markExhibitionVisited(exhibitionId: number) {
    if (this.auth.isAuthenticated()) {
      this.http.post<PassportSummary>(`/api/passport/visit/exhibition/${exhibitionId}`, {}).subscribe({
        next: (p) => this._serverPassport.set(p)
      });
    } else {
      const cur = this._guestState();
      if (!cur.visitedExhibitionIds.includes(exhibitionId)) {
        this.saveGuest({
          ...cur,
          visitedExhibitionIds: [...cur.visitedExhibitionIds, exhibitionId]
        });
      }
    }
  }

  toggleFavorite(inventionId: number) {
    if (!this.auth.isAuthenticated()) {
      this.toast.show('Sign in to save inventions to your favorites.', 'pink');
      this.router.navigate(['/auth'], { queryParams: { reason: 'favorite' } });
      return;
    }
    const wasFavorite = this.isFavorite(inventionId);
    this.http.post<PassportSummary>(`/api/passport/favorite/${inventionId}`, {}).subscribe({
      next: (p) => {
        this._serverPassport.set(p);
        this.toast.show(
          wasFavorite ? 'Removed from Favorites' : 'Saved to Favorites',
          wasFavorite ? 'pink' : 'cyan'
        );
      }
    });
  }

  isFavorite(inventionId: number): boolean {
    return this.auth.isAuthenticated() && this.favoriteInventionIds().includes(inventionId);
  }

  isVisitedInvention(inventionId: number): boolean {
    return this.visitedInventionIds().includes(inventionId);
  }

  isVisitedExhibition(exhibitionId: number): boolean {
    return this.visitedExhibitionIds().includes(exhibitionId);
  }

  private saveGuest(state: GuestPassportState) {
    this._guestState.set(state);
    localStorage.setItem(this.guestKey, JSON.stringify(state));
  }

  private loadGuest(): GuestPassportState {
    try {
      const raw = localStorage.getItem(this.guestKey);
      if (!raw) return { visitedInventionIds: [], visitedExhibitionIds: [], favoriteInventionIds: [] };
      return JSON.parse(raw) as GuestPassportState;
    } catch {
      return { visitedInventionIds: [], visitedExhibitionIds: [], favoriteInventionIds: [] };
    }
  }
}
