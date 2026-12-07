import { Injectable } from '@angular/core';
import { Craving, Recipe } from '../models/models';
import { pickRandom } from '../models/util';

const MEALDB = 'https://www.themealdb.com/api/json/v1/1';

interface Candidate {
  id: string;
  recipe?: Recipe; // already loaded (keyword searches return full recipes)
}

/** Dessert recipes from TheMealDB (free, no API key, CORS enabled). */
@Injectable({ providedIn: 'root' })
export class RecipesService {
  private cache = new Map<string, Candidate[]>();

  /** Pick a random dessert recipe for a craving, avoiding ones already shown (the `seen` set). */
  async random(craving: Craving, seen: Set<string>): Promise<Recipe> {
    let pool = await this.candidates(craving);
    if (!pool.length && craving.id !== 'any') {
      pool = await this.candidates({ id: 'any', label: '', emoji: '' }); // nothing matched: fall back to any dessert
    }
    if (!pool.length) throw new Error('No recipes found');

    let fresh = pool.filter((c) => !seen.has(c.id));
    if (!fresh.length) {
      seen.clear();
      fresh = pool;
    }
    const choice = pickRandom(fresh);
    seen.add(choice.id);
    return choice.recipe ?? (await this.lookup(choice.id));
  }

  private async candidates(craving: Craving): Promise<Candidate[]> {
    const cached = this.cache.get(craving.id);
    if (cached) return cached;

    let list: Candidate[];
    if (craving.keywords?.length) {
      // one search per keyword, in parallel; keep only Dessert-category results
      const results = await Promise.allSettled(
        craving.keywords.map((k) => this.getJson(`${MEALDB}/search.php?s=${encodeURIComponent(k)}`))
      );
      if (results.every((r) => r.status === 'rejected')) throw new Error('Couldn’t reach the recipe service');
      const byId = new Map<string, Candidate>();
      for (const r of results) {
        if (r.status !== 'fulfilled') continue;
        for (const m of r.value.meals ?? []) {
          if (m.strCategory === 'Dessert') byId.set(m.idMeal, { id: m.idMeal, recipe: this.toRecipe(m) });
        }
      }
      list = [...byId.values()];
    } else {
      const json = await this.getJson(`${MEALDB}/filter.php?c=Dessert`);
      list = (json.meals ?? []).map((m: any) => ({ id: m.idMeal as string }));
    }
    if (list.length) this.cache.set(craving.id, list);
    return list;
  }

  private async lookup(id: string): Promise<Recipe> {
    const json = await this.getJson(`${MEALDB}/lookup.php?i=${id}`);
    const meal = json.meals?.[0];
    if (!meal) throw new Error('Recipe not found');
    return this.toRecipe(meal);
  }

  private toRecipe(m: any): Recipe {
    const ingredients: string[] = [];
    for (let i = 1; i <= 20; i++) {
      const name = (m[`strIngredient${i}`] ?? '').trim();
      if (!name) continue;
      ingredients.push(`${(m[`strMeasure${i}`] ?? '').trim()} ${name}`.trim());
    }
    return {
      id: String(m.idMeal),
      name: m.strMeal,
      emoji: this.emojiFor(m.strMeal),
      image: m.strMealThumb ? `${m.strMealThumb}/medium` : '',
      category: m.strCategory ?? 'Dessert',
      area: m.strArea && m.strArea !== 'Unknown' ? m.strArea : '',
      ingredients,
      steps: this.toSteps(m.strInstructions ?? ''),
      link: m.strSource || `https://www.themealdb.com/meal/${m.idMeal}`,
      video: m.strYoutube || undefined,
    };
  }

  private toSteps(text: string): string[] {
    let steps = text
      .split(/\r?\n+/)
      .map((s) => s.trim())
      .filter((s) => s && !/^(step\s*)?\d+[.):]?$/i.test(s))
      .map((s) => s.replace(/^(step\s*\d+[.):]?\s*|\d+[.)]\s+)/i, ''));
    if (steps.length <= 2 && text.length > 200) {
      steps = text.match(/[^.!?]+[.!?]+(\s|$)/g)?.map((s) => s.trim()) ?? steps;
    }
    return steps;
  }

  private emojiFor(name: string): string {
    const n = name.toLowerCase();
    if (/cheesecake|cake/.test(n)) return '🍰';
    if (/pie|tart|crumble/.test(n)) return '🥧';
    if (/cookie|biscuit|brownie|flapjack|shortbread/.test(n)) return '🍪';
    if (/chocolate|cocoa/.test(n)) return '🍫';
    if (/pancake|crepe|waffle/.test(n)) return '🥞';
    if (/pudding|custard|cream|trifle|fool|flan/.test(n)) return '🍮';
    if (/donut|doughnut|beignet/.test(n)) return '🍩';
    if (/berry|strawberry|cherry/.test(n)) return '🍓';
    if (/apple|pear|peach|lemon|banana|fruit/.test(n)) return '🍎';
    return '🧁';
  }

  private async getJson(url: string): Promise<any> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }
}
