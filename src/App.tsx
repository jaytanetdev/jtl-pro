import { useEffect, useRef } from 'react';
import { ChevronDown, Zap, Monitor, Battery, Cpu, Camera, Wifi } from 'lucide-react';

// ─── Math helpers (no state → no re-renders during scroll) ────────────────────

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Map v from [a,b] → [c,d], clamped */
const r = (v: number, a: number, b: number, c: number, d: number) =>
  lerp(c, d, clamp((v - a) / (b - a), 0, 1));

function sectionProgress(el: HTMLElement | null): number {
  if (!el) return 0;
  const top = el.getBoundingClientRect().top;
  const scrolled = -top;
  const total = el.offsetHeight - window.innerHeight;
  return clamp(scrolled / total, 0, 1);
}

function set(id: string, prop: string, val: string) {
  const el = document.getElementById(id);
  if (el) (el.style as Record<string, string>)[prop] = val;
}
function setProp(id: string, prop: string, val: string) {
  document.getElementById(id)?.style.setProperty(prop, val);
}

// ─── Laptop CSS mockup ────────────────────────────────────────────────────────

function Laptop() {
  return (
    /* brightness wrapper — filter and transform must NOT be on the same element
       in headless Chrome or preserve-3d/transform gets silently discarded     */
    <div id="laptop-brightness" style={{ filter: 'brightness(0.55)', opacity: 1, transition: 'none' }}>
    <div
      id="laptop-3d"
      style={{
        width: 680,
        maxWidth: '90vw',
        transform: 'rotateX(28deg) rotateY(-4deg) translateY(80px) scale(0.88)',
        willChange: 'transform',
        transition: 'none',
      }}
    >
      {/* ── Screen assembly ── */}
      <div
        style={{
          background: 'linear-gradient(145deg, #c8c4bc 0%, #b0ada6 50%, #9a9790 100%)',
          borderRadius: 16,
          padding: '14px 14px 8px',
          boxShadow:
            '0 0 0 1px rgba(255,255,255,0.5), 0 0 0 2px rgba(0,0,0,0.2), 0 60px 100px rgba(0,0,0,0.9), 0 0 80px rgba(100,180,255,0.08)',
          position: 'relative',
        }}
      >
        {/* Webcam dot */}
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#1c1c1e',
            border: '1.5px solid #333',
            margin: '0 auto 8px',
          }}
        />
        {/* Screen glass */}
        <div
          id="laptop-screen"
          style={{
            height: 390,
            background: '#000',
            borderRadius: 6,
            overflow: 'hidden',
            position: 'relative',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
          }}
        >
          {/* Screen glow / content – driven by scroll */}
          <div
            id="screen-glow"
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0,
              background:
                'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,113,227,0.35) 0%, transparent 70%)',
              transition: 'none',
            }}
          />

          {/* Screen content layers */}
          <div
            id="sc-desktop"
            style={{
              position: 'absolute', inset: 0, opacity: 0,
              display: 'flex', flexDirection: 'column',
              background: 'linear-gradient(160deg, #071020 0%, #000 100%)',
            }}
          >
            {/* Fake menu bar */}
            <div style={{ height: 24, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', paddingInline: 12, gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff5f57' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#febc2e' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#28c840' }} />
              <div style={{ flex: 1, textAlign: 'center', fontSize: 10, color: '#86868b', letterSpacing: 0.3 }}>JTL Pro</div>
              <div style={{ fontSize: 10, color: '#86868b' }}>9:41</div>
            </div>
            {/* Content area */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: '#f5f5f7' }}>JTL Pro</div>
              <div style={{ fontSize: 11, color: '#86868b', letterSpacing: 1 }}>APEX SILICON</div>
              <div style={{
                marginTop: 8,
                width: 60, height: 60,
                background: 'linear-gradient(135deg, #0071e3, #00d4ff)',
                borderRadius: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 30px rgba(0,113,227,0.6)',
              }}>
                <Zap size={28} color="#fff" />
              </div>
            </div>
          </div>

          <div
            id="sc-perf"
            style={{ position: 'absolute', inset: 0, opacity: 0, background: '#050a10', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 28px', gap: 14 }}
          >
            <div style={{ fontSize: 11, color: '#0071e3', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>Performance</div>
            {[
              { label: 'CPU Render', pct: 92, color: '#0071e3' },
              { label: 'GPU Compute', pct: 78, color: '#30d158' },
              { label: 'Neural Engine', pct: 100, color: '#ff9f0a' },
              { label: 'Memory BW', pct: 85, color: '#bf5af2' },
            ].map(({ label, pct, color }) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#86868b' }}>
                  <span>{label}</span><span style={{ color }}>{pct}%</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2, boxShadow: `0 0 8px ${color}` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hinge shadow ── */}
      <div style={{ height: 4, background: 'linear-gradient(to bottom, #111, transparent)', margin: '0 20px' }} />

      {/* ── Base / keyboard ── */}
      <div
        style={{
          background: 'linear-gradient(180deg, #b8b5ae 0%, #a8a5a0 100%)',
          borderRadius: '0 0 12px 12px',
          padding: '10px 18px 14px',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.35), 0 20px 40px rgba(0,0,0,0.8)',
        }}
      >
        {/* Keyboard rows */}
        {[4, 13, 13, 11].map((keys, row) => (
          <div key={row} style={{ display: 'flex', gap: 3, justifyContent: 'center', marginBottom: 3 }}>
            {Array.from({ length: keys }).map((_, i) => (
              <div
                key={i}
                style={{
                  flex: row === 0 ? '1' : undefined,
                  width: row === 0 ? undefined : 36,
                  height: 28,
                  background: 'linear-gradient(180deg, #ccc9c2, #b8b5ae)',
                  borderRadius: 4,
                  border: '1px solid rgba(0,0,0,0.15)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.4)',
                }}
              />
            ))}
          </div>
        ))}
        {/* Space bar */}
        <div style={{ display: 'flex', gap: 3, marginTop: 3 }}>
          <div style={{ flex: 1, height: 28, background: 'linear-gradient(180deg, #ccc9c2, #b8b5ae)', borderRadius: 4, border: '1px solid rgba(0,0,0,0.15)', boxShadow: '0 2px 4px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.4)' }} />
        </div>
        {/* Trackpad */}
        <div
          style={{
            margin: '10px auto 0',
            width: '40%',
            height: 70,
            background: 'linear-gradient(180deg, #b0ada6, #a8a5a0)',
            borderRadius: 8,
            border: '1px solid rgba(0,0,0,0.12)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
          }}
        />
      </div>
    </div>
    </div>
  );
}

// ─── Chip graphic ─────────────────────────────────────────────────────────────

function ChipGraphic() {
  return (
    <div id="chip-graphic" style={{ position: 'relative', width: 200, height: 200, opacity: 0, transform: 'scale(0.5)' }}>
      {/* Outer ring spinning */}
      <div style={{
        position: 'absolute', inset: -24,
        border: '1px solid rgba(0,113,227,0.3)',
        borderRadius: '50%',
        animation: 'spin-slow 12s linear infinite',
        borderTopColor: 'rgba(0,113,227,0.8)',
      }} />
      <div style={{
        position: 'absolute', inset: -8,
        border: '1px solid rgba(0,113,227,0.15)',
        borderRadius: '50%',
        animation: 'spin-slow 8s linear infinite reverse',
        borderBottomColor: 'rgba(48,209,88,0.6)',
      }} />
      {/* Chip body */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg, #1c1c1e 0%, #0a0a0f 50%, #1c1c1e 100%)',
        borderRadius: 24,
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 0 60px rgba(0,113,227,0.4), 0 0 120px rgba(0,113,227,0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
      }}>
        <div style={{ fontSize: 11, color: '#0071e3', letterSpacing: 2, textTransform: 'uppercase' }}>JTL</div>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.04em', color: '#f5f5f7', lineHeight: 1 }}>Apex</div>
        <div style={{ fontSize: 9, color: '#86868b', letterSpacing: 1 }}>4nm · 40-core</div>
      </div>
      {/* Connection pins */}
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const x = 100 + Math.cos(angle) * 108;
        const y = 100 + Math.sin(angle) * 108;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: x - 3, top: y - 3,
            width: 6, height: 6,
            borderRadius: '50%',
            background: i % 2 === 0 ? '#0071e3' : '#30d158',
            boxShadow: `0 0 10px ${i % 2 === 0 ? '#0071e3' : '#30d158'}`,
          }} />
        );
      })}
    </div>
  );
}

