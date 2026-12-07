import { Injectable, signal } from '@angular/core';
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import { Subject } from 'rxjs';
import { Sensitivity } from '../models/models';

// Acceleration (m/s², gravity removed) needed to count as a shake.
const THRESHOLD: Record<Sensitivity, number> = { low: 22, medium: 15, high: 10 };
const COOLDOWN_MS = 1500;
const GRAVITY = 9.81;

/** Listens to the accelerometer through Capacitor Motion and emits when the phone is shaken. */
@Injectable({ providedIn: 'root' })
export class ShakeService {
  /** Phones and tablets only: laptops have no motion sensor to shake. */
  readonly supported = typeof DeviceMotionEvent !== 'undefined' && window.matchMedia('(any-pointer: coarse)').matches;
  shake$ = new Subject<void>();
  listening = signal(false);
  /** 0 to 1: how hard the phone is moving relative to the current shake threshold. */
  level = signal(0);

  private handle?: PluginListenerHandle;
  private lastShake = 0;

  async start(sensitivity: Sensitivity): Promise<boolean> {
    if (!this.supported) return false;
    const threshold = THRESHOLD[sensitivity];
    try {
      // iOS sends no motion data until the user allows it, and only asks after a tap.
      const DME = (window as any).DeviceMotionEvent;
      if (typeof DME?.requestPermission === 'function') {
        const answer = await DME.requestPermission();
        if (answer !== 'granted') throw new Error('Motion access denied');
      }
      await this.stop();
      this.handle = await Motion.addListener('accel', (e) => {
        const a = e.acceleration;
        const g = e.accelerationIncludingGravity;
        let mag = 0;
        if (a && (a.x != null || a.y != null || a.z != null)) {
          mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
        } else if (g) {
          mag = Math.abs(Math.hypot(g.x ?? 0, g.y ?? 0, g.z ?? 0) - GRAVITY);
        }
        const lvl = Math.min(1, mag / threshold);
        if (Math.abs(lvl - this.level()) > 0.05) this.level.set(lvl);

        const now = Date.now();
        if (mag > threshold && now - this.lastShake > COOLDOWN_MS) {
          this.lastShake = now;
          this.shake$.next();
        }
      });
      this.listening.set(true);
      return true;
    } catch {
      // Permission denied (iOS) or no motion sensor (desktop): the tap button still works.
      this.listening.set(false);
      return false;
    }
  }

  async stop() {
    await this.handle?.remove();
    this.handle = undefined;
    this.listening.set(false);
    this.level.set(0);
  }
}
