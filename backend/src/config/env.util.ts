import { existsSync } from 'node:fs';
import { env, loadEnvFile } from 'node:process';

/** Loads `.env` from the working directory, when it exists. Each entrypoint calls it once, before anything else. */
export function loadEnv(): void {
  if (existsSync('.env')) {
    loadEnvFile();
  }
}

/** Trimmed value of the variable, or undefined when it is missing or blank. */
export function readOptional(name: string): string | undefined {
  const value = env[name]?.trim();
  return value === '' ? undefined : value;
}

export function readRequired(name: string): string {
  const value = readOptional(name);
  if (value === undefined) {
    throw new Error(`${name} is required.`);
  }
  return value;
}

/** Decimal integer within `[min, max]`, or the default when the variable is missing. */
export function readInteger(name: string, defaultValue: number, min: number, max: number): number {
  const configuredValue = readOptional(name);
  if (configuredValue === undefined) {
    return defaultValue;
  }

  const value = Number(configuredValue);
  if (!/^\d+$/.test(configuredValue) || value < min || value > max) {
    throw new Error(`${name} must be an integer between ${String(min)} and ${String(max)}.`);
  }

  return value;
}

/** `true` or `false`, or the default when the variable is missing. */
export function readBoolean(name: string, defaultValue: boolean): boolean {
  const configuredValue = readOptional(name);
  if (configuredValue === undefined) {
    return defaultValue;
  }

  if (configuredValue !== 'true' && configuredValue !== 'false') {
    throw new Error(`${name} must be true or false.`);
  }

  return configuredValue === 'true';
}
