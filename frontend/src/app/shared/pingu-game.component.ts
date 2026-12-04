import { Component } from '@angular/core';
import { LucideAngularModule, Gamepad2 } from 'lucide-angular';

@Component({
  selector: 'app-pingu-game',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <button
      type="button"
      data-pingu-launch
      class="inline-flex items-center gap-2.5 rounded-xl border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 px-6 py-4 font-mono text-xs font-semibold tracking-[0.15em] text-[#F1F5F9] shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)] backdrop-blur-md transition duration-200 hover:border-[#00F5FF] hover:bg-[#00F5FF]/15 hover:text-[#00F5FF]">
      <lucide-icon [img]="GamepadIcon" class="h-4 w-4 text-[#00F5FF]" />
      PLAY PINGU 2046 (HTML GAME)
    </button>
  `
})
export class PinguGameComponent {
  readonly GamepadIcon = Gamepad2;
}
