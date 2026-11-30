import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  title: string;
  message?: string;
  tone: ToastTone;
  duration: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly messages = signal<ToastMessage[]>([]);

  success(title: string, message?: string): void {
    this.show({ title, message, tone: 'success' });
  }

  info(title: string, message?: string): void {
    this.show({ title, message, tone: 'info' });
  }

  warning(title: string, message?: string): void {
    this.show({ title, message, tone: 'warning' });
  }

  error(title: string, message?: string): void {
    this.show({ title, message, tone: 'error', duration: 7000 });
  }

  dismiss(id: number): void {
    this.messages.update((messages) => messages.filter((message) => message.id !== id));
  }

  private show(message: Omit<ToastMessage, 'id' | 'duration'> & { duration?: number }): void {
    const toast: ToastMessage = {
      ...message,
      id: ++this.nextId,
      duration: message.duration ?? 4500
    };

    this.messages.update((messages) => [...messages, toast]);
    window.setTimeout(() => this.dismiss(toast.id), toast.duration);
  }
}
