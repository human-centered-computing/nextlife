import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';

export interface ApiRequestOptions {
  params?: Record<string, string | number | boolean | undefined>;
  context?: HttpContext;
  headers?: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);

  get<T>(path: string, options?: ApiRequestOptions): Observable<T> {
    return this.http.get<T>(this.url(path), this.options(options));
  }

  post<TResponse, TBody = unknown>(path: string, body: TBody, options?: ApiRequestOptions): Observable<TResponse> {
    return this.http.post<TResponse>(this.url(path), body, this.options(options));
  }

  put<TResponse, TBody = unknown>(path: string, body: TBody, options?: ApiRequestOptions): Observable<TResponse> {
    return this.http.put<TResponse>(this.url(path), body, this.options(options));
  }

  patch<TResponse, TBody = unknown>(path: string, body: TBody, options?: ApiRequestOptions): Observable<TResponse> {
    return this.http.patch<TResponse>(this.url(path), body, this.options(options));
  }

  delete<T>(path: string, options?: ApiRequestOptions): Observable<T> {
    return this.http.delete<T>(this.url(path), this.options(options));
  }

  private url(path: string): string {
    if (/^https?:\/\//.test(path)) {
      return path;
    }

    const baseUrl = this.config.apiBaseUrl.replace(/\/$/, '');
    return `${baseUrl}/${path.replace(/^\//, '')}`;
  }

  private options(options?: ApiRequestOptions): { params: HttpParams; context?: HttpContext; headers?: Record<string, string> } {
    let params = new HttpParams();

    for (const [key, value] of Object.entries(options?.params ?? {})) {
      if (value !== undefined) {
        params = params.set(key, String(value));
      }
    }

    return { params, context: options?.context, headers: options?.headers };
  }
}
