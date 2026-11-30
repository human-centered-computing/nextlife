import { Injectable, computed, effect, signal } from '@angular/core';

export type SidebarMode = 'expanded' | 'collapsed' | 'hidden';
export type RightPanelMode = 'hidden' | 'notifications' | 'messages' | 'tasks' | 'help';
export type LayoutMode = 'normal' | 'content-fullscreen' | 'browser-fullscreen' | 'presentation';

export interface LayoutPreferences {
  leftSidebarMode: SidebarMode;
  leftSidebarPinned: boolean;
  rightPanelMode: RightPanelMode;
  rightPanelPinned: boolean;
  layoutMode: LayoutMode;
  darkTheme: boolean;
}

const STORAGE_KEY = 'nextlife.layout.preferences';

const DEFAULT_LAYOUT: LayoutPreferences = {
  leftSidebarMode: 'expanded',
  leftSidebarPinned: true,
  rightPanelMode: 'hidden',
  rightPanelPinned: false,
  layoutMode: 'normal',
  darkTheme: false
};

@Injectable({ providedIn: 'root' })
export class LayoutStateService {
  private readonly preferences = signal<LayoutPreferences>(this.loadPreferences());

  readonly leftSidebarMode = computed(() => this.preferences().leftSidebarMode);
  readonly leftSidebarPinned = computed(() => this.preferences().leftSidebarPinned);
  readonly rightPanelMode = computed(() => this.preferences().rightPanelMode);
  readonly rightPanelPinned = computed(() => this.preferences().rightPanelPinned);
  readonly layoutMode = computed(() => this.preferences().layoutMode);
  readonly darkTheme = computed(() => this.preferences().darkTheme);

  readonly isContentFullscreen = computed(() => this.layoutMode() === 'content-fullscreen');
  readonly isPresentationMode = computed(() => this.layoutMode() === 'presentation');
  readonly showTopbar = computed(() => this.layoutMode() !== 'presentation' && this.layoutMode() !== 'browser-fullscreen');
  readonly showLeftSidebar = computed(() => !this.isPresentationMode() && !this.isContentFullscreen() && this.leftSidebarMode() !== 'hidden');
  readonly showRightPanel = computed(() => !this.isPresentationMode() && !this.isContentFullscreen() && this.rightPanelMode() !== 'hidden');

  constructor() {
    effect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.preferences()));
      document.documentElement.classList.toggle('nextlife-dark', this.darkTheme());
    });
  }

  toggleLeftSidebar(): void {
    const current = this.leftSidebarMode();
    this.patch({ leftSidebarMode: current === 'expanded' ? 'collapsed' : 'expanded' });
  }

  setLeftSidebarMode(mode: SidebarMode): void {
    this.patch({ leftSidebarMode: mode });
  }

  toggleLeftPinned(): void {
    this.patch({ leftSidebarPinned: !this.leftSidebarPinned() });
  }

  openRightPanel(mode: Exclude<RightPanelMode, 'hidden'>): void {
    this.patch({ rightPanelMode: this.rightPanelMode() === mode ? 'hidden' : mode });
  }

  toggleRightPinned(): void {
    this.patch({ rightPanelPinned: !this.rightPanelPinned() });
  }

  setLayoutMode(mode: LayoutMode): void {
    this.patch({ layoutMode: mode });
  }

  toggleContentFullscreen(): void {
    this.patch({ layoutMode: this.layoutMode() === 'content-fullscreen' ? 'normal' : 'content-fullscreen' });
  }

  async toggleBrowserFullscreen(): Promise<void> {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      this.patch({ layoutMode: 'browser-fullscreen' });
      return;
    }

    await document.exitFullscreen();
    this.patch({ layoutMode: 'normal' });
  }

  reset(): void {
    this.preferences.set(DEFAULT_LAYOUT);
  }

  private patch(value: Partial<LayoutPreferences>): void {
    this.preferences.update((current) => ({ ...current, ...value }));
  }

  private loadPreferences(): LayoutPreferences {
    const rawValue = localStorage.getItem(STORAGE_KEY);
    if (!rawValue) {
      return DEFAULT_LAYOUT;
    }

    try {
      return { ...DEFAULT_LAYOUT, ...JSON.parse(rawValue) } as LayoutPreferences;
    } catch {
      return DEFAULT_LAYOUT;
    }
  }
}
