import { Component, input, output } from '@angular/core';
import { ChipOption } from '../../models/models';

/** Re-used pill selector: dessert categories on Shake, shake sensitivity and theme in Settings. */
@Component({
  selector: 'app-chip-group',
  template: `
    <div class="chips" [class.chips--center]="center()" role="group" [attr.aria-label]="label()">
      @for (o of options(); track o.value) {
        <button type="button" class="chip" [attr.aria-pressed]="o.value === value()" (click)="changed.emit(o.value)">
          @if (o.emoji) {
            <span aria-hidden="true">{{ o.emoji }}</span>
          }
          {{ o.label }}
        </button>
      }
    </div>
  `,
})
export class ChipGroupComponent {
  options = input.required<ChipOption[]>();
  value = input.required<string>();
  label = input.required<string>();
  center = input(false);
  changed = output<string>();
}
