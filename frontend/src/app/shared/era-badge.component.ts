import { Component, input } from '@angular/core';
import { EraType } from '../models/museum.models';

@Component({
  selector: 'app-era-badge',
  standalone: true,
  template: `
    @if (era() === 'HISTORICAL_FACT') {
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-cyan-200"
        title="Verified historical milestone from 2006–2025">
        <span class="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
        Verified History
      </span>
    } @else {
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-violet-200"
        title="Creative fictional scenario imagined for 2026–2046">
        <span class="h-1.5 w-1.5 rounded-full bg-violet-400"></span>
        Fictional 2046 Scenario
      </span>
    }
  `
})
export class EraBadgeComponent {
  readonly era = input.required<EraType>();
}
