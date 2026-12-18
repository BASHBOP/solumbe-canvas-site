// Behaviour for the landing page: the walkthrough viewer, the GitHub star
// badge and the contour lines behind the hero.

type ViewKey = 'task' | 'context';

const views: Record<ViewKey, [location: string, excerpt: string, alt: string]> = {
  task: [
    'Task composer',
    'Where is SameSite set on the session cookie?',
    'Captured Canvas task composer in the session-demo repository',
  ],
  context: [
    'src/auth/session.js · line 11',
    'response.setHeader("set-cookie", `sid=${sid}; HttpOnly; SameSite=Lax`);',
    'Captured Canvas source viewer showing writeSessionCookie',
  ],
};

export const STARS_REPO = 'BASHBOP/solumbe-canvas';

/** Format a GitHub star count, or return null when the API answer is unusable. */
export function starLabel(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const { private: isPrivate, stargazers_count: stars } = body as Record<string, unknown>;
  if (isPrivate !== false || typeof stars !== 'number') return null;
  if (!Number.isSafeInteger(stars) || stars < 0) return null;
  return stars.toLocaleString('en') + (stars === 1 ? ' star' : ' stars');
}

function setupViewer(): void {
  const frame = document.querySelector<HTMLImageElement>('#frame');
  const play = document.querySelector<HTMLButtonElement>('#play');
  const location = document.querySelector('#location');
  const excerpt = document.querySelector('#excerpt');
  if (!frame || !play || !location || !excerpt) return;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-view]')];

  const selectView = (key: ViewKey) => {
    document.querySelector('#screen video')?.remove();
    frame.hidden = false;
    frame.src = `/assets/${key}.jpg`;
    const [where, text, alt] = views[key];
    frame.alt = alt;
    location.textContent = where;
    excerpt.textContent = text;
    buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.view === key)),
    );
    play.textContent = '▷  Play walkthrough';
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => selectView(button.dataset.view as ViewKey)),
  );

  play.addEventListener('click', () => {
    if (document.querySelector('#screen video')) {
      selectView('task');
      return;
    }
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.poster = frame.src;
    video.src = '/assets/walkthrough.mp4';
    video.setAttribute('aria-label', 'Recorded SameSite walkthrough with instrumental sound');
    frame.hidden = true;
    frame.after(video);
    buttons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
    play.textContent = 'Close video';
    location.textContent = 'Full recording';
    excerpt.textContent = 'From the task composer to writeSessionCookie.';
    video.play().catch(() => video.focus());
  });
}

async function showStars(): Promise<void> {
  const link = document.querySelector<HTMLAnchorElement>('#canvas-stars');
  const value = document.querySelector('#star-value');
  if (!link || !value) return;
  try {
    const response = await fetch(`https://api.github.com/repos/${STARS_REPO}`, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) return;
    const label = starLabel(await response.json());
    if (!label) return;
    value.textContent = label;
    link.setAttribute('aria-label', `Solumbe Canvas on GitHub, ${label}`);
    link.hidden = false;
  } catch {
    // Leave the badge hidden when GitHub cannot provide a public count.
  }
}

// Draw the two overlapping contour fields once per layout change.
function setupContours(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('.waves');
  const viewer = document.querySelector<HTMLElement>('.viewer');
  if (!canvas || !viewer) return;
  const draw = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    const horizon = viewer.offsetTop;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side === -1 ? 0 : width, horizon);
      ctx.scale(side === -1 ? 1 : -1, 1);
      const reach = Math.min(width * 0.48, 830);
      const lift = Math.min(width * 0.21, 300);
      const gradient = ctx.createLinearGradient(0, 0, reach, 0);
      gradient.addColorStop(0, side === -1 ? '#b99aff' : '#dba8ed');
      gradient.addColorStop(0.48, '#9972dc');
      gradient.addColorStop(1, '#40304e00');
      ctx.strokeStyle = gradient;
      for (let line = 0; line < 84; line++) {
        const t = line / 83;
        ctx.beginPath();
        ctx.moveTo(-20, -lift * (0.45 + t * 0.65));
        ctx.bezierCurveTo(
          reach * (0.27 + t * 0.1),
          -lift * (1.75 - t * 0.45),
          reach * (0.25 - t * 0.24),
          lift * (0.8 + t),
          reach,
          lift * (0.25 + t * 0.12),
        );
        ctx.globalAlpha = 0.18 + 0.46 * Math.sin(Math.PI * t);
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      ctx.restore();
    }
  };
  new ResizeObserver(draw).observe(canvas);
}

export function initLanding(): void {
  setupViewer();
  setupContours();
  void showStars();
}
