export function renderNav(activePath) {
  const links = [
    ['/', 'Home'],
    ['/login', 'Login'],
    ['/dashboard', 'Dashboard'],
    ['/products', 'Products'],
    ['/lab-controls', 'Lab Controls'],
    ['/webmcp', 'WebMCP'],
  ];
  const header = document.createElement('header');
  header.className = 'topbar';
  header.innerHTML = `
    <a class="brand" href="/">Playwright Feature Lab (1.66.1)</a>
    <nav class="nav" aria-label="Primary navigation">
      ${links
        .map(
          ([href, label]) =>
            `<a href="${href}"${href === activePath ? ' aria-current="page"' : ''}>${label}</a>`,
        )
        .join('')}
    </nav>
  `;
  document.body.prepend(header);
}

export async function fetchCurrentUser() {
  const res = await fetch('/api/me');
  if (!res.ok) return null;
  const data = await res.json();
  return data.user ?? null;
}
