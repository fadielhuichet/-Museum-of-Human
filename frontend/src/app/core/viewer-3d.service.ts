import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Viewer3dService {
  readonly activeSrc = signal<string | null>(null);
  readonly activeAlt = signal('');

  open(src: string, alt = '') {
    this.activeSrc.set(src);
    this.activeAlt.set(alt);
  }

  close() {
    this.activeSrc.set(null);
  }
}
