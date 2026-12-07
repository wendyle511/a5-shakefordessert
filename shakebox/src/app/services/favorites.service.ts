import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { Recipe } from '../models/models';

const KEY = 'recipes';

/** Saved recipes, stored as a JSON string in Preferences so they survive a refresh. */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  items = signal<Recipe[]>([]);
  readonly ready: Promise<void>;

  constructor(private storage: StorageService) {
    this.ready = this.load();
  }

  private async load() {
    this.items.set(await this.storage.get<Recipe[]>(KEY, []));
  }

  isSaved(id: string): boolean {
    return this.items().some((r) => r.id === id);
  }

  /** Returns true if the recipe is now saved. */
  async toggle(recipe: Recipe): Promise<boolean> {
    if (this.isSaved(recipe.id)) {
      await this.remove(recipe.id);
      return false;
    }
    this.items.update((list) => [{ ...recipe, savedAt: Date.now() }, ...list]);
    await this.persist();
    return true;
  }

  async remove(id: string) {
    this.items.update((list) => list.filter((r) => r.id !== id));
    await this.persist();
  }

  async clear() {
    this.items.set([]);
    await this.storage.remove(KEY);
  }

  private persist() {
    return this.storage.set(KEY, this.items());
  }
}
