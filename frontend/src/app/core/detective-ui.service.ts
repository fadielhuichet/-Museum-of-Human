import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DetectiveUiService {
  readonly open = signal(false);

  openInterrogation() {
    this.open.set(true);
  }

  closeInterrogation() {
    this.open.set(false);
  }
}
