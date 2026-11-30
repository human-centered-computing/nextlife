import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../notifications/toast.service';
import { ApiProblem } from './api.models';

export const SKIP_GLOBAL_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const toasts = inject(ToastService);

  return next(request).pipe(
    catchError((error: unknown) => {
      const problem = toApiProblem(error);

      if (!request.context.get(SKIP_GLOBAL_ERROR_TOAST)) {
        toasts.error(problem.title, problem.detail);
      }

      return throwError(() => problem);
    })
  );
};

function toApiProblem(error: unknown): ApiProblem {
  if (!(error instanceof HttpErrorResponse)) {
    return {
      status: 0,
      title: 'Beklenmeyen hata',
      detail: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
    };
  }

  const response = error.error as Partial<ApiProblem> | null;
  const titleByStatus: Record<number, string> = {
    0: 'Bağlantı kurulamadı',
    400: 'Geçersiz istek',
    401: 'Oturum gerekli',
    403: 'Yetkiniz bulunmuyor',
    404: 'Kayıt bulunamadı',
    409: 'İşlem çakışması',
    500: 'Sunucu hatası'
  };

  return {
    status: error.status,
    title: response?.title ?? titleByStatus[error.status] ?? 'İşlem başarısız',
    detail: formatProblemDetail(response?.detail, error.message),
    traceId: response?.traceId,
    validationErrors: response?.validationErrors
  };
}

function formatProblemDetail(detail: unknown, fallback: string): string {
  if (typeof detail === 'string') {
    return detail;
  }

  if (detail && typeof detail === 'object') {
    const entries = Object.entries(detail as Record<string, unknown>)
      .map(([key, value]) => `${key}: ${formatProblemValue(value)}`)
      .filter(Boolean);
    return entries.length ? entries.join(', ') : fallback;
  }

  return fallback;
}

function formatProblemValue(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(formatProblemValue).join(', ');
  }

  if (value && typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value ?? '');
}
