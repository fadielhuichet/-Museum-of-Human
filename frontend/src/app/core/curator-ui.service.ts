import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CuratorUiService {
  readonly open = signal(false);
  readonly currentRoomSlug = signal<string | null>(null);
  readonly currentInventionSlug = signal<string | null>(null);
  readonly prefilledPrompt = signal<string | null>(null);

  openDrawer(prompt?: string) {
    if (prompt) {
      this.prefilledPrompt.set(prompt);
    }
    this.open.set(true);
  }

  closeDrawer() {
    this.open.set(false);
  }

  setContext(roomSlug: string | null, inventionSlug: string | null) {
    this.currentRoomSlug.set(roomSlug);
    this.currentInventionSlug.set(inventionSlug);
  }
}
