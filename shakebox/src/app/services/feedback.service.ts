import { Injectable } from '@angular/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { SettingsService } from './settings.service';

/** Small vibrations that confirm the shake and the reveal. */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  constructor(private settings: SettingsService) {}

  async rattle() {
    if (!this.settings.settings().haptics) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Heavy });
    } catch {}
  }

  async reveal() {
    if (!this.settings.settings().haptics) return;
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {}
  }
}
