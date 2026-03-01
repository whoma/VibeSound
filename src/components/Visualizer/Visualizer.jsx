import { useEffect, useRef } from 'react';
import './Visualizer.css';

export default function Visualizer({ isPlaying, shakeIntensity, threshold }) {
  const ringsRef = useRef([]);
  const isActive = shakeIntensity > threshold * 0.3;

  useEffect(() => {
    if (!isPlaying) return;
    ringsRef.current.forEach((ring) => {
      if (!ring) return;
      const clone = ring.cloneNode(true);
      clone.classList.add('pulse');
      ring.parentNode.appendChild(clone);
      setTimeout(() => clone.remove(), 600);
    });
  }, [isPlaying]);

  return (
    <div className="visualizer">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => (ringsRef.current[i - 1] = el)}
          className={`ring ring-${i}${isActive ? ' active' : ''}`}
        />
      ))}
      <div className={`center-dot${isPlaying ? ' playing' : ''}`}>&#9835;</div>
    </div>
  );
}
