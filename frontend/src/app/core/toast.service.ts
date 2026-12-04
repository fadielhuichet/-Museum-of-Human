import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'cyan' | 'pink';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly current = signal<ToastMessage | null>(null);
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(text: string, tone: 'cyan' | 'pink' = 'cyan') {
    if (this.timer) clearTimeout(this.timer);
    const id = Date.now();
    this.current.set({ id, text, tone });
    this.timer = setTimeout(() => {
      if (this.current()?.id === id) {
        this.current.set(null);
      }
    }, 2600);
  }
}
