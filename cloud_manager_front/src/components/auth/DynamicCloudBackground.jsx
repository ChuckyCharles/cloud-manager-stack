import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaAws, FaCloud } from 'react-icons/fa';
import { VscAzure } from 'react-icons/vsc';
import {
  SiAlibabacloud,
  SiDigitalocean,
  SiGooglecloud,
  SiKubernetes,
  SiOpenstack,
  SiOracle,
  SiVmware,
} from 'react-icons/si';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const prefersReducedMotion = () => {
  try {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const randBetween = (min, max) => min + Math.random() * (max - min);

const createProviders = () => [
  // Icons are monochrome; we render them as white on a brand-colored neon node.
  { key: 'aws', label: 'AWS', Icon: FaAws, brandA: '#FF9900', brandB: '#232F3E' },
  { key: 'azure', label: 'Azure', Icon: VscAzure, brandA: '#0078D4', brandB: '#00BCF2' },
  { key: 'gcp', label: 'Google Cloud', Icon: SiGooglecloud, brandA: '#4285F4', brandB: '#34A853' },
  { key: 'oracle', label: 'Oracle Cloud', Icon: SiOracle, brandA: '#F80000', brandB: '#B30000' },
  { key: 'alibaba', label: 'Alibaba Cloud', Icon: SiAlibabacloud, brandA: '#FF6A00', brandB: '#FF9900' },
  { key: 'k8s', label: 'Kubernetes', Icon: SiKubernetes, brandA: '#326CE5', brandB: '#00A3FF' },
  { key: 'digitalocean', label: 'DigitalOcean', Icon: SiDigitalocean, brandA: '#0080FF', brandB: '#00B2FF' },
  { key: 'openstack', label: 'OpenStack', Icon: SiOpenstack, brandA: '#ED1944', brandB: '#FF3B6B' },
  { key: 'vmware', label: 'VMware', Icon: SiVmware, brandA: '#00A1E0', brandB: '#607078' },
  { key: 'cloud', label: 'Cloud', Icon: FaCloud, brandA: '#00FFF0', brandB: '#8400FF' },
];

const isInSafeZone = (x, y, w, h) => {
  // safe zone roughly matches the form area in the middle of the auth pages
  const left = w * 0.28;
  const right = w * 0.72;
  const top = h * 0.18;
  const bottom = h * 0.82;
  return x > left && x < right && y > top && y < bottom;
};

const makeParticle = (idx, provider, w, h) => {
  // a bit bigger than before, but not huge
  const size = Math.round(randBetween(38, 72));

  let x = randBetween(0, w);
  let y = randBetween(0, h);
  for (let i = 0; i < 40; i += 1) {
    if (!isInSafeZone(x, y, w, h)) break;
    x = randBetween(0, w);
    y = randBetween(0, h);
  }

  const speed = randBetween(14, 34);
  const angle = randBetween(0, Math.PI * 2);

  return {
    id: `${provider.key}-${idx}-${Date.now()}`,
    provider,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    rot: randBetween(0, 360),
    vr: randBetween(-6, 6),
    size,
    alpha: randBetween(0.45, 0.9),
  };
};

const DynamicCloudBackground = ({ density = 22 }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const lastTsRef = useRef(0);
  const lastUiTsRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const parallaxRef = useRef({ x: 0, y: 0 });
  const parallaxRafRef = useRef(null);
  const pendingParallaxRef = useRef({ x: 0, y: 0 });

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [, forceRender] = useState(0);

  const providers = useMemo(() => createProviders(), []);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion();
  }, []);

  useEffect(() => {
    parallaxRef.current = parallax;
  }, [parallax]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      setSize({ w, h });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    // initialize particle system once we know container size
    if (!size.w || !size.h) return;

    const count = clamp(density, 10, 40);
    const list = Array.from({ length: count }, (_, i) => {
      const provider = providers[i % providers.length];
      return makeParticle(i, provider, size.w, size.h);
    });

    particlesRef.current = list;
    forceRender((t) => t + 1);
  }, [density, providers, size.w, size.h]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width; // 0..1
      const py = (e.clientY - rect.top) / rect.height; // 0..1

      // map to -1..1 range
      const x = (px - 0.5) * 2;
      const y = (py - 0.5) * 2;

      pendingParallaxRef.current = { x, y };
      if (parallaxRafRef.current) return;
      parallaxRafRef.current = window.requestAnimationFrame(() => {
        parallaxRafRef.current = null;
        setParallax(pendingParallaxRef.current);
      });
    };

    const handleLeave = () => {
      pendingParallaxRef.current = { x: 0, y: 0 };
      setParallax({ x: 0, y: 0 });
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !size.w || !size.h) return;

    canvas.width = size.w;
    canvas.height = size.h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxDist = Math.min(260, Math.max(160, Math.min(size.w, size.h) * 0.28));

    const hexToRgba = (hex, alpha) => {
      const clean = String(hex || '').replace('#', '');
      if (clean.length !== 6) return `rgba(255,255,255,${alpha})`;
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    };

    const draw = () => {
      const particles = particlesRef.current;
      ctx.clearRect(0, 0, size.w, size.h);

      // Parallax shift for lines
      const px = parallaxRef.current?.x || 0;
      const py = parallaxRef.current?.y || 0;
      const mx = Math.round(px * 18);
      const my = Math.round(py * 18);

      // draw connections
      ctx.lineCap = 'round';
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const ax = a.x + mx;
        const ay = a.y + my;

        // connect to a few closest neighbors
        const neighbors = [];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const bx = b.x + mx;
          const by = b.y + my;
          const dx = ax - bx;
          const dy = ay - by;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxDist) neighbors.push({ b, bx, by, d });
        }
        neighbors.sort((p1, p2) => p1.d - p2.d);

        const limit = Math.min(3, neighbors.length);
        for (let k = 0; k < limit; k += 1) {
          const n = neighbors[k];
          const t = 1 - n.d / maxDist;
          const alpha = 0.38 * t;

          const grad = ctx.createLinearGradient(ax, ay, n.bx, n.by);
          grad.addColorStop(0, hexToRgba(a.provider.brandA, alpha));
          grad.addColorStop(1, hexToRgba(n.b.provider.brandA, alpha));

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2 + t * 1.1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(n.bx, n.by);
          ctx.stroke();

          // glow pass
          ctx.strokeStyle = `rgba(0, 255, 240, ${0.08 * t})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(n.bx, n.by);
          ctx.stroke();
        }
      }

      // small node glow points
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const x = p.x + mx;
        const y = p.y + my;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.16 * p.alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (ts) => {
      if (reducedMotionRef.current) {
        draw();
        return;
      }

      const last = lastTsRef.current || ts;
      lastTsRef.current = ts;
      const dt = Math.min(0.04, (ts - last) / 1000);

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        // bounce on edges
        if (p.x < 0) {
          p.x = 0;
          p.vx *= -1;
        } else if (p.x > size.w) {
          p.x = size.w;
          p.vx *= -1;
        }

        if (p.y < 0) {
          p.y = 0;
          p.vy *= -1;
        } else if (p.y > size.h) {
          p.y = size.h;
          p.vy *= -1;
        }

        // gently push out of safe zone
        if (isInSafeZone(p.x, p.y, size.w, size.h)) {
          const cx = size.w * 0.5;
          const cy = size.h * 0.5;
          const dx = p.x - cx;
          const dy = p.y - cy;
          const len = Math.max(0.001, Math.sqrt(dx * dx + dy * dy));
          p.vx += (dx / len) * 18 * dt;
          p.vy += (dy / len) * 18 * dt;
        }

        // clamp speed
        const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const max = 42;
        if (sp > max) {
          p.vx = (p.vx / sp) * max;
          p.vy = (p.vy / sp) * max;
        }
      }

      draw();

      // rerender icons at ~30fps to keep DOM light
      const lastUi = lastUiTsRef.current || 0;
      if (ts - lastUi > 33) {
        lastUiTsRef.current = ts;
        forceRender((t) => t + 1);
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [size.h, size.w]);

  const mx = Math.round(parallax.x * 18);
  const my = Math.round(parallax.y * 18);

  return (
    <div
      ref={containerRef}
      className="auth-dynamic-bg absolute inset-0 overflow-hidden"
      style={{
        ['--mx']: `${mx}px`,
        ['--my']: `${my}px`,
      }}
      aria-hidden="true"
    >
      {/* glow orbs */}
      <div className="auth-orb auth-orb-a" />
      <div className="auth-orb auth-orb-b" />
      <div className="auth-orb auth-orb-c" />

      {/* aurora + neon energy */}
      <div className="auth-aurora" />

      {/* subtle grid */}
      <div className="auth-grid" />

      {/* connection network */}
      <canvas ref={canvasRef} className="auth-links-canvas" />

      {/* colored provider nodes */}
      {particlesRef.current.map((p) => {
        const Icon = p.provider.Icon;
        return (
          <div
            key={p.id}
            className="auth-provider-node"
            style={{
              left: `${p.x + mx}px`,
              top: `${p.y + my}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.alpha,
              ['--brandA']: p.provider.brandA,
              ['--brandB']: p.provider.brandB,
              ['--iconColor']: p.provider.key === 'aws' ? '#ffffff' : p.provider.brandA,
              ['--rot']: `${p.rot}deg`,
              transform: `translate(-50%, -50%)`,
            }}
            title={p.provider.label}
          >
            <div className="auth-provider-node-inner">
              <Icon />
            </div>
          </div>
        );
      })}

      {/* scanlines + grain */}
      <div className="auth-scanlines" />
      <div className="auth-grain" />

      {/* vignette */}
      <div className="auth-vignette" />
    </div>
  );
};

export default DynamicCloudBackground;
