'use client';
import React, { useEffect, useRef } from 'react';
import { Activity, ExternalLink } from 'lucide-react';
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
if (t > 0.12 && t < 0.2) return -Math.sin(((t - 0.12) / 0.08) * Math.PI) * 0.16;
if (t >= 0.26 && t < 0.29) return ((t - 0.26) / 0.03) * 0.18;
if (t >= 0.29 && t < 0.33) return -Math.sin(((t - 0.29) / 0.04) * Math.PI) * 0.92;
if (t >= 0.33 && t < 0.36) return ((t - 0.33) / 0.03) * 0.28;
if (t > 0.48 && t < 0.64) return -Math.sin(((t - 0.48) / 0.16) * Math.PI) * 0.26;
return 0;
};
const render = () => {
const w = canvas.width;
const ht = canvas.height;
ctx.clearRect(0, 0, w, ht);
// Subtle medical grid
ctx.strokeStyle = 'rgba(79, 209, 232, 0.08)';
ctx.lineWidth = 1;
for (let gx = 0; gx < w; gx += 18) {
ctx.beginPath();
ctx.moveTo(gx, 0);
ctx.lineTo(gx, ht);
ctx.stroke();
}
for (let gy = 0; gy < ht; gy += 18) {
ctx.beginPath();
ctx.moveTo(0, gy);
ctx.lineTo(w, gy);
ctx.stroke();
}
// Left: Phased-Array Echocardiogram Ultrasound Sector
const apexX = 76;
const apexY = 14;
const radius = 98;
const startAngle = Math.PI * 0.32;
const endAngle = Math.PI * 0.68;
ctx.save();
ctx.beginPath();
ctx.moveTo(apexX, apexY);
ctx.arc(apexX, apexY, radius, startAngle, endAngle);
ctx.closePath();
const grad = ctx.createRadialGradient(apexX, apexY, 8, apexX, apexY, radius);
grad.addColorStop(0, 'rgba(30, 152, 176, 0.38)');
grad.addColorStop(0.65, 'rgba(14, 58, 71, 0.35)');
grad.addColorStop(1, 'rgba(11, 30, 69, 0.15)');
ctx.fillStyle = grad;
ctx.fill();
ctx.strokeStyle = 'rgba(92, 225, 230, 0.45)';
ctx.lineWidth = 1.2;
ctx.stroke();
// Animated cardiac valve / chamber motion inside sector
const beat = Math.abs(Math.sin(frame * 0.075));
ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.ellipse(apexX, apexY + 56, 18 - beat * 5, 11 + beat * 3, 0, 0, Math.PI * 2);
ctx.stroke();
// Sweeping ultrasound beam line
const sweep = startAngle + ((Math.sin(frame * 0.06) + 1) / 2) * (endAngle - startAngle);
ctx.strokeStyle = 'rgba(92, 225, 230, 0.85)';
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.moveTo(apexX, apexY);
ctx.lineTo(apexX + Math.cos(sweep) * radius, apexY + Math.sin(sweep) * radius);
ctx.stroke();
ctx.restore();
// Right: Live Lead-II ECG Waveform
const ecgStartX = 152;
const ecgWidth = w - ecgStartX - 12;
const baseY = ht * 0.54;
ctx.strokeStyle = '#4FD1E8';
ctx.lineWidth = 2;
ctx.beginPath();
for (let x = 0; x <= ecgWidth; x++) {
const phase = (x + frame * 1.8) / 85;
const y = baseY + ecgSample(phase) * 34;
if (x === 0) ctx.moveTo(ecgStartX + x, y);
else ctx.lineTo(ecgStartX + x, y);
}
ctx.stroke();
// Glowing cursor dot
const cursorX = (frame * 1.8) % ecgWidth;
const cursorPhase = (cursorX + frame * 1.8) / 85;
const cursorY = baseY + ecgSample(cursorPhase) * 34;
ctx.fillStyle = '#5CE1E6';
ctx.beginPath();
ctx.arc(ecgStartX + cursorX, cursorY, 3, 0, Math.PI * 2);
ctx.fill();
// Telemetry Readout Labels
ctx.fillStyle = '#5CE1E6';
ctx.font = 'bold 10px monospace';
ctx.fillText('ECHO 3.5MHz', 14, 14);
ctx.fillStyle = '#34D399';
ctx.fillText('II  72 BPM', ecgStartX, 18);
ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
ctx.fillText('SpO2 99%', ecgStartX, ht - 10);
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
'w-full sm:w-80 lg:w-80 shrink-0 rounded-2xl overflow-hidden bg-[#081530] border border-[#1E98B0]/50 shadow-xl'
},
h(
'div',
{ className: 'relative w-full h-36 bg-[#07132B]' },
h('canvas', {
ref: canvasRef,
width: 320,
height: 144,
className: 'w-full h-full block'
})
),
h(
'div',
{
className:
'px-3 py-1.5 bg-[#0B1E45] border-t border-white/10 flex items-center justify-between text-[10px] font-semibold text-slate-200'
},
h(
'span',
{ className: 'inline-flex items-center gap-1.5' },
h(Activity, { className: 'h-3 w-3 text-[#4FD1E8]' }),
'Diagnostic Ultrasound & Echo'
),
h(
'a',
{
href: 'pexels.com',
target: '_blank',
rel: 'noopener noreferrer',
className: 'inline-flex items-center gap-1 text-[#5CE1E6] hover:underline'
},
'Ref Clip',
h(ExternalLink, { className: 'h-2.5 w-2.5' })
)
)
);
}