export function demoUrl(path = ''): string {
  const port = Number(process.env.DEMO_PORT ?? 4173);
  return `http://127.0.0.1:${port}${path}`;
}
