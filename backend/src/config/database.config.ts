import { mongo } from 'mongoose';
import { readRequired } from './env.util.js';

/** `POSTGRES_URL`: a postgres:// or postgresql:// connection URL. */
export function readPostgresUrl(): string {
  const configuredUrl = readRequired('POSTGRES_URL');

  const url = URL.parse(configuredUrl);
  if (!url?.hostname || (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') || url.port === '0') {
    throw new Error('POSTGRES_URL must be a valid postgres:// or postgresql:// connection URL.');
  }

  return configuredUrl;
}

/** `MONGODB_URL`: a mongodb:// or mongodb+srv:// connection URL, validated by the driver without connecting. */
export async function readMongoUrl(): Promise<string> {
  const configuredUrl = readRequired('MONGODB_URL');

  let validationClient: mongo.MongoClient;
  try {
    validationClient = new mongo.MongoClient(configuredUrl);
  } catch {
    throw new Error('MONGODB_URL must be a valid mongodb:// or mongodb+srv:// connection URL.');
  }
  await validationClient.close();

  return configuredUrl;
}

export const INVALID_REDIS_URL_MESSAGE = 'REDIS_URL must be a valid redis:// or rediss:// connection URL.';

/** `REDIS_URL`: a redis:// or rediss:// connection URL, with an optional numeric database path. */
export function readRedisUrl(): string {
  const configuredUrl = readRequired('REDIS_URL');

  const url = URL.parse(configuredUrl);
  if (
    !url?.hostname ||
    (url.protocol !== 'redis:' && url.protocol !== 'rediss:') ||
    url.port === '0' ||
    (url.pathname && !/^\/\d*$/.test(url.pathname))
  ) {
    throw new Error(INVALID_REDIS_URL_MESSAGE);
  }

  return configuredUrl;
}
