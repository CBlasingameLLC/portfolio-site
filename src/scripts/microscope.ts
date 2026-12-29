import { notch, spring } from './spring';

type Pt = [number, number];
interface Field {
  mag: number;
  um: number;
  a: Pt;
  b: Pt;
  caption: string;
  loupe: string;
}

/** Lengths read as an engineer would write them: 92.5 µm, 1.11 µm, 627 nm. */
export const length = (um: number) =>
  um >= 9.995 ? `${um.toFixed(1)} µm` : um >= 0.9995 ? `${um.toFixed(2)} µm` : `${Math.round(um * 1000)} nm`;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

class DieScope extends HTMLElement {
  private ready = false;

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const W = Number(this.dataset.w), H = Number(this.dataset.h);
    const fields: Field[] = JSON.parse(this.dataset.fields!);
    const q = <T extends Element>(s: string) => this.querySelector<T>(s)!;
    const stage = q<HTMLElement>('.stage');
    let now = 0; // field under the index mark

    const measure = this.measure(stage, W, H, () => fields[now]);

    // ---- Magnification ring -------------------------------------------------------------------------------------
    const ring = q<HTMLElement>('.mag'), rim = q<SVGElement>('.rim'), cap = q<HTMLElement>('.cap');
    const readout = q<HTMLElement>('.now'), width = q<HTMLElement>('.span b');
    const views = [...this.querySelectorAll<HTMLElement>('.field')], labels = [...rim.querySelectorAll('text')];
    const DEC = Number(this.dataset.dec), R = Number(this.dataset.r), last = fields.length - 1;
    const logs = fields.map((f) => Math.log10(f.mag));
    /** Ring position (0 = first field, 1 = second …) to log magnification and back. */
    const logAt = (p: number) => {
      const i = clamp(Math.floor(p), 0, last - 1);
      return logs[i] + (p - i) * (logs[i + 1] - logs[i]);
    };
    const posAt = (x: number) => {
      let i = 0;
      while (i < last - 1 && x > logs[i + 1]) i++;
      return i + (x - logs[i]) / (logs[i + 1] - logs[i]);
    };

    let near = 0;
    const turn = spring(0, (p) => {
      const x = logAt(p), mag = 10 ** x, still = Math.abs(p - Math.round(p)) < 0.004;
      labels.forEach((l, i) => (l.style.opacity = Math.abs(((logs[i] - x) * DEC) / R) > 0.23 ? '0' : '')); // before the edge cuts it
      rim.style.setProperty('--turn', `${(-(x - logs[0]) * DEC) / R}rad`);
      readout.textContent = `${(still ? fields[clamp(Math.round(p), 0, last)].mag : Number(mag.toPrecision(3))).toLocaleString('en-US')}×`;
      width.textContent = still ? `${fields[clamp(Math.round(p), 0, last)].um} µm` : length((fields[0].um * fields[0].mag) / mag);
      stage.toggleAttribute('data-turning', !still);
      const lo = clamp(still ? Math.round(p) : Math.floor(p), 0, last), hi = still ? -1 : lo + 1;
      views.forEach((v, i) => {
        v.hidden = i !== lo && i !== hi;
        // Both fields are drawn at the same µm per pixel, whatever the ring reads.
        v.style.transform = still ? '' : `scale(${mag / fields[i].mag})`;
        v.style.opacity = i === hi ? String(Math.min(1, (p - lo) * 6)) : '';
      });
      cap.textContent = fields[clamp(Math.round(p), 0, last)].caption;
      const n = Math.abs(p - Math.round(p)) < 0.3 ? clamp(Math.round(p), 0, last) : -1;
      if (n !== near) {
        near = n;
        labels.forEach((l, i) => l.toggleAttribute('data-near', i === n));
        if (turn.held && n >= 0) navigator.vibrate?.(4);
      }
      if (still && now !== Math.round(p)) {
        now = clamp(Math.round(p), 0, last);
        measure.reset();
      }
    });
    labels[0].toggleAttribute('data-near', true);

    let aim = 0;
    const go = (i: number) => {
      aim = clamp(i, 0, last);
      const f = fields[aim];
      ring.setAttribute('aria-valuenow', String(aim + 1));
      ring.setAttribute('aria-valuetext', `${f.mag.toLocaleString('en-US')}×, field ${f.um} µm wide`);
      turn.to(aim);
    };
    // The other fields load the first time someone reaches for the ring.
    const load = () => views.forEach((v) => (v.querySelector('img')!.loading = 'eager'));
    for (const e of ['pointerenter', 'pointerdown', 'focus']) ring.addEventListener(e, load, { once: true });

