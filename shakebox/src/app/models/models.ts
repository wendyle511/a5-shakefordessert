export type Sensitivity = 'low' | 'medium' | 'high';
export type Theme = 'system' | 'light' | 'dark';

/** A dessert recipe from TheMealDB. */
export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  image: string;
  category: string;
  area: string;
  ingredients: string[];
  steps: string[];
  link: string;
  video?: string;
  savedAt?: number;
}

export interface Settings {
  sensitivity: Sensitivity;
  haptics: boolean;
  theme: Theme;
}

/** A dessert craving. Keywords are searched on TheMealDB; "any" draws from the whole Dessert category. */
export interface Craving {
  id: string;
  label: string;
  emoji: string;
  keywords?: string[];
}

export const CRAVINGS: Craving[] = [
  { id: 'any', label: 'Surprise me', emoji: '🎲' },
  { id: 'chocolate', label: 'Chocolate', emoji: '🍫', keywords: ['chocolate', 'brownie', 'cocoa'] },
  { id: 'fruity', label: 'Fruity', emoji: '🍓', keywords: ['apple', 'berry', 'lemon', 'banana', 'pear', 'cherry', 'peach', 'rhubarb'] },
  { id: 'cakes', label: 'Cakes & pies', emoji: '🍰', keywords: ['cake', 'pie', 'tart', 'cheesecake'] },
  { id: 'cookies', label: 'Cookies & bars', emoji: '🍪', keywords: ['cookie', 'biscuit', 'flapjack', 'shortbread'] },
  { id: 'creamy', label: 'Creamy & puddings', emoji: '🍮', keywords: ['pudding', 'custard', 'cream', 'trifle', 'fool'] },
  { id: 'pancakes', label: 'Pancakes & crepes', emoji: '🥞', keywords: ['pancake', 'crepe', 'waffle', 'beignet', 'doughnut'] },
];

export const DEFAULT_SETTINGS: Settings = {
  sensitivity: 'medium',
  haptics: true,
  theme: 'system',
};

export interface ChipOption {
  value: string;
  label: string;
  emoji?: string;
}
