export function debug(...args: unknown[]) {
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[backend]', ...args);
  }
}

export function error(...args: unknown[]) {
  console.error('[backend]', ...args);
}
