import type { FactoryProvider } from '@nestjs/common';
import { readBoolean, readInteger, readRequired } from './env.util.js';

export interface HttpConfig {
  /** HTTP port of the API. */
  port: number;
  /** Exact front-end origin allowed by CORS and by the Origin check on writes. */
  frontendOrigin: string;
  /** Whether cookies carry the Secure attribute; disabled only locally without HTTPS. */
  secureCookies: boolean;
}

export const HTTP_CONFIG = Symbol('HTTP_CONFIG');

export const httpConfigProvider: FactoryProvider<HttpConfig> = {
  provide: HTTP_CONFIG,
  useFactory: () => ({
    port: readInteger('PORT', 3000, 1, 65535),
    frontendOrigin: readFrontendOrigin(),
    secureCookies: readBoolean('COOKIE_SECURE', true),
  }),
};

function readFrontendOrigin(): string {
  const configuredOrigin = readRequired('FRONTEND_ORIGIN');

  const url = URL.parse(configuredOrigin);
  if (!url || (url.protocol !== 'http:' && url.protocol !== 'https:') || url.origin !== configuredOrigin) {
    throw new Error('FRONTEND_ORIGIN must be an http:// or https:// origin, without a path or trailing slash.');
  }

  return configuredOrigin;
}