    let drag: { id: number; from: number; start: number; moved: number; at: number; v: number; t: number } | null = null;
    ring.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, from: e.clientX, start: logAt(turn.pos), moved: 0, at: e.clientX, v: 0, t: e.timeStamp };
      ring.setPointerCapture(e.pointerId);
    });
    ring.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.v = 0.7 * drag.v + 0.3 * ((e.clientX - drag.at) / Math.max(1, e.timeStamp - drag.t));
      drag.at = e.clientX;
      drag.t = e.timeStamp;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.from));
      if (drag.moved < 5) return;
      ring.toggleAttribute('data-drag', true);
      turn.held = true;
      turn.to(notch(clamp(posAt(drag.start - (e.clientX - drag.from) / DEC), 0, last)));
    });
    const drop = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      turn.held = false;
      ring.toggleAttribute('data-drag', false);
      if (e.type === 'pointercancel') return go(aim);
      if (d.moved < 5) {
        // A click turns the ring to the detent nearest the pointer.
        const r = ring.getBoundingClientRect(), x = d.start + (e.clientX - r.left - r.width / 2) / DEC;
        return go(Math.round(posAt(x)));
      }
      const flick = e.timeStamp - d.t < 80 ? d.v * 130 : 0;
      go(Math.round(posAt(d.start - (d.at - d.from + flick) / DEC)));
    };
    ring.addEventListener('pointerup', drop);
    ring.addEventListener('pointercancel', drop);
    let wheel = 0, hold = 0;
    ring.addEventListener('wheel', (e) => {
      const d = e.deltaY || e.deltaX;
      if (aim + Math.sign(d) < 0 || aim + Math.sign(d) > last) return; // at either end the page scrolls on
      e.preventDefault();
      load();
      if (e.timeStamp < hold) return;
      wheel += d;
      if (Math.abs(wheel) < 50) return;
      go(aim + Math.sign(wheel));
      wheel = 0;
      hold = e.timeStamp + 320;
    }, { passive: false });
    ring.addEventListener('keydown', (e) => {
      const to = { ArrowRight: aim + 1, ArrowUp: aim + 1, ArrowLeft: aim - 1, ArrowDown: aim - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      go(to);
    });
  }

  /** The dimension tool. Works in image pixels and reads out in the current field's scale. */
  private measure(stage: HTMLElement, W: number, H: number, field: () => Field) {
    const q = <T extends Element>(s: string) => this.querySelector<T>(s)!;
    const out = q<HTMLOutputElement>('output'), xy = q<HTMLElement>('.xy');
    const hair = q<SVGPathElement>('.hair'), line = q<SVGPathElement>('.line'), loupe = q<HTMLElement>('.loupe');
    const ends = { a: q<HTMLElement>('[data-end=a]'), b: q<HTMLElement>('[data-end=b]') };
    let pt = field(); // each field remembers its own line
    let pending = false; // first point placed, second follows the pointer
    let press: Pt | null = null;
    let skipClick = false;
    const scale = () => pt.um / W;
    const busy = () => stage.hasAttribute('data-turning');

    const at = (e: PointerEvent | MouseEvent): Pt => {
      const r = stage.getBoundingClientRect();
      return [clamp(((e.clientX - r.left) / r.width) * W, 0, W), clamp(((e.clientY - r.top) / r.height) * H, 0, H)];
    };
    const place = (el: HTMLElement, [x, y]: Pt) => {
      el.style.left = `${(x / W) * 100}%`;
      el.style.top = `${(y / H) * 100}%`;
    };
    const draw = () => {
      const [x, y] = pt.a, [u, v] = pt.b;
      line.setAttribute('d', `M${x} ${y}L${u} ${v}`);
      place(ends.a, pt.a);
      place(ends.b, pt.b);
      out.textContent = length(Math.hypot(u - x, v - y) * scale());
      place(out, [clamp((x + u) / 2, W * 0.1, W * 0.9), clamp((y + v) / 2 + 48, H * 0.05, H * 0.95)]);
    };

    stage.addEventListener('pointermove', (e) => {
      if (busy()) return;
      const p = at(e);
      if (press && !pending && Math.hypot(p[0] - press[0], p[1] - press[1]) > 12) {
        pt.a = press;
        pending = true;
      }
      if (pending) {
        pt.b = p;
        draw();
      }
      if (e.pointerType !== 'mouse') return;
      const digits = pt.um > 100 ? 1 : 2;
      xy.textContent = `x ${(p[0] * scale()).toFixed(digits)}  y ${(p[1] * scale()).toFixed(digits)} µm`;
      hair.setAttribute('d', `M0 ${p[1]}H${W}M${p[0]} 0V${H}`);
      const url = `url("${pt.loupe}")`;
      if (loupe.style.backgroundImage !== url) loupe.style.backgroundImage = url;
      stage.toggleAttribute('data-on', true);
      const zoom = stage.clientWidth * 2.6, half = loupe.clientWidth / 2;
      loupe.style.backgroundSize = `${zoom}px auto`;
      loupe.style.backgroundPosition = `${half - (p[0] / W) * zoom}px ${half - (p[1] / W) * zoom}px`;
      loupe.dataset.side = p[0] > W * 0.7 && p[1] > H * 0.55 ? 'left' : 'right';
    });
    stage.addEventListener('pointerleave', () => {
      stage.toggleAttribute('data-on', false);
      hair.removeAttribute('d');
      xy.textContent = '';
    });
    // Mouse: press, drag and release draws a line. Click, click works for mouse and touch.
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0 && !pending && !(e.target as Element).closest('.end')) press = at(e);
    });
    stage.addEventListener('pointerup', () => {
      if (press && pending) {
        pending = false;
        skipClick = true;
      }
      press = null;
    });
    stage.addEventListener('click', (e) => {
      if (skipClick) return void (skipClick = false);
      if (busy() || ((e.target as Element).closest('.end') && !pending)) return;
      pt.b = at(e);
      if (!pending) pt.a = pt.b;
      pending = !pending;
      draw();
    });

    for (const key of ['a', 'b'] as const) {
      const el = ends[key];
      let held = false;
      el.addEventListener('pointerdown', (e) => {
        if (pending) return;
        held = true;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (!held) return;
        pt[key] = at(e);
        draw();
      });
      const drop = () => {
        if (held) skipClick = true;
        held = false;
        setTimeout(() => (skipClick = false));
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
      el.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 1 : 8;
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        pt[key] = [clamp(pt[key][0] + d[0] * step, 0, W), clamp(pt[key][1] + d[1] * step, 0, H)];
        draw();
      });
    }

    return {
      /** Called when another field comes to rest under the mark. */
      reset() {
        pt = field();
        pending = false;
        press = null;
        draw();
      },
    };
  }
}
if (!customElements.get('die-scope')) customElements.define('die-scope', DieScope);
