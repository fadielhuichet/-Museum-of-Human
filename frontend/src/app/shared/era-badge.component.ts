import { Component, input } from '@angular/core';
import { EraType } from '../models/museum.models';

@Component({
  selector: 'app-era-badge',
  standalone: true,
  template: `
    @if (era() === 'HISTORICAL_FACT') {
      <span
        class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
        title="Verified historical milestone from 2006–2025">
        <span class="h-1.5 w-1.5 rounded-full bg-primary-800"></span>
        Verified History
      </span>
    } @else {
      <span
        class="inline-flex items-center gap-1.5 rounded-md border border-accent-200 bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-800"
        title="Creative fictional scenario imagined for 2026–2046">
        <span class="h-1.5 w-1.5 rounded-full bg-accent-600"></span>
        Fictional 2046
      </span>
    }
  `
})
export class EraBadgeComponent {
  readonly era = input.required<EraType>();
}
