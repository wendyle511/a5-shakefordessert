import { Component, input, output } from '@angular/core';
import { Recipe } from '../../models/models';

/** Re-used recipe card: the reveal on Shake and every row on Saved. */
@Component({
  selector: 'app-recipe-card',
  templateUrl: './recipe-card.component.html',
})
export class RecipeCardComponent {
  recipe = input.required<Recipe>();
  saved = input(false);
  saveToggle = output<void>();
}
