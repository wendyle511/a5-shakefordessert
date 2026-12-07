import { Component, input } from '@angular/core';

/** Re-used centered title block at the top of every page. */
@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <img class="page-header__treats" src="assets/treats.svg" alt="" width="210" height="64" />
      <h1>{{ title() }}</h1>
      @if (subtitle()) {
        <p class="page-header__sub">{{ subtitle() }}</p>
      }
    </header>
  `,
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input('');
}
