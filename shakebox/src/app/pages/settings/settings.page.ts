import { Component, computed, inject } from '@angular/core';
import { AlertController, IonContent, IonToggle, ToastController } from '@ionic/angular';
import { ChipGroupComponent } from '../../components/chip-group/chip-group.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { ChipOption, Sensitivity, Theme } from '../../models/models';
import { FavoritesService } from '../../services/favorites.service';
import { SettingsService } from '../../services/settings.service';
import { ShakeService } from '../../services/shake.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  imports: [IonContent, IonToggle, ChipGroupComponent, PageHeaderComponent],
})
export class SettingsPage {
  svc = inject(SettingsService);
  shake = inject(ShakeService);
  private fav = inject(FavoritesService);
  private alerts = inject(AlertController);
  private toasts = inject(ToastController);

  s = this.svc.settings;
  level = computed(() => Math.round(this.shake.level() * 100));

  sensitivityOptions: ChipOption[] = [
    { value: 'low', label: 'Firm shake' },
    { value: 'medium', label: 'Normal' },
    { value: 'high', label: 'Gentle shake' },
  ];
  themeOptions: ChipOption[] = [
    { value: 'system', label: 'Match phone' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  /** Listen for shakes here too so people can test their sensitivity setting. */
  async ionViewWillEnter() {
    await this.svc.ready;
    await this.shake.start(this.s().sensitivity);
  }

  ionViewWillLeave() {
    return this.shake.stop();
  }

  async setSensitivity(v: string) {
    await this.svc.patch({ sensitivity: v as Sensitivity });
    await this.shake.start(v as Sensitivity);
  }
  setTheme(v: string) {
    this.svc.patch({ theme: v as Theme });
  }
  setHaptics(ev: Event) {
    this.svc.patch({ haptics: (ev as CustomEvent).detail.checked });
  }

  async confirmReset() {
    const alert = await this.alerts.create({
      header: 'Reset everything?',
      message: 'This deletes your saved recipes and puts every setting back to normal.',
      cssClass: 'sb-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Reset',
          role: 'destructive',
          handler: async () => {
            await this.fav.clear();
            await this.svc.resetSettings();
            const t = await this.toasts.create({ message: 'Everything reset', duration: 1600, position: 'top', cssClass: 'sb-toast' });
            await t.present();
          },
        },
      ],
    });
    await alert.present();
  }
}
