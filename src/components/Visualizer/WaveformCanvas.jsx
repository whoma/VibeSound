import { useRef, useEffect, useCallback } from 'react';
import { audioEngine } from '../../services/audioEngine';
import './WaveformCanvas.css';

export default function WaveformCanvas({ isPlaying }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    const frequencyData = audioEngine.getFrequencyData();
    const timeDomainData = audioEngine.getTimeDomainData();

    // Draw center baseline
    ctx.strokeStyle = 'rgba(118, 75, 162, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    if (frequencyData && timeDomainData) {
      // Draw FFT frequency bars as a smooth filled curve
      drawFrequencyCurve(ctx, frequencyData, width, height);

      // Draw time-domain waveform on top
      drawWaveform(ctx, timeDomainData, width, height);
    } else {
      // Idle state: draw a gentle sine wave
      drawIdleWave(ctx, width, height);
    }

    animFrameRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [draw]);

  return (
    <div className="waveform-wrapper">
      <canvas ref={canvasRef} className="waveform-canvas" />
    </div>
  );
}

function drawFrequencyCurve(ctx, data, width, height) {
  const centerY = height / 2;
  const len = data.length;
  const sliceWidth = width / (len - 1);

  // Upper half (mirrored gradient)
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(102, 126, 234, 0.4)');
  gradient.addColorStop(0.5, 'rgba(118, 75, 162, 0.5)');
  gradient.addColorStop(1, 'rgba(240, 147, 251, 0.4)');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, centerY);

  // Smooth curve using quadratic bezier through FFT data points (upper)
  for (let i = 0; i < len; i++) {
    const x = i * sliceWidth;
    const amplitude = (data[i] / 255) * (height * 0.4);
    const y = centerY - amplitude;

    if (i === 0) {
      ctx.lineTo(x, y);
    } else {
      const prevX = (i - 1) * sliceWidth;
      const prevAmplitude = (data[i - 1] / 255) * (height * 0.4);
      const prevY = centerY - prevAmplitude;
      const cpX = (prevX + x) / 2;
      ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
    }
  }
  ctx.lineTo(width, centerY);
  ctx.closePath();
  ctx.fill();

  // Mirror: lower half
  ctx.beginPath();
  ctx.moveTo(0, centerY);
  for (let i = 0; i < len; i++) {
    const x = i * sliceWidth;
    const amplitude = (data[i] / 255) * (height * 0.4);
    const y = centerY + amplitude;

    if (i === 0) {
      ctx.lineTo(x, y);
    } else {
      const prevX = (i - 1) * sliceWidth;
      const prevAmplitude = (data[i - 1] / 255) * (height * 0.4);
      const prevY = centerY + prevAmplitude;
      const cpX = (prevX + x) / 2;
      ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
    }
  }
  ctx.lineTo(width, centerY);
  ctx.closePath();
  ctx.fill();
}

function drawWaveform(ctx, data, width, height) {
  const centerY = height / 2;
  const len = data.length;
  const sliceWidth = width / (len - 1);

  ctx.strokeStyle = 'rgba(240, 147, 251, 0.9)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(240, 147, 251, 0.5)';
  ctx.shadowBlur = 8;

  ctx.beginPath();

  for (let i = 0; i < len; i++) {
    const x = i * sliceWidth;
    const v = data[i] / 128.0;
    const y = centerY + (v - 1.0) * (height * 0.35);

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      const prevX = (i - 1) * sliceWidth;
      const prevV = data[i - 1] / 128.0;
      const prevY = centerY + (prevV - 1.0) * (height * 0.35);
      const cpX = (prevX + x) / 2;
      ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
    }
  }

  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawIdleWave(ctx, width, height) {
  const centerY = height / 2;
  const time = Date.now() / 1000;

  ctx.strokeStyle = 'rgba(118, 75, 162, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();

  for (let x = 0; x < width; x++) {
    const y =
      centerY +
      Math.sin((x / width) * Math.PI * 4 + time * 2) * 8 +
      Math.sin((x / width) * Math.PI * 2 + time * 1.5) * 4;

    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.stroke();
}
