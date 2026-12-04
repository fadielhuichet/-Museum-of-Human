import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, X, RotateCcw, Box, ZoomIn, ZoomOut, Play, Pause, Layers } from 'lucide-angular';
import { Viewer3dService } from '../core/viewer-3d.service';

type ShapeMode = 'CUBE' | 'MONOLITH';

@Component({
  selector: 'app-image-3d-viewer',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (viewer.activeSrc(); as src) {
      <div
        data-pg-ignore
        class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06060B]/92 p-4 backdrop-blur-xl"
        (click)="close()"
        (wheel)="onWheel($event)"
        role="dialog"
        aria-modal="true"
        aria-label="3D Object Hologram Viewer">
        <!-- Top Control Bar -->
        <div
          (click)="$event.stopPropagation()"
          class="mb-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00F5FF]/35 bg-[#0D0E18]/90 px-4 py-2.5 shadow-[0_0_30px_-8px_rgba(0,245,255,0.35)]">
          <div class="flex items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00F5FF]/50 bg-[#00F5FF]/15 text-[#00F5FF]">
              <lucide-icon [img]="BoxIcon" class="h-4 w-4" />
            </span>
            <div>
              <p class="font-mono text-[10px] tracking-[0.2em] text-[#00F5FF]">3D ARTIFACT OBJECT</p>
              <p class="max-w-xs truncate text-xs font-medium text-[#F1F5F9] sm:max-w-md">
                {{ viewer.activeAlt() || 'Museum 3D Artifact' }}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="toggleShape()"
              class="inline-flex items-center gap-1.5 rounded-lg border border-[#8B5CF6]/50 bg-[#8B5CF6]/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#8B5CF6] transition hover:bg-[#8B5CF6] hover:text-[#08080D]">
              <lucide-icon [img]="LayersIcon" class="h-3.5 w-3.5" />
              {{ shape() === 'CUBE' ? '3D CUBE' : '3D MONOLITH' }}
            </button>
            <button
              type="button"
              (click)="toggleAutoSpin()"
              class="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#08080D] px-2.5 py-1.5 font-mono text-[11px] text-[#00F5FF] transition hover:border-[#00F5FF]/60">
              <lucide-icon [img]="autoSpin() ? PauseIcon : PlayIcon" class="h-3.5 w-3.5" />
              {{ autoSpin() ? 'PAUSE' : 'SPIN' }}
            </button>
            <button
              type="button"
              (click)="adjustZoom(-0.15)"
              aria-label="Zoom out"
              class="rounded-lg border border-white/15 bg-[#08080D] p-1.5 text-[#F1F5F9] hover:border-[#00F5FF]/60 hover:text-[#00F5FF]">
              <lucide-icon [img]="ZoomOutIcon" class="h-4 w-4" />
            </button>
            <button
              type="button"
              (click)="adjustZoom(0.15)"
              aria-label="Zoom in"
              class="rounded-lg border border-white/15 bg-[#08080D] p-1.5 text-[#F1F5F9] hover:border-[#00F5FF]/60 hover:text-[#00F5FF]">
              <lucide-icon [img]="ZoomInIcon" class="h-4 w-4" />
            </button>
            <button
              type="button"
              (click)="resetTransform()"
              aria-label="Reset 3D view"
              class="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#08080D] px-2.5 py-1.5 font-mono text-[11px] text-[#94A3B8] hover:border-[#00F5FF]/60 hover:text-[#F1F5F9]">
              <lucide-icon [img]="ResetIcon" class="h-3.5 w-3.5" />
              RESET
            </button>
            <button
              type="button"
              (click)="close()"
              aria-label="Close 3D viewer"
              class="inline-flex items-center gap-1 rounded-lg border border-[#FF2E93]/50 bg-[#FF2E93]/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#FF2E93] hover:bg-[#FF2E93] hover:text-[#08080D]">
              <lucide-icon [img]="XIcon" class="h-3.5 w-3.5" />
              CLOSE
            </button>
          </div>
        </div>

        <!-- 3D Perspective Stage -->
        <div
          (click)="$event.stopPropagation()"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp()"
          (pointerleave)="onPointerUp()"
          class="relative flex h-[62vh] w-full max-w-4xl cursor-grab items-center justify-center select-none active:cursor-grabbing"
          style="perspective: 1100px;">

          @if (shape() === 'CUBE') {
            <!-- True 6-Faced 3D Cube Object (280x280x280) -->
            <div
              class="relative h-[260px] w-[260px] sm:h-[300px] sm:w-[300px]"
              style="transform-style: preserve-3d;"
              [style.transform]="stageTransform()">
              <!-- Front -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#00F5FF]/80 bg-[#0D0E18] shadow-[0_0_30px_rgba(0,245,255,0.35)]"
                   style="transform: translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover" />
              </div>
              <!-- Back -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#FF2E93]/80 bg-[#0D0E18] shadow-[0_0_30px_rgba(255,46,147,0.35)]"
                   style="transform: rotateY(180deg) translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover" />
              </div>
              <!-- Right -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#00F5FF]/60 bg-[#0D0E18]"
                   style="transform: rotateY(90deg) translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover opacity-90" />
              </div>
              <!-- Left -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#FF2E93]/60 bg-[#0D0E18]"
                   style="transform: rotateY(-90deg) translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover opacity-90" />
              </div>
              <!-- Top -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#8B5CF6]/70 bg-[#0D0E18]"
                   style="transform: rotateX(90deg) translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover opacity-80" />
              </div>
              <!-- Bottom -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#8B5CF6]/70 bg-[#0D0E18]"
                   style="transform: rotateX(-90deg) translateZ(150px); backface-visibility: visible;">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover opacity-80" />
              </div>
            </div>
          } @else {
            <!-- True 6-Faced 3D Extruded Monolith Slab (440x280x44) -->
            <div
              class="relative h-[240px] w-[340px] sm:h-[290px] sm:w-[460px]"
              style="transform-style: preserve-3d;"
              [style.transform]="stageTransform()">
              <!-- Front Face -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#00F5FF]/80 bg-[#0D0E18] shadow-[0_0_40px_rgba(0,245,255,0.4)]"
                   style="transform: translateZ(22px);">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover" />
              </div>
              <!-- Back Face -->
              <div class="absolute inset-0 overflow-hidden rounded-xl border-2 border-[#FF2E93]/80 bg-[#0D0E18] shadow-[0_0_40px_rgba(255,46,147,0.4)]"
                   style="transform: rotateY(180deg) translateZ(22px);">
                <img [src]="src" [alt]="viewer.activeAlt()" draggable="false" class="h-full w-full object-cover" />
              </div>
              <!-- Right Thickness -->
              <div class="absolute top-0 right-[-22px] h-full w-[44px] border border-[#00F5FF]/60 bg-gradient-to-b from-[#00F5FF]/40 via-[#8B5CF6]/40 to-[#FF2E93]/40"
                   style="transform: rotateY(90deg);">
              </div>
              <!-- Left Thickness -->
              <div class="absolute top-0 left-[-22px] h-full w-[44px] border border-[#FF2E93]/60 bg-gradient-to-b from-[#FF2E93]/40 via-[#8B5CF6]/40 to-[#00F5FF]/40"
                   style="transform: rotateY(-90deg);">
              </div>
              <!-- Top Thickness -->
              <div class="absolute top-[-22px] left-0 h-[44px] w-full border border-[#00F5FF]/60 bg-gradient-to-r from-[#00F5FF]/40 via-[#8B5CF6]/40 to-[#FF2E93]/40"
                   style="transform: rotateX(90deg);">
              </div>
              <!-- Bottom Thickness -->
              <div class="absolute bottom-[-22px] left-0 h-[44px] w-full border border-[#FF2E93]/60 bg-gradient-to-r from-[#FF2E93]/40 via-[#8B5CF6]/40 to-[#00F5FF]/40"
                   style="transform: rotateX(-90deg);">
              </div>
            </div>
          }
        </div>

        <p class="mt-4 font-mono text-[11px] text-[#94A3B8]">
          Drag to rotate 360° in 3D · Scroll to zoom · Switch between 3D Cube &amp; 3D Monolith · ESC to close
        </p>
      </div>
    }
  `
})
export class Image3dViewerComponent implements OnInit, OnDestroy {
  readonly viewer = inject(Viewer3dService);

  readonly BoxIcon = Box;
  readonly XIcon = X;
  readonly ResetIcon = RotateCcw;
  readonly ZoomInIcon = ZoomIn;
  readonly ZoomOutIcon = ZoomOut;
  readonly PlayIcon = Play;
  readonly PauseIcon = Pause;
  readonly LayersIcon = Layers;

  readonly shape = signal<ShapeMode>('CUBE');
  readonly rotX = signal(-18);
  readonly rotY = signal(28);
  readonly zoom = signal(1);
  readonly autoSpin = signal(true);

  private dragging = false;
  private startX = 0;
  private startY = 0;
  private baseRotX = -18;
  private baseRotY = 28;
  private rafId: number | null = null;

  private readonly captureClickHandler = (e: MouseEvent) => this.onDocumentClick(e);

  readonly stageTransform = computed(
    () => `scale(${this.zoom()}) rotateX(${this.rotX()}deg) rotateY(${this.rotY()}deg)`
  );

  ngOnInit() {
    document.addEventListener('click', this.captureClickHandler, true);
  }

  ngOnDestroy() {
    document.removeEventListener('click', this.captureClickHandler, true);
    this.stopLoop();
  }

  onDocumentClick(e: MouseEvent) {
    if (this.viewer.activeSrc()) return;
    if (document.documentElement.classList.contains('pg-mode')) return;

    const target = e.target as HTMLElement | null;
    if (!target || target.closest('[data-no-3d], [data-pg-ignore]')) return;

    // 1. Explicit 3D trigger button (e.g., on /museum room cards)
    const trigger = target.closest('[data-3d-src]') as HTMLElement | null;
    if (trigger) {
      const src = trigger.dataset['3dSrc'];
      if (src) {
        e.preventDefault();
        e.stopPropagation();
        this.openImage(src, trigger.dataset['3dAlt'] || '');
        return;
      }
    }

    // 2. Direct click on an artifact <img> or its card image box (skip full-bleed hero background images)
    let img: HTMLImageElement | null = null;
    if (target instanceof HTMLImageElement) {
      img = target;
    } else {
      const mediaBox = target.closest('.aspect-video, .aspect-\\[16\\/10\\], .aspect-\\[4\\/3\\], .h-44, .h-48, .h-56');
      if (mediaBox) {
        img = mediaBox.querySelector('img');
      }
    }

    if (!img || !img.src) return;
    // Skip full-bleed decorative hero/room background images unless explicitly triggered
    if (img.classList.contains('absolute') && img.classList.contains('inset-0')) return;
    const rect = img.getBoundingClientRect();
    if (rect.width < 48 || rect.height < 48) return;

    e.preventDefault();
    e.stopPropagation();
    this.openImage(img.currentSrc || img.src, img.alt || '');
  }

  @HostListener('window:keydown.escape')
  onEsc() {
    if (this.viewer.activeSrc()) {
      this.close();
    }
  }

  openImage(src: string, alt: string) {
    this.viewer.open(src, alt);
    this.resetTransform();
    this.autoSpin.set(true);
    this.startLoop();
  }

  close() {
    this.viewer.close();
    this.stopLoop();
  }

  toggleShape() {
    this.shape.update((s) => (s === 'CUBE' ? 'MONOLITH' : 'CUBE'));
  }

  toggleAutoSpin() {
    const next = !this.autoSpin();
    this.autoSpin.set(next);
    if (next) this.startLoop();
    else this.stopLoop();
  }

  resetTransform() {
    this.rotX.set(-18);
    this.rotY.set(28);
    this.zoom.set(1);
  }

  adjustZoom(delta: number) {
    this.zoom.update((z) => Math.max(0.6, Math.min(1.65, +(z + delta).toFixed(2))));
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();
    this.adjustZoom(e.deltaY < 0 ? 0.08 : -0.08);
  }

  onPointerDown(e: PointerEvent) {
    this.dragging = true;
    this.autoSpin.set(false);
    this.stopLoop();
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.baseRotX = this.rotX();
    this.baseRotY = this.rotY();
  }

  onPointerMove(e: PointerEvent) {
    if (!this.dragging) return;
    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;
    this.rotY.set(this.baseRotY + dx * 0.45);
    this.rotX.set(this.baseRotX - dy * 0.45);
  }

  onPointerUp() {
    this.dragging = false;
  }

  private startLoop() {
    if (this.rafId !== null) return;
    const tick = () => {
      if (!this.viewer.activeSrc() || !this.autoSpin()) {
        this.rafId = null;
        return;
      }
      this.rotY.update((y) => y + 0.55);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
