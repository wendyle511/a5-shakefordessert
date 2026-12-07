import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertController, IonContent } from '@ionic/angular';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card.component';
import { Recipe } from '../../models/models';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-saved',
  templateUrl: './saved.page.html',
  imports: [IonContent, RouterLink, PageHeaderComponent, RecipeCardComponent],
})
export class SavedPage {
  fav = inject(FavoritesService);
  private alerts = inject(AlertController);

  query = signal('');
  visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.fav.items();
    return this.fav
      .items()
      .filter((r) => r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.toLowerCase().includes(q)));
  });

  ionViewWillEnter() {
    return this.fav.ready;
  }

  /** "Uh-oh" confirmation: removing a saved recipe can’t be undone. */
  async confirmRemove(recipe: Recipe) {
    const alert = await this.alerts.create({
      header: 'Remove this recipe?',
      message: `${recipe.name} will be removed from your saved list.`,
      cssClass: 'sb-alert',
      buttons: [
        { text: 'Keep it', role: 'cancel' },
        { text: 'Remove', role: 'destructive', handler: () => this.fav.remove(recipe.id) },
      ],
    });
    await alert.present();
  }
}
