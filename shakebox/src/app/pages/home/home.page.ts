import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ChipGroupComponent } from '../../components/chip-group/chip-group.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card.component';
import { CRAVINGS, ChipOption, Recipe } from '../../models/models';
import { sleep } from '../../models/util';
import { FavoritesService } from '../../services/favorites.service';
import { FeedbackService } from '../../services/feedback.service';
import { RecipesService } from '../../services/recipes.service';
import { SettingsService } from '../../services/settings.service';
import { ShakeService } from '../../services/shake.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  imports: [IonContent, ChipGroupComponent, PageHeaderComponent, RecipeCardComponent],
})
export class HomePage {
  settings = inject(SettingsService);
  fav = inject(FavoritesService);
  private recipes = inject(RecipesService);
  private shake = inject(ShakeService);
  private fx = inject(FeedbackService);
  private toasts = inject(ToastController);

  phase = signal<'idle' | 'shaking' | 'revealed'>('idle');
  current = signal<Recipe | null>(null);
  busy = signal(false);
  error = signal('');
  announce = signal('');

  readonly motionSupported = this.shake.supported;
  readonly craving = this.settings.craving;
  readonly cravingOptions: ChipOption[] = CRAVINGS.map((c) => ({ value: c.id, label: c.label, emoji: c.emoji }));

  boxEmoji = computed(() => this.current()?.emoji ?? '🧁');
  tagText = computed(() => {
    switch (this.phase()) {
      case 'shaking':
        return 'Rattling…';
      case 'revealed':
        return this.shake.listening() ? 'Shake again' : 'Open again';
      default:
        return this.shake.listening() ? 'Shake me' : this.motionSupported ? 'Tap me' : 'Click me';
    }
  });
  hint = computed(() =>
    this.shake.listening()
      ? 'Shake your phone, or tap the box.'
      : this.motionSupported
      ? 'Tap the box. Allow motion access to shake instead.'
      : 'Click the box to open it.'
  );

  private seen = new Set<string>();
  private shakeSub?: Subscription;

  // Only listen for shakes while this tab is on screen.
  async ionViewWillEnter() {
    await Promise.all([this.settings.ready, this.fav.ready]);
    this.shakeSub ??= this.shake.shake$.subscribe(() => this.roll());
    await this.shake.start(this.settings.settings().sensitivity);
  }

  async ionViewWillLeave() {
    this.shakeSub?.unsubscribe();
    this.shakeSub = undefined;
    await this.shake.stop();
  }

  setCraving(id: string) {
    this.settings.setCraving(id);
    this.seen.clear();
  }

  async onBoxTap() {
    // iOS only grants motion access after a tap, so retry listening here.
    if (!this.shake.listening() && this.motionSupported) {
      this.shakeSub ??= this.shake.shake$.subscribe(() => this.roll());
      await this.shake.start(this.settings.settings().sensitivity);
    }
    await this.roll();
  }

  async toggleSave(recipe: Recipe) {
    const saved = await this.fav.toggle(recipe);
    const t = await this.toasts.create({
      message: saved ? 'Saved to your recipes' : 'Removed from your recipes',
      duration: 1600,
      position: 'top',
      cssClass: 'sb-toast',
    });
    await t.present();
  }

  async roll() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.phase.set('shaking');
    this.announce.set('Shaking the box.');
    this.fx.rattle();
    try {
      const craving = CRAVINGS.find((c) => c.id === this.craving()) ?? CRAVINGS[0];
      const [recipe] = await Promise.all([this.recipes.random(craving, this.seen), sleep(1000)]);
      this.current.set(recipe);
      this.phase.set('revealed');
      this.fx.reveal();
      this.announce.set(`${recipe.name}. ${recipe.ingredients.length} ingredients.`);
      setTimeout(() => {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        document.getElementById('result')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, 150);
    } catch (e: any) {
      console.error('Shake failed', e);
      this.phase.set(this.current() ? 'revealed' : 'idle');
      const msg = 'Couldn’t fetch a recipe. Check your connection and shake again.';
      this.error.set(msg);
      this.announce.set(msg);
    } finally {
      this.busy.set(false);
    }
  }
}
