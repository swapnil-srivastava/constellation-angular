import { InjectionToken } from '@angular/core';

/** Message the journey page sends to the start page when the customer has shared their data. */
export const OCKTO_DONE_MESSAGE = 'ockto-mock:done';

/**
 * Where the start page may send the customer back to. Anything else is refused, so this
 * app cannot be used to redirect people to an arbitrary site.
 */
export const ALLOWED_RETURN_ORIGINS = ['https://constellation-angular.vercel.app', 'http://localhost:3500'];

/** URL loaded in the iframe. Replace with Ockto's web embed URL once we have one. */
export const OCKTO_EMBED_URL = '/journey';

/** Returns the URL to send the customer back to, or null when it is missing or not allowed. */
export function allowedReturnUrl(returnUrl: string | null, allowed: readonly string[] = ALLOWED_RETURN_ORIGINS): URL | null {
  if (!returnUrl) return null;
  try {
    const url = new URL(returnUrl);
    return allowed.includes(url.origin) ? url : null;
  } catch {
    return null;
  }
}

/** The few browser calls the pages need, so tests can replace them. */
export interface MockBrowser {
  currentUrl(): string;
  assign(url: string): void;
  postToParent(message: unknown): void;
  randomRef(): string;
}

export const MOCK_BROWSER = new InjectionToken<MockBrowser>('MOCK_BROWSER', {
  providedIn: 'root',
  factory: () => ({
    currentUrl: () => window.location.href,
    assign: url => window.location.assign(url),
    postToParent: message => window.parent.postMessage(message, window.location.origin),
    randomRef: () => `OCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
  })
});
