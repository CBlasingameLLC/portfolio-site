// The probe on the element maps. Which phase a point belongs to comes from src/data/dram-phases.ts, loaded on first use.
type Grid = { cols: number; rows: number; at: Uint8Array };
type Pt = { x: number; y: number }; // µm on the 1,000× frame
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

class DieProbe extends HTMLElement {
  private ready = false;

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const frame: { w: number; h: number } = JSON.parse(this.dataset.frame!);
    const eds: { x: number; y: number; w: number; h: number; sx: number; sy: number } = JSON.parse(this.dataset.eds!);
    const q = <T extends Element>(s: string) => this.querySelector<T>(s)!;
    const stage = q<HTMLElement>('.stage'), pin = q<HTMLElement>('.pin'), chip = q<HTMLElement>('.chip'), say = q<HTMLElement>('.say');
    const cards = [...this.querySelectorAll<HTMLElement>('section')];
    const names = cards.map((c) => c.querySelector('h3')!.textContent!);
    const hint = say.textContent!;
    const plain = q<HTMLInputElement>('input[value=none]'); // no layer over the image

    let grid: Grid | undefined;
    let loading: Promise<Grid> | undefined;
    const load = () =>
      (loading ??= import('../data/dram-phases').then(({ cols, rows, cells }) => {
        const packed = Uint8Array.from(atob(cells), (c) => c.charCodeAt(0));
        const at = Uint8Array.from({ length: cols * rows }, (_, i) => (packed[i >> 2] >> (6 - 2 * (i & 3))) & 3);
        // One mask per phase: everything that is not that phase, darkened.
        this.querySelectorAll<HTMLCanvasElement>('canvas').forEach((c, k) => {
          c.width = cols;
          c.height = rows;
          const ctx = c.getContext('2d')!, px = ctx.createImageData(cols, rows);
          at.forEach((v, i) => px.data.set([10, 12, 14, v === k + 1 ? 0 : 184], i * 4));
          ctx.putImageData(px, 0, 0);
        });
        return (grid = { cols, rows, at });
      }));

    /** 1 to 3 = phase, 0 = no phase assigned, -1 = outside the EDS map. */
    const phaseAt = ({ x, y }: Pt) => {
      const u = x - eds.x, v = y - eds.y; // undo the small tilt between the two scans
      const cx = (u - eds.sx * v) / eds.w, cy = (v - eds.sy * u) / eds.h;
      if (cx < 0 || cy < 0 || cx >= 1 || cy >= 1) return -1;
      return grid!.at[Math.floor(cy * grid!.rows) * grid!.cols + Math.floor(cx * grid!.cols)];
    };
    const name = (p: number) => (p > 0 ? names[p - 1] : p ? 'No EDS data' : 'Not assigned');

    let probe: Pt | null = null;
    let found = 0;
    const mark = (p: number) => {
      if (p > 0 && p !== found) navigator.vibrate?.(6);
      found = Math.max(0, p);
      if (found) this.dataset.phase = String(found);
      else delete this.dataset.phase;
      cards.forEach((c, i) => {
        c.toggleAttribute('data-found', i + 1 === found);
        const b = c.querySelector('button')!;
        b.setAttribute('aria-pressed', String(i + 1 === found));
        b.textContent = i + 1 === found ? 'Hide' : 'Show on the die';
      });
    };
    const label = (at: Pt | null) => {
      chip.hidden = !at;
      if (!at) return;
      chip.textContent = name(phaseAt(at));
      const half = (chip.offsetWidth / 2 / stage.clientWidth) * 100;
      chip.style.left = `${clamp((at.x / frame.w) * 100, half, 100 - half)}%`;
      chip.style.top = `${(at.y / frame.h) * 100}%`;
      chip.toggleAttribute('data-below', at.y / frame.h < 0.16);
    };
    const announce = () => {
      if (!probe) return void (say.textContent = hint);
      const p = phaseAt(probe), where = `x ${probe.x.toFixed(1)}, y ${probe.y.toFixed(1)} µm: `;
      say.textContent =
        where +
        (p > 0
          ? `${names[p - 1].toLowerCase()}.${plain.checked ? ' Everything that is not this phase is dimmed.' : ''}`
          : p
            ? 'outside the EDS map, so only the backscatter image is here.'
            : 'no phase assigned. Either the map’s printed legend covers it or it is a fourth phase, 0.06% of the area.');
    };
    const move = (to: Pt) => {
      probe = { x: clamp(to.x, 0, frame.w), y: clamp(to.y, 0, frame.h) };
      pin.hidden = false;
      pin.style.left = `${(probe.x / frame.w) * 100}%`;
      pin.style.top = `${(probe.y / frame.h) * 100}%`;
      mark(phaseAt(probe));
      label(probe);
    };
    const at = (e: MouseEvent): Pt => {
      const r = stage.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * frame.w, y: ((e.clientY - r.top) / r.height) * frame.h };
    };

    stage.addEventListener('pointerenter', load, { once: true });
    let held = false, dragged = false;
    stage.addEventListener('pointermove', (e) => {
      if (held || e.pointerType !== 'mouse' || !grid) return;
      label(at(e));
    });
    stage.addEventListener('pointerleave', () => grid && label(probe));
    stage.addEventListener('click', async (e) => {
      if (dragged) return void (dragged = false);
      if ((e.target as Element).closest('.pin')) return;
      const to = at(e);
      await load();
      move(to);
      announce();
    });

    pin.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      held = true;
      pin.setPointerCapture(e.pointerId);
    });
    pin.addEventListener('pointermove', (e) => {
      if (!held) return;
      dragged = true;
      move(at(e));
    });
    const drop = () => {
      if (!held) return;
      held = false;
      if (dragged) announce();
      setTimeout(() => (dragged = false));
    };
    pin.addEventListener('pointerup', drop);
    pin.addEventListener('pointercancel', drop);
    pin.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d || !probe) return;
      e.preventDefault();
      const step = e.shiftKey ? 0.2 : 1.5;
      move({ x: probe.x + d[0] * step, y: probe.y + d[1] * step });
      announce();
    });

    // The other way round: pick a material and see where it is.
    cards.forEach((c, i) =>
      c.querySelector('button')!.addEventListener('click', async () => {
        await load();
        const on = found !== i + 1;
        probe = null;
        pin.hidden = true;
        label(null);
        mark(on ? i + 1 : 0);
        if (on) {
          plain.checked = true;
          stage.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
        say.textContent = on ? `Only ${names[i].toLowerCase()} is lit: ${c.querySelector('p')!.textContent!.match(/[\d.]+%/)![0]} of the map.` : hint;
      }),
    );
  }
}
if (!customElements.get('die-probe')) customElements.define('die-probe', DieProbe);
