import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { DEFAULT_SETTINGS, Settings } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  settings = signal<Settings>({ ...DEFAULT_SETTINGS });
  craving = signal('any');
  readonly ready: Promise<void>;

  constructor(private storage: StorageService) {
    this.ready = this.load();
    window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => this.applyTheme());
  }

  private async load() {
    const s = await this.storage.get<Partial<Settings>>('settings', {});
    this.settings.set({ ...DEFAULT_SETTINGS, ...s });
    this.craving.set(await this.storage.get<string>('craving', 'any'));
    this.applyTheme();
  }

  async patch(p: Partial<Settings>) {
    this.settings.update((s) => ({ ...s, ...p }));
    await this.storage.set('settings', this.settings());
    this.applyTheme();
  }

  async setCraving(id: string) {
    this.craving.set(id);
    await this.storage.set('craving', id);
  }

  async resetSettings() {
    this.settings.set({ ...DEFAULT_SETTINGS });
    this.craving.set('any');
    await this.storage.remove('settings');
    await this.storage.remove('craving');
    this.applyTheme();
  }

  private applyTheme() {
    const t = this.settings().theme;
    const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    document.body.classList.toggle('dark', t === 'dark' || (t === 'system' && systemDark));
  }
}
