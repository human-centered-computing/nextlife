import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgClass } from '@angular/common';
import { LayoutStateService } from '../../core/layout/layout-state.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { RightPanelComponent } from '../right-panel/right-panel.component';
import { LoadingService } from '../../core/http/loading.service';
import { ToastOutletComponent } from '../../core/notifications/toast-outlet.component';

@Component({
  selector: 'nl-app-shell',
  standalone: true,
  imports: [NgClass, RouterOutlet, SidebarComponent, TopbarComponent, RightPanelComponent, ToastOutletComponent],
  template: `
    <section class="nl-shell" [ngClass]="layout.layoutMode()">
      @if (loading.isLoading()) {
        <div class="global-loading-bar" role="progressbar" aria-label="İşlem devam ediyor"><i></i></div>
      }

      @if (layout.showTopbar()) {
        <nl-topbar />
      }

      <section class="nl-shell-body">
        @if (layout.showLeftSidebar()) {
          <nl-sidebar />
        }

        <main class="nl-content" tabindex="-1">
          <router-outlet />
        </main>

        @if (layout.showRightPanel()) {
          <nl-right-panel />
        }
      </section>
      <nl-toast-outlet />
    </section>
  `
})
export class AppShellComponent {
  readonly layout = inject(LayoutStateService);
  readonly loading = inject(LoadingService);
}
