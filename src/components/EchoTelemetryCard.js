'use client';

import React, { useEffect, useRef } from 'react';

const h = React.createElement;

export default function EchoTelemetryCard() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let frame = 0;

    const ecgSample = (phase) => {
      const t = phase % 1;
      if (t > 0.12 && t < 0.2) return -Math.sin(((t - 0.12) / 0.08) * Math.PI) * 0.18;
      if (t >= 0.26 && t < 0.29) return ((t - 0.26) / 0.03) * 0.2;
      if (t >= 0.29 && t < 0.33) return -Math.sin(((t - 0.29) / 0.04) * Math.PI) * 0.95;
      if (t >= 0.33 && t < 0.36) return ((t - 0.33) / 0.03) * 0.3;
      if (t > 0.48 && t < 0.64) return -Math.sin(((t - 0.48) / 0.16) * Math.PI) * 0.28;
      return 0;
    };

    const plethSample = (phase) => {
      const t = phase % 1;
      const primary = Math.exp(-Math.pow((t - 0.28) / 0.11, 2)) * 0.85;
      const dicrotic = Math.exp(-Math.pow((t - 0.52) / 0.1, 2)) * 0.36;
      return -(primary + dicrotic);
    };

    const render = () => {
      const w = canvas.width;
      const ht = canvas.height;
      ctx.clearRect(0, 0, w, ht);

      // Deep Kliniko Navy Radial Background
      const bgGrad = ctx.createRadialGradient(w * 0.5, ht * 0.5, 10, w * 0.5, ht * 0.5, w * 0.65);
      bgGrad.addColorStop(0, '#0E295C');
      bgGrad.addColorStop(1, '#07132B');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, ht);

      // Precision Biomedical Grid
      ctx.strokeStyle = 'rgba(79, 209, 232, 0.09)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, ht);
        ctx.stroke();
      }
      for (let gy = 0; gy < ht; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Left: Animated 3D Bio-Molecular Helix & Pulse Core
      const helixCenterX = 66;
      for (let y = 16; y < ht - 14; y += 9) {
        const angle = y * 0.065 + frame * 0.05;
        const x1 = helixCenterX + Math.sin(angle) * 26;
        const x2 = helixCenterX + Math.sin(angle + Math.PI) * 26;
        const depth = Math.cos(angle);

        // Base-pair rung
        ctx.strokeStyle = 'rgba(79, 209, 232, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();

        // Strand A node (Cyan)
        ctx.fillStyle = depth > 0 ? '#5CE1E6' : 'rgba(92, 225, 230, 0.45)';
        ctx.beginPath();
        ctx.arc(x1, y, depth > 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Strand B node (Kliniko Indigo)
        ctx.fillStyle = depth <= 0 ? '#818CF8' : 'rgba(129, 140, 248, 0.55)';
        ctx.beginPath();
        ctx.arc(x2, y, depth <= 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertical Divider
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(126, 12);
      ctx.lineTo(126, ht - 12);
      ctx.stroke();

      // Right Top: Live Lead-II ECG Trace
      const waveX = 140;
      const waveW = w - waveX - 14;
      const ecgBaseY = 64;

      ctx.strokeStyle = '#4FD1E8';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let x = 0; x <= waveW; x++) {
        const phase = (x + frame * 1.9) / 92;
        const y = ecgBaseY + ecgSample(phase) * 38;
        if (x === 0) ctx.moveTo(waveX + x, y);
        else ctx.lineTo(waveX + x, y);
      }
      ctx.stroke();

      // ECG Sweep Cursor
      const ecgCursorX = (frame * 1.9) % waveW;
      const ecgCursorY = ecgBaseY + ecgSample((ecgCursorX + frame * 1.9) / 92) * 38;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(waveX + ecgCursorX, ecgCursorY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Right Bottom: Live SpO2 Plethysmograph Waveform
      const plethBaseY = 136;
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let x = 0; x <= waveW; x++) {
        const phase = (x + frame * 1.9) / 92;
        const y = plethBaseY + plethSample(phase) * 26;
        if (x === 0) ctx.moveTo(waveX + x, y);
        else ctx.lineTo(waveX + x, y);
      }
      ctx.stroke();

      // Minimal Clinical Telemetry Metrics (No Promo Text)
      ctx.fillStyle = '#5CE1E6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ECG II • 72 BPM', waveX, 20);

      ctx.fillStyle = '#34D399';
      ctx.fillText('PLETH • SpO2 99%', waveX, 98);

      frame += 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return h(
    'div',
    {
      className:
        'w-full sm:w-80 lg:w-84 shrink-0 rounded-2xl overflow-hidden bg-[#07132B] border border-[#1E98B0]/50 shadow-2xl shadow-[#0B1E45]/40'
    },
    h('canvas', {
      ref: canvasRef,
      width: 336,
      height: 156,
      className: 'w-full h-36 sm:h-40 block'
    })
  );
}