// ─── Spec card ────────────────────────────────────────────────────────────────

function SpecCard({ id, icon, label, value, unit, color = '#0071e3' }: {
  id: string; icon: React.ReactNode; label: string; value: string; unit: string; color?: string;
}) {
  return (
    <div
      id={id}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20,
        padding: '32px 28px',
        display: 'flex', flexDirection: 'column', gap: 16,
        opacity: 0,
        transform: 'translateY(40px)',
        transition: 'none',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div style={{ color, display: 'flex', alignItems: 'center', gap: 8 }}>
        {icon}
        <span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, color: '#86868b' }}>{label}</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: '-0.04em', color: '#f5f5f7', lineHeight: 1 }}>
        {value}
        <span style={{ fontSize: 20, fontWeight: 400, color: '#86868b', marginLeft: 6 }}>{unit}</span>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const revealRef = useRef<HTMLElement>(null);
  const chipRef = useRef<HTMLElement>(null);
  const displayRef = useRef<HTMLElement>(null);
  const specsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;

    function update() {
      // ── REVEAL SECTION ──────────────────────────────────────────────────────
      const rp = sectionProgress(revealRef.current);

      // Laptop 3D transform (transform-only element — no filter here)
      const laptop = document.getElementById('laptop-3d');
      if (laptop) {
        const rx = r(rp, 0,    0.3,  28,   0);
        const ry = r(rp, 0.3,  0.65, -4,  -14);
        const ty = r(rp, 0,    0.25, 80,   0);
        const sc = r(rp, 0,    0.25, 0.88, 1);
        laptop.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${ty}px) scale(${sc})`;
      }
      // Brightness + fade on separate wrapper (filter must not be on transform element)
      const laptopWrap = document.getElementById('laptop-brightness');
      if (laptopWrap) {
        const br   = r(rp, 0,    0.25, 0.45, 1);
        const fade = r(rp, 0.82, 0.95, 1, 0);
        laptopWrap.style.filter  = `brightness(${br})`;
        laptopWrap.style.opacity = String(fade);
      }

      // Screen glow on
      set('screen-glow', 'opacity', String(r(rp, 0.2, 0.5, 0, 1)));

      // Desktop scene vs performance scene
      const deskOp = r(rp, 0.2, 0.45, 0, 1) * (1 - r(rp, 0.55, 0.7, 0, 1));
      const perfOp = r(rp, 0.55, 0.72, 0, 1) * (1 - r(rp, 0.82, 0.93, 0, 1));
      set('sc-desktop', 'opacity', String(deskOp));
      set('sc-perf',    'opacity', String(perfOp));

      // Floating chapter text overlays
      const showT = (id: string, show: number, hide: number) => {
        const op = clamp(r(rp, show, show + 0.08, 0, 1) - r(rp, hide, hide + 0.06, 0, 1), 0, 1);
        const ty = r(rp, show, show + 0.1, 30, 0);
        const el = document.getElementById(id);
        if (el) { el.style.opacity = String(op); el.style.transform = `translateY(${ty}px)`; }
      };
      showT('rt-thin',      0.05, 0.24);
      showT('rt-super',     0.3,  0.52);
      showT('rt-different', 0.62, 0.82);

      // bg overlay color transition
      const bgEl = document.getElementById('reveal-bg');
      if (bgEl) {
        const blue = r(rp, 0.25, 0.55, 0, 0.07);
        bgEl.style.background = `radial-gradient(ellipse 80% 70% at 50% 60%, rgba(0,113,227,${blue}) 0%, transparent 70%)`;
      }

      // ── CHIP SECTION ────────────────────────────────────────────────────────
      const cp = sectionProgress(chipRef.current);

      const chip = document.getElementById('chip-graphic');
      if (chip) {
        chip.style.opacity   = String(r(cp, 0, 0.25, 0, 1) * (1 - r(cp, 0.82, 0.95, 0, 1)));
        chip.style.transform = `scale(${r(cp, 0, 0.3, 0.4, 1.15)})`;
      }

      // Chip stats
      const cs = (id: string, show: number) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.style.opacity   = String(r(cp, show, show + 0.12, 0, 1));
        el.style.transform = `translateY(${r(cp, show, show + 0.14, 20, 0)}px)`;
      };
      cs('chip-h1',   0.28);
      cs('chip-h2',   0.35);
      cs('chip-stat1',0.4);
      cs('chip-stat2',0.46);
      cs('chip-stat3',0.52);

      // Perf bar
      const barEl = document.getElementById('chip-bar');
      if (barEl) {
        const w = r(cp, 0.42, 0.75, 0, 100);
        barEl.style.width = `${w}%`;
      }

      // ── DISPLAY SECTION ─────────────────────────────────────────────────────
      const dp = sectionProgress(displayRef.current);

      const dFrame = document.getElementById('disp-frame');
      if (dFrame) {
        const sc = r(dp, 0, 0.35, 0.75, 1);
        const op = r(dp, 0, 0.2,  0, 1) * (1 - r(dp, 0.85, 0.98, 0, 1));
        dFrame.style.transform = `scale(${sc})`;
        dFrame.style.opacity   = String(op);
      }

      const dBr = r(dp, 0.1, 0.45, 0.15, 1);
      set('disp-screen', 'filter', `brightness(${dBr})`);

      const showD = (id: string, t: number) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.style.opacity   = String(r(dp, t, t + 0.12, 0, 1));
        el.style.transform = `translateY(${r(dp, t, t + 0.15, 24, 0)}px)`;
      };
      showD('disp-t1', 0.32);
      showD('disp-t2', 0.42);
      showD('disp-chip-row', 0.52);

      // ── SPECS SECTION ────────────────────────────────────────────────────────
      const sp = sectionProgress(specsRef.current);
      ['spec-0','spec-1','spec-2','spec-3','spec-4','spec-5'].forEach((id, i) => {
        const t = 0.05 + i * 0.1;
        const el = document.getElementById(id);
        if (el) {
          el.style.opacity   = String(r(sp, t, t + 0.15, 0, 1));
          el.style.transform = `translateY(${r(sp, t, t + 0.18, 40, 0)}px)`;
        }
      });
    }

    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // ── Floating overlay text factory ──
  const overlay = (id: string, children: React.ReactNode) => (
    <div
      id={id}
      style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%) translateY(30px)',
        textAlign: 'center', zIndex: 20, width: '80%',
        opacity: 0, pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );

  return (
    <div style={{ background: '#000', color: '#f5f5f7' }}>

      {/* ── NAV ─────────────────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 48,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingInline: 32,
      }}>
        <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>JTL</span>
        <div style={{ display: 'flex', gap: 28, fontSize: 13, color: '#86868b' }}>
          {['Pro', 'Specs', 'Compare', 'Gallery'].map(t => (
            <a key={t} href="#" style={{ transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#f5f5f7')}
              onMouseLeave={e => (e.currentTarget.style.color = '#86868b')}
            >{t}</a>
          ))}
        </div>
        <button style={{
          fontSize: 13, fontWeight: 500,
          background: '#0071e3', color: '#fff',
          padding: '7px 18px', borderRadius: 980,
          border: 'none', letterSpacing: '-0.01em',
          transition: 'background 0.2s',
        }}
          onMouseEnter={e => (e.currentTarget.style.background = '#0077ed')}
          onMouseLeave={e => (e.currentTarget.style.background = '#0071e3')}
        >Buy</button>
      </nav>

      {/* ══ § 1 · HERO ══════════════════════════════════════════════════════════ */}
      <section style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,113,227,0.08) 0%, transparent 70%)',
        position: 'relative',
      }}>
        <p className="hero-tag" style={{ fontSize: 17, color: '#86868b', marginBottom: 20, letterSpacing: 0 }}>Introducing</p>
        <h1 className="hero-title" style={{
          fontSize: 'clamp(72px, 13vw, 180px)',
          fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.9,
          textAlign: 'center',
        }}>
          JTL Pro.
        </h1>
        <p className="hero-sub" style={{
          marginTop: 28,
          fontSize: 'clamp(18px, 2.2vw, 26px)',
          color: '#86868b',
          textAlign: 'center',
          maxWidth: 520,
          lineHeight: 1.5,
          letterSpacing: '-0.01em',
        }}>
          Impossibly thin. Incredibly powerful.<br />
          Built for those who refuse to compromise.
        </p>
        <div style={{ marginTop: 40, display: 'flex', gap: 12 }}>
          <button style={{
            fontSize: 17, fontWeight: 500,
            background: '#0071e3', color: '#fff',
            padding: '16px 32px', borderRadius: 980, border: 'none',
            letterSpacing: '-0.01em',
          }}>Learn more</button>
          <button style={{
            fontSize: 17, fontWeight: 500,
            background: 'transparent', color: '#0071e3',
            padding: '16px 32px', borderRadius: 980,
            border: '1.5px solid rgba(0,113,227,0.5)',
            letterSpacing: '-0.01em',
          }}>Buy — from $1,999</button>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 40,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          color: '#86868b', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase',
        }}>
          <span>Scroll</span>
          <ChevronDown size={18} className="hero-scroll" />
        </div>
      </section>

      {/* ══ § 2 · REVEAL (500vh) ════════════════════════════════════════════════ */}
      <section ref={revealRef} style={{ height: '500vh', position: 'relative' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          {/* Ambient glow */}
          <div id="reveal-bg" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />

          {/* Chapter overlays */}
          {overlay('rt-thin',
            <>
              <h2 style={{ fontSize: 'clamp(40px,7vw,88px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
                Thin beyond belief.
              </h2>
              <p style={{ fontSize: 19, color: '#86868b', marginTop: 16, letterSpacing: '-0.01em' }}>
                At 11mm, it redefines what a pro laptop can be.
              </p>
            </>
          )}
          {overlay('rt-super',
            <>
              <h2 style={{ fontSize: 'clamp(40px,7vw,88px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
                Supercharged.
              </h2>
              <p style={{ fontSize: 19, color: '#86868b', marginTop: 16, letterSpacing: '-0.01em' }}>
                Apex Silicon. The fastest chip we've ever built.
              </p>
            </>
          )}
          {overlay('rt-different',
            <>
              <h2 style={{ fontSize: 'clamp(40px,7vw,88px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
                Built different.
              </h2>
              <p style={{ fontSize: 19, color: '#86868b', marginTop: 16, letterSpacing: '-0.01em' }}>
                Every detail, engineered to perfection.
              </p>
            </>
          )}

          {/* The Laptop */}
          <div style={{ perspective: 1400, perspectiveOrigin: '50% 45%', position: 'relative' }}>
            {/* Ground glow */}
            <div style={{
              position: 'absolute', bottom: -40, left: '50%', transform: 'translateX(-50%)',
              width: '70%', height: 60,
              background: 'radial-gradient(ellipse, rgba(100,160,255,0.18) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />
            <Laptop />
          </div>
        </div>
      </section>

      {/* ══ § 3 · CHIP (400vh) ══════════════════════════════════════════════════ */}
      <section ref={chipRef} style={{ height: '400vh', position: 'relative', background: '#000' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          <div id="chip-glow-bg" style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,113,227,0.12) 0%, transparent 70%)',
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 80, flexWrap: 'wrap', justifyContent: 'center', padding: 24 }}>

            <ChipGraphic />

            <div style={{ maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div id="chip-h1" style={{ opacity: 0 }}>
                <p style={{ fontSize: 13, color: '#0071e3', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>JTL Apex Silicon</p>
                <h2 style={{ fontSize: 'clamp(36px,5vw,64px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, color: '#f5f5f7' }}>
                  The most powerful chip<br />we've ever built.
                </h2>
              </div>

              <p id="chip-h2" style={{ fontSize: 17, color: '#86868b', lineHeight: 1.6, letterSpacing: '-0.01em', opacity: 0 }}>
                40‑core CPU. 60‑core GPU. 32‑core Neural Engine.<br />
                Up to 192GB unified memory at 800GB/s.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { id: 'chip-stat1', label: 'Faster than Intel Core i9', val: '4×', color: '#0071e3' },
                  { id: 'chip-stat2', label: 'Better GPU performance', val: '2×', color: '#30d158' },
                  { id: 'chip-stat3', label: 'More power-efficient', val: '60%', color: '#ff9f0a' },
                ].map(({ id, label, val, color }) => (
                  <div key={id} id={id} style={{ opacity: 0, display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{
                      fontSize: 28, fontWeight: 800, letterSpacing: '-0.04em',
                      color, minWidth: 64, textAlign: 'right',
                    }}>{val}</div>
                    <div style={{ fontSize: 14, color: '#86868b', letterSpacing: '-0.01em' }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Perf bar */}
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 12, color: '#86868b', marginBottom: 6, letterSpacing: 0.5 }}>
                  JTL Apex vs. Previous Gen
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                  <div id="chip-bar" style={{ height: '100%', width: 0, background: 'linear-gradient(to right, #0071e3, #00d4ff)', borderRadius: 3, transition: 'none', boxShadow: '0 0 12px rgba(0,113,227,0.6)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#4d4d4d', marginTop: 4 }}>
                  <span>Previous</span><span style={{ color: '#0071e3' }}>Apex (+2.8×)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ § 4 · DISPLAY (350vh) ═══════════════════════════════════════════════ */}
      <section ref={displayRef} style={{ height: '350vh', position: 'relative', background: '#000' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
          gap: 40,
        }}>
          {/* Screen frame */}
          <div id="disp-frame" style={{ opacity: 0, transform: 'scale(0.75)', transition: 'none' }}>
            <div style={{
              width: 'min(700px, 85vw)', height: 'min(440px, 53vw)',
              background: '#1c1c1e',
              borderRadius: 16,
              padding: '12px 12px 8px',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 40px 80px rgba(0,0,0,0.8)',
            }}>
              <div style={{ height: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2c2c2e' }} />
              </div>
              <div
                id="disp-screen"
                style={{
                  marginTop: 6,
                  height: 'calc(100% - 22px)',
                  background: `
                    radial-gradient(ellipse 70% 60% at 30% 40%, rgba(0,212,255,0.15) 0%, transparent 60%),
                    radial-gradient(ellipse 50% 50% at 70% 60%, rgba(0,113,227,0.12) 0%, transparent 60%),
                    radial-gradient(ellipse 40% 40% at 50% 80%, rgba(191,90,242,0.1) 0%, transparent 60%),
                    linear-gradient(160deg, #060a12 0%, #000 100%)
                  `,
                  borderRadius: 6,
                  filter: 'brightness(0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <div style={{ textAlign: 'center', color: '#f5f5f7' }}>
                  <div style={{ fontSize: 11, color: '#0071e3', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Liquid Retina XDR</div>
                  <div style={{ fontSize: 'clamp(20px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-0.04em' }}>
                    1,000,000:1<br />contrast ratio
                  </div>
                  <div style={{ fontSize: 14, color: '#86868b', marginTop: 10 }}>16.2-inch · 3456 × 2234 · 1 billion colors</div>
                </div>
              </div>
            </div>
          </div>

          {/* Caption text */}
          <div style={{ textAlign: 'center', maxWidth: 600 }}>
            <p id="disp-t1" style={{ fontSize: 'clamp(28px,4.5vw,56px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.05, opacity: 0 }}>
              A display that's<br />jaw-droppingly vivid.
            </p>
            <p id="disp-t2" style={{ fontSize: 17, color: '#86868b', marginTop: 14, letterSpacing: '-0.01em', lineHeight: 1.6, opacity: 0 }}>
              ProMotion 120Hz. HDR10. Dolby Vision. True Tone.<br />
              Every pixel, every moment — breathtaking.
            </p>
            {/* Display spec pills */}
            <div id="disp-chip-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 20, opacity: 0 }}>
              {['3456 × 2234', '120Hz ProMotion', '1600 nits peak', 'P3 wide color', 'True Tone', 'HDR10'].map(s => (
                <span key={s} style={{
                  fontSize: 13, color: '#86868b',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 980, padding: '6px 14px',
                  letterSpacing: 0,
                }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ § 5 · SPEC GRID (300vh) ═════════════════════════════════════════════ */}
      <section ref={specsRef} style={{ height: '300vh', position: 'relative', background: '#000' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', padding: '48px 24px',
        }}>
          <h2 style={{
            fontSize: 'clamp(32px, 5vw, 64px)', fontWeight: 800,
            letterSpacing: '-0.04em', marginBottom: 48, textAlign: 'center',
          }}>
            Every spec, extraordinary.
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16, width: '100%', maxWidth: 1000,
          }}>
            <SpecCard id="spec-0" icon={<Cpu size={18} />}    label="CPU Cores" value="40" unit="cores" color="#0071e3" />
            <SpecCard id="spec-1" icon={<Zap size={18} />}    label="Memory BW" value="800" unit="GB/s" color="#30d158" />
            <SpecCard id="spec-2" icon={<Battery size={18} />} label="Battery" value="22" unit="hrs" color="#ff9f0a" />
            <SpecCard id="spec-3" icon={<Monitor size={18} />} label="Display" value="1M" unit=":1" color="#bf5af2" />
            <SpecCard id="spec-4" icon={<Camera size={18} />}  label="Webcam" value="12" unit="MP" color="#ff375f" />
            <SpecCard id="spec-5" icon={<Wifi size={18} />}    label="Wi‑Fi" value="7" unit="gen" color="#64d2ff" />
          </div>
        </div>
      </section>

      {/* ══ § 6 · CTA ═══════════════════════════════════════════════════════════ */}
      <section style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: `
          radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,113,227,0.15) 0%, transparent 65%),
          #000
        `,
        textAlign: 'center', padding: 24,
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}>
        <p style={{ fontSize: 17, color: '#86868b', marginBottom: 16, letterSpacing: 0 }}>Starting from</p>
        <h2 style={{
          fontSize: 'clamp(52px, 10vw, 120px)', fontWeight: 800,
          letterSpacing: '-0.04em', lineHeight: 0.9, color: '#f5f5f7',
        }}>
          JTL Pro.
        </h2>
        <p style={{ fontSize: 'clamp(20px, 3vw, 36px)', fontWeight: 300, color: '#86868b', marginTop: 16, letterSpacing: '-0.02em' }}>
          $1,999
        </p>
        <p style={{ fontSize: 15, color: '#6e6e73', maxWidth: 400, marginTop: 20, lineHeight: 1.6 }}>
          Free delivery. Free returns. And a free 90-day trial of JTL One+.
        </p>

        <div style={{ display: 'flex', gap: 12, marginTop: 40 }}>
          <button style={{
            fontSize: 17, fontWeight: 500,
            background: '#0071e3', color: '#fff',
            padding: '18px 40px', borderRadius: 980, border: 'none',
            letterSpacing: '-0.01em', transition: 'background 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.background = '#0077ed')}
            onMouseLeave={e => (e.currentTarget.style.background = '#0071e3')}
          >Buy now</button>
          <button style={{
            fontSize: 17, fontWeight: 500,
            background: 'transparent', color: '#0071e3',
            padding: '18px 40px', borderRadius: 980,
            border: '1.5px solid rgba(0,113,227,0.4)',
            letterSpacing: '-0.01em',
          }}>Compare</button>
        </div>

        {/* Footer tagline */}
        <div style={{ position: 'absolute', bottom: 40, fontSize: 12, color: '#424245', letterSpacing: 0.5 }}>
          JTL © 2025 · All Rights Reserved
        </div>
      </section>
    </div>
  );
}
