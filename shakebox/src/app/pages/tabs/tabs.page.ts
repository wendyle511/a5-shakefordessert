import { Component, signal } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cube, heart, options } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button [layout]="wide() ? 'icon-start' : 'icon-top'" tab="shake">
          <ion-icon name="cube"></ion-icon>
          <ion-label>Shake</ion-label>
        </ion-tab-button>
        <ion-tab-button [layout]="wide() ? 'icon-start' : 'icon-top'" tab="saved">
          <ion-icon name="heart"></ion-icon>
          <ion-label>Saved</ion-label>
        </ion-tab-button>
        <ion-tab-button [layout]="wide() ? 'icon-start' : 'icon-top'" tab="settings">
          <ion-icon name="options"></ion-icon>
          <ion-label>Settings</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  private query = window.matchMedia('(min-width: 900px)');
  /** Computer-width screens show the tabs along the top, with icons beside the labels. */
  wide = signal(this.query.matches);

  constructor() {
    this.query.addEventListener('change', (e) => this.wide.set(e.matches));
    addIcons({ cube, heart, options });
  }
}
