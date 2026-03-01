import { useEffect, useRef, useCallback, useState } from 'react';

function getShakeThreshold(sensitivity) {
  return 16 - sensitivity * 1.2;
}

export function useDeviceMotion({ sensitivity, enabled, cooldownMs, onShake }) {
  const [motionData, setMotionData] = useState({ shake: 0, threshold: 0 });
  const lastTriggerRef = useRef(0);
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  const handleMotion = useCallback(
    (event) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;

      const x = acc.x || 0;
      const y = acc.y || 0;
      const z = acc.z || 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const shake = Math.abs(magnitude - 9.8);
      const threshold = getShakeThreshold(sensitivity);

      setMotionData({ shake, threshold });

      const now = Date.now();
      if (shake > threshold && now - lastTriggerRef.current > cooldownMs) {
        lastTriggerRef.current = now;
        onShakeRef.current?.();
      }
    },
    [sensitivity, cooldownMs]
  );

  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [enabled, handleMotion]);

  return motionData;
}

export async function requestMotionPermission() {
  if (
    typeof DeviceMotionEvent !== 'undefined' &&
    typeof DeviceMotionEvent.requestPermission === 'function'
  ) {
    const permission = await DeviceMotionEvent.requestPermission();
    if (permission !== 'granted') {
      throw new Error('需要运动传感器权限才能使用');
    }
  }
}
