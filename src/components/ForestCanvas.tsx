import React, { useEffect, useRef, useState } from 'react';
import { Crown, Flame, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { ConceptNode, TimeOfDayOverride, TimeOfDayPhase } from '../types/teachwise';

export interface ParticleBurstEvent {
  conceptId: string;
  type: 'growth' | 'fireflies' | 'mastery';
  nonce: number;
}

interface ForestCanvasProps {
  concepts: ConceptNode[];
  selectedConceptId: string;
  onSelectConcept: (conceptId: string) => void;
  timeOverride: TimeOfDayOverride;
  burstEvent: ParticleBurstEvent | null;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

export function resolveTimePhase(override: TimeOfDayOverride): TimeOfDayPhase {
  if (override !== 'auto') return override;
  const hour = new Date().getHours();
  if (hour >= 5 && hour <= 7) return 'dawn';
  if (hour >= 8 && hour <= 16) return 'day';
  if (hour >= 17 && hour <= 19) return 'dusk';
  return 'night';
}

const SKY_PALETTES: Record<
  TimeOfDayPhase,
  {
    bands: string[];
    mountainFar: string;
    mountainNear: string;
    groundBase: string;
    groundLight: string;
    groundDark: string;
    sunColor: string;
    mistColor: string;
  }
> = {
  dawn: {
    bands: ['#312e81', '#6d28d9', '#be185d', '#fb7185', '#fdba74'],
    mountainFar: '#3b2d54',
    mountainNear: '#26243f',
    groundBase: '#1b3b36',
    groundLight: '#285648',
    groundDark: '#102624',
    sunColor: '#fde047',
    mistColor: 'rgba(253, 186, 116, 0.16)',
  },
  day: {
    bands: ['#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'],
    mountainFar: '#3b6e8c',
    mountainNear: '#225459',
    groundBase: '#1e5631',
    groundLight: '#2e7d32',
    groundDark: '#133a22',
    sunColor: '#fef08a',
    mistColor: 'rgba(255, 255, 255, 0.08)',
  },
  dusk: {
    bands: ['#1e1b4b', '#4c1d95', '#9d174d', '#ea580c', '#f59e0b'],
    mountainFar: '#3b1d4a',
    mountainNear: '#251434',
    groundBase: '#1d3629',
    groundLight: '#2b4f36',
    groundDark: '#102119',
    sunColor: '#fb923c',
    mistColor: 'rgba(245, 158, 11, 0.14)',
  },
  night: {
    bands: ['#020617', '#090d24', '#0f172a', '#172554', '#1e1b4b'],
    mountainFar: '#0f172a',
    mountainNear: '#09111e',
    groundBase: '#0b221e',
    groundLight: '#13352d',
    groundDark: '#061412',
    sunColor: '#e2e8f0',
    mistColor: 'rgba(56, 189, 248, 0.07)',
  },
};

export const ForestCanvas: React.FC<ForestCanvasProps> = ({
  concepts,
  selectedConceptId,
  onSelectConcept,
  timeOverride,
  burstEvent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Mutable animation state inside refs for 60fps zero-rerender loop
  const conceptsRef = useRef(concepts);
  conceptsRef.current = concepts;

  const selectedRef = useRef(selectedConceptId);
  selectedRef.current = selectedConceptId;

  const hoveredRef = useRef(hoveredId);
  hoveredRef.current = hoveredId;

  const timeOverrideRef = useRef(timeOverride);
  timeOverrideRef.current = timeOverride;

  const burstParticlesRef = useRef<BurstParticle[]>([]);

  // Trigger particle bursts when burstEvent changes
  useEffect(() => {
    if (!burstEvent) return;
    const node = conceptsRef.current.find((c) => c.id === burstEvent.conceptId);
    if (!node) return;

    const V_W = 420;
    const V_H = 260;
    const cx = Math.round(node.position.x * V_W);
    const cy = Math.round(node.position.y * V_H) - 18;

    const palette =
      burstEvent.type === 'mastery'
        ? ['#fde047', '#facc15', '#fef08a', '#f59e0b', '#ffffff']
        : burstEvent.type === 'fireflies'
          ? ['#fde047', '#4ade80', '#38bdf8', '#a7f3d0']
          : ['#4ade80', '#22c55e', '#86efac', '#fde047'];

    const count = burstEvent.type === 'mastery' ? 42 : 28;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 0.35 + Math.random() * 1.15;
      burstParticlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.45,
        life: 0,
        maxLife: 45 + Math.floor(Math.random() * 35),
        color: palette[i % palette.length],
      });
    }
  }, [burstEvent]);

  useEffect(() => {
    const V_W = 420;
    const V_H = 260;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
      offscreenRef.current.width = V_W;
      offscreenRef.current.height = V_H;
    }

    const stars: Star[] = Array.from({ length: 58 }, (_, i) => ({
      x: (i * 73 + 19) % V_W,
      y: (i * 37 + 7) % 92,
      phase: i * 0.7,
      size: i % 7 === 0 ? 2 : 1,
    }));

    const clouds: Cloud[] = [
      { x: 30, y: 24, w: 36, speed: 0.05 },
      { x: 150, y: 16, w: 48, speed: 0.035 },
      { x: 290, y: 32, w: 32, speed: 0.06 },
      { x: 380, y: 20, w: 40, speed: 0.04 },
    ];

    const ambient: AmbientParticle[] = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 41) % V_W,
      y: 75 + ((i * 29) % 165),
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.14,
      size: i % 4 === 0 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      color: '#fde047',
    }));

    let animId = 0;
    let tick = 0;

    const px = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawPixelCircle = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      r: number,
      color: string
    ) => {
      ctx.fillStyle = color;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 1) {
            ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
          }
        }
      }
    };

    const drawTree = (
      ctx: CanvasRenderingContext2D,
      node: ConceptNode,
      t: number,
      phase: TimeOfDayPhase,
      isSelected: boolean,
      isHovered: boolean
    ) => {
      const cx = Math.round(node.position.x * V_W);
      const cy = Math.round(node.position.y * V_H);
      const sway = Math.round(Math.sin(t * 0.03 + cx * 0.1) * 0.7);

      // Ground shadow
      const shadowLen = phase === 'dusk' ? 16 : phase === 'dawn' ? 14 : 10;
      px(
        ctx,
        cx - (node.stage === 'seed' ? 4 : 9),
        cy + 1,
        node.stage === 'seed' ? 10 : shadowLen + 8,
        3,
        'rgba(2, 6, 23, 0.42)'
      );

      // Selection / Hover Pixel Ring
      if (isSelected || isHovered) {
        const ringColor = isSelected ? '#34d399' : '#e2e8f0';
        const rx = node.stage === 'seed' ? 10 : 16;
        px(ctx, cx - rx, cy + 2, rx * 2, 1, ringColor);
        px(ctx, cx - rx + 2, cy + 4, (rx - 2) * 2, 1, ringColor);
        px(ctx, cx - rx - 1, cy - 1, 2, 3, ringColor);
        px(ctx, cx + rx - 1, cy - 1, 2, 3, ringColor);
      }

      // AI-Free Stone Rune Barrier
      if (node.aiFree) {
        const pulse = Math.sin(t * 0.08) > 0 ? '#38bdf8' : '#0284c7';
        // Left & right rune pillars
        px(ctx, cx - 18, cy - 14, 4, 15, '#475569');
        px(ctx, cx - 17, cy - 12, 2, 3, pulse);
        px(ctx, cx + 14, cy - 14, 4, 15, '#475569');
        px(ctx, cx + 15, cy - 12, 2, 3, pulse);
        // Arcane dotted barrier arc
        for (let a = -16; a <= 16; a += 4) {
          px(ctx, cx + a, cy + 4, 2, 1, pulse);
        }
      }

      // Stalled / Burnout purple-grey mist & pulsing Mentor beacon
      if (node.stalled || node.burnoutFlag) {
        const mistShift = Math.round(Math.sin(t * 0.04) * 2);
        px(ctx, cx - 15 + mistShift, cy - 3, 12, 4, 'rgba(139, 92, 246, 0.38)');
        px(ctx, cx + 2 - mistShift, cy - 2, 13, 3, 'rgba(148, 163, 184, 0.35)');
        // Pulsing lantern post next to tree
        px(ctx, cx + 12, cy - 12, 2, 12, '#475569');
        px(ctx, cx + 10, cy - 14, 5, 2, '#64748b');
        const beaconOn = Math.sin(t * 0.14) > -0.2;
        px(ctx, cx + 11, cy - 11, 3, 4, beaconOn ? '#fbbf24' : '#b45309');
        if (beaconOn) {
          px(ctx, cx + 10, cy - 12, 5, 6, 'rgba(251, 191, 36, 0.25)');
        }
      }

      // Draw tree by growth stage
      if (node.stage === 'seed') {
        // Mound & tiny glowing sprout
        px(ctx, cx - 5, cy - 1, 10, 3, '#5c4033');
        px(ctx, cx - 3, cy - 2, 6, 2, '#785544');
        px(ctx, cx, cy - 8, 2, 6, '#4ade80');
        px(ctx, cx - 3 + sway, cy - 10, 3, 2, '#86efac');
        px(ctx, cx + 2 + sway, cy - 9, 3, 2, '#22c55e');
        if (Math.sin(t * 0.1) > 0) {
          px(ctx, cx, cy - 13, 2, 2, '#fef08a');
        }
        return;
      }

      if (node.stage === 'sapling') {
        // Slender trunk + branching sprouts
        px(ctx, cx - 2, cy - 18, 4, 19, '#6b4423');
        px(ctx, cx - 1, cy - 18, 2, 19, '#8b5a2b');
        px(ctx, cx - 4, cy, 8, 2, '#5c3a1d');

        // Dynamic branches based on node.branches
        if (node.branches >= 1) {
          px(ctx, cx - 7, cy - 12, 5, 2, '#6b4423');
          drawPixelCircle(ctx, cx - 8 + sway, cy - 14, 5, '#15803d');
          drawPixelCircle(ctx, cx - 9 + sway, cy - 15, 3, '#4ade80');
        }
        if (node.branches >= 2) {
          px(ctx, cx + 2, cy - 14, 6, 2, '#6b4423');
          drawPixelCircle(ctx, cx + 8 + sway, cy - 16, 5, '#16a34a');
          drawPixelCircle(ctx, cx + 7 + sway, cy - 17, 3, '#86efac');
        }
        // Main top canopy
        drawPixelCircle(ctx, cx + sway, cy - 22, 8, '#166534');
        drawPixelCircle(ctx, cx - 1 + sway, cy - 24, 6, '#22c55e');
        drawPixelCircle(ctx, cx - 2 + sway, cy - 26, 3, '#86efac');
        return;
      }

      if (node.stage === 'thriving') {
        // Sturdy trunk + roots
        px(ctx, cx - 3, cy - 24, 6, 25, '#5c3a21');
        px(ctx, cx - 2, cy - 24, 3, 25, '#7c4d2b');
        px(ctx, cx - 6, cy - 1, 12, 3, '#4a2e19');
        px(ctx, cx - 9, cy - 16, 6, 2, '#5c3a21');
        px(ctx, cx + 3, cy - 18, 6, 2, '#5c3a21');

        // Lush layered canopy
        drawPixelCircle(ctx, cx - 9 + sway, cy - 24, 8, '#14532d');
        drawPixelCircle(ctx, cx + 9 + sway, cy - 24, 8, '#14532d');
        drawPixelCircle(ctx, cx + sway, cy - 30, 11, '#15803d');
        drawPixelCircle(ctx, cx - 7 + sway, cy - 26, 6, '#22c55e');
        drawPixelCircle(ctx, cx + 7 + sway, cy - 26, 6, '#22c55e');
        drawPixelCircle(ctx, cx - 1 + sway, cy - 32, 8, '#4ade80');
        drawPixelCircle(ctx, cx - 2 + sway, cy - 35, 4, '#bbf7d0');

        // Blossoms
        px(ctx, cx - 5 + sway, cy - 29, 2, 2, '#fb7185');
        px(ctx, cx + 5 + sway, cy - 25, 2, 2, '#fde047');
        return;
      }

      // Mastered: Ancient Golden Tree
      px(ctx, cx - 5, cy - 30, 10, 31, '#58341d');
      px(ctx, cx - 3, cy - 30, 5, 31, '#78472a');
      px(ctx, cx - 9, cy - 2, 18, 4, '#452815');
      // Ancient boughs
      px(ctx, cx - 13, cy - 20, 8, 3, '#58341d');
      px(ctx, cx + 5, cy - 22, 8, 3, '#58341d');

      // Golden towering canopy
      drawPixelCircle(ctx, cx - 12 + sway, cy - 28, 10, '#92400e');
      drawPixelCircle(ctx, cx + 12 + sway, cy - 28, 10, '#92400e');
      drawPixelCircle(ctx, cx + sway, cy - 36, 14, '#b45309');
      drawPixelCircle(ctx, cx - 9 + sway, cy - 30, 8, '#d97706');
      drawPixelCircle(ctx, cx + 9 + sway, cy - 30, 8, '#d97706');
      drawPixelCircle(ctx, cx + sway, cy - 38, 11, '#f59e0b');
      drawPixelCircle(ctx, cx - 2 + sway, cy - 41, 7, '#facc15');
      drawPixelCircle(ctx, cx - 3 + sway, cy - 43, 3, '#fef08a');

      // Golden blossoms & floating crown
      px(ctx, cx - 8 + sway, cy - 33, 2, 2, '#fef9c3');
      px(ctx, cx + 7 + sway, cy - 35, 2, 2, '#fef9c3');
      px(ctx, cx + 2 + sway, cy - 29, 2, 2, '#ffffff');

      // Pixel Crown hovering above Ancient Tree
      const crownY = cy - 58 + Math.round(Math.sin(t * 0.08) * 1.5);
      px(ctx, cx - 5, crownY + 3, 10, 3, '#f59e0b');
      px(ctx, cx - 5, crownY, 2, 3, '#fde047');
      px(ctx, cx - 1, crownY - 1, 2, 4, '#fef08a');
      px(ctx, cx + 3, crownY, 2, 3, '#fde047');

      // Warm lantern at night near mastered trees
      if (phase === 'night' || phase === 'dusk') {
        px(ctx, cx - 13, cy - 8, 2, 8, '#475569');
        px(ctx, cx - 14, cy - 9, 4, 3, '#fde047');
        px(ctx, cx - 16, cy - 11, 8, 7, 'rgba(253, 224, 71, 0.22)');
      }
    };

    const render = () => {
      tick++;
      const off = offscreenRef.current!;
      const octx = off.getContext('2d')!;
      octx.imageSmoothingEnabled = false;

      const phase = resolveTimePhase(timeOverrideRef.current);
      const pal = SKY_PALETTES[phase];

      // 1. Sky bands
      const bandH = Math.ceil(110 / pal.bands.length);
      pal.bands.forEach((color, idx) => {
        px(octx, 0, idx * bandH, V_W, bandH + 1, color);
      });

      // 2. Stars at night / dawn / dusk
      if (phase === 'night' || phase === 'dusk' || phase === 'dawn') {
        stars.forEach((s) => {
          const alpha =
            phase === 'night'
              ? 0.45 + 0.55 * Math.abs(Math.sin(tick * 0.04 + s.phase))
              : 0.22;
          octx.fillStyle = `rgba(248, 250, 252, ${alpha.toFixed(2)})`;
          octx.fillRect(s.x, s.y, s.size, s.size);
        });
      }

      // 3. Celestial body (Sun or Crescent Moon)
      if (phase === 'night') {
        drawPixelCircle(octx, 355, 28, 9, pal.sunColor);
        drawPixelCircle(octx, 359, 25, 8, pal.bands[1]);
      } else {
        const sunY = phase === 'dawn' ? 68 : phase === 'dusk' ? 72 : 28;
        const sunX = phase === 'dawn' ? 72 : phase === 'dusk' ? 345 : 335;
        drawPixelCircle(octx, sunX, sunY, 13, 'rgba(254, 240, 138, 0.22)');
        drawPixelCircle(octx, sunX, sunY, 9, pal.sunColor);
      }

      // 4. Drifting Pixel Clouds (Day / Dawn / Dusk)
      if (phase !== 'night') {
        clouds.forEach((cl) => {
          cl.x += cl.speed;
          if (cl.x > V_W + 20) cl.x = -cl.w - 10;
          const col = phase === 'day' ? 'rgba(255,255,255,0.85)' : 'rgba(253,186,116,0.48)';
          px(octx, cl.x, cl.y, cl.w, 6, col);
          px(octx, cl.x + 6, cl.y - 4, cl.w - 12, 5, col);
          px(octx, cl.x + 12, cl.y - 7, cl.w - 24, 4, col);
        });
      }

      // 5. Parallax Pixel Mountains & Distant Pines
      for (let x = 0; x < V_W; x += 4) {
        const h1 = 22 + Math.round(Math.sin(x * 0.03) * 12 + Math.cos(x * 0.07) * 6);
        px(octx, x, 108 - h1, 4, h1 + 8, pal.mountainFar);
      }
      for (let x = 0; x < V_W; x += 4) {
        const h2 = 16 + Math.round(Math.sin(x * 0.05 + 1.4) * 9 + Math.cos(x * 0.09) * 5);
        px(octx, x, 114 - h2, 4, h2 + 8, pal.mountainNear);
      }

      // 6. Forest Clearing Ground
      px(octx, 0, 105, V_W, V_H - 105, pal.groundBase);
      // Pixel grass checker strips
      for (let gy = 108; gy < V_H; gy += 6) {
        for (let gx = (gy % 12 === 0 ? 0 : 8); gx < V_W; gx += 16) {
          px(octx, gx, gy, 6, 2, pal.groundLight);
        }
      }
      // Foreground dark grass edge
      px(octx, 0, V_H - 14, V_W, 14, pal.groundDark);

      // Sunbeams during Day
      if (phase === 'day') {
        octx.fillStyle = 'rgba(254, 249, 195, 0.07)';
        for (let b = 0; b < 3; b++) {
          const bx = 65 + b * 115;
          octx.beginPath();
          octx.moveTo(bx, 0);
          octx.lineTo(bx + 32, 0);
          octx.lineTo(bx + 90, 210);
          octx.lineTo(bx + 42, 210);
          octx.closePath();
          octx.fill();
        }
      }

      // Dawn morning mist
      if (phase === 'dawn') {
        const mx = Math.round(Math.sin(tick * 0.015) * 18);
        px(octx, 20 + mx, 145, 130, 5, pal.mistColor);
        px(octx, 190 - mx, 185, 160, 6, pal.mistColor);
      }

      // 7. Glowing Root / Mycelium Prerequisite Paths
      const list = conceptsRef.current;
      list.forEach((node) => {
        node.prerequisites.forEach((preId) => {
          const parent = list.find((p) => p.id === preId);
          if (!parent) return;
          const x1 = Math.round(parent.position.x * V_W);
          const y1 = Math.round(parent.position.y * V_H) + 2;
          const x2 = Math.round(node.position.x * V_W);
          const y2 = Math.round(node.position.y * V_H) + 2;

          const steps = 22;
          const isPathActive = parent.stage !== 'seed';
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const pxX = Math.round(x1 + (x2 - x1) * frac);
            const pxY = Math.round(y1 + (y2 - y1) * frac + Math.sin(frac * Math.PI) * 5);
            const baseCol = isPathActive ? '#0f766e' : '#334155';
            px(octx, pxX, pxY, 2, 2, baseCol);
          }

          // Animated mycelium pulse dot traveling along root
          if (isPathActive) {
            const pulseFrac = ((tick * 0.012 + (x1 % 7) * 0.1) % 1);
            const dotX = Math.round(x1 + (x2 - x1) * pulseFrac);
            const dotY = Math.round(y1 + (y2 - y1) * pulseFrac + Math.sin(pulseFrac * Math.PI) * 5);
            px(
              octx,
              dotX - 1,
              dotY - 1,
              3,
              3,
              parent.stage === 'mastered' ? '#fde047' : '#34d399'
            );
          }
        });
      });

      // 8. Draw Concept Trees sorted back-to-front by Y
      const sorted = [...list].sort((a, b) => a.position.y - b.position.y);
      sorted.forEach((node) => {
        drawTree(
          octx,
          node,
          tick,
          phase,
          node.id === selectedRef.current,
          node.id === hoveredRef.current
        );
      });

      // 9. Ambient Particles (Fireflies at night/dusk, Butterflies/Leaves in day/dawn)
      ambient.forEach((p, idx) => {
        p.x += p.vx + Math.sin(tick * 0.03 + p.phase) * 0.12;
        p.y += p.vy + Math.cos(tick * 0.04 + p.phase) * 0.1;
        if (p.x < 0) p.x = V_W;
        if (p.x > V_W) p.x = 0;
        if (p.y < 60) p.y = 240;
        if (p.y > 245) p.y = 70;

        if (phase === 'night' || phase === 'dusk') {
          const glow = 0.4 + 0.6 * Math.abs(Math.sin(tick * 0.07 + p.phase));
          octx.fillStyle = `rgba(253, 224, 71, ${glow.toFixed(2)})`;
          octx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        } else {
          const leafColors = ['#86efac', '#fde047', '#fda4af', '#bae6fd'];
          px(octx, p.x, p.y, idx % 3 === 0 ? 2 : 1, 1, leafColors[idx % leafColors.length]);
        }
      });

      // 10. Burst Particles (Tree growth / Peer duel / Mastery)
      const nextBursts: BurstParticle[] = [];
      burstParticlesRef.current.forEach((bp) => {
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.vy += 0.025; // gentle pixel gravity
        bp.life++;
        if (bp.life < bp.maxLife) {
          px(octx, bp.x, bp.y, 2, 2, bp.color);
          nextBursts.push(bp);
        }
      });
      burstParticlesRef.current = nextBursts;

      // Blit offscreen virtual canvas to visible canvas cleanly
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
          canvas.width = Math.max(1, Math.round(rect.width));
          canvas.height = Math.max(1, Math.round(rect.height));
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  const findNearestNode = (clientX: number, clientY: number): ConceptNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;

    let closest: ConceptNode | null = null;
    let bestDist = 0.095;
    for (const c of concepts) {
      const dx = c.position.x - nx;
      const dy = c.position.y - 0.04 - ny; // slightly offset upward toward canopy
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        closest = c;
      }
    }
    return closest;
  };

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        className="w-full h-full block pixelated cursor-pointer"
        onMouseMove={(e) => {
          const hit = findNearestNode(e.clientX, e.clientY);
          setHoveredId(hit ? hit.id : null);
        }}
        onMouseLeave={() => setHoveredId(null)}
        onClick={(e) => {
          const hit = findNearestNode(e.clientX, e.clientY);
          if (hit) onSelectConcept(hit.id);
        }}
      />

      {/* Crisp Interactive Pixel Tree Badges Overlay */}
      <div className="pointer-events-none absolute inset-0">
        {concepts.map((node) => {
          const isSelected = node.id === selectedConceptId;
          const isHovered = node.id === hoveredId;

          const bandColors: Record<ConceptNode['band'], string> = {
            Mastered: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
            Strong: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
            Practicing: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
            OK: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
            Weak: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
            New: 'bg-slate-800/80 text-slate-300 border-slate-600/60',
          };

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectConcept(node.id)}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                left: `${node.position.x * 100}%`,
                top: `${node.position.y * 100}%`,
              }}
              className={`pointer-events-auto absolute -translate-x-1/2 translate-y-2 group transition-all duration-150 ${
                isSelected ? 'z-20 scale-105' : isHovered ? 'z-20 scale-105' : 'z-10'
              }`}
            >
              <div
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg backdrop-blur-md border shadow-lg transition-colors ${
                  isSelected
                    ? 'bg-slate-950/90 border-emerald-400 shadow-emerald-500/25'
                    : 'bg-slate-950/75 border-white/15 hover:border-white/35'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {node.teacherVerified && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                  {node.aiFree && <Lock className="w-3 h-3 text-sky-400 shrink-0" />}
                  {(node.stalled || node.burnoutFlag) && (
                    <Flame className="w-3 h-3 text-amber-400 animate-pulse shrink-0" />
                  )}
                  <span className="font-silk text-[11px] font-bold tracking-tight text-slate-100 whitespace-nowrap">
                    {node.shortLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <span
                    className={`text-[9px] font-mono-code px-1.5 py-0.2 rounded border ${bandColors[node.band]}`}
                  >
                    {node.band}
                  </span>
                  {node.teacherVerified && (
                    <span className="text-[9px] font-mono-code text-amber-300 flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> Verified
                    </span>
                  )}
                  {node.aiFree && (
                    <span className="text-[9px] font-mono-code text-sky-300">AI-Free</span>
                  )}
                  {node.stalled && (
                    <span className="text-[9px] font-mono-code text-rose-300 flex items-center gap-0.5">
                      <ShieldAlert className="w-2.5 h-2.5" /> Mentor Needed
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
