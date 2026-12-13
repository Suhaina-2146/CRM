import { DOCUMENT } from '@angular/common';
import { Service, computed, effect, inject, signal } from '@angular/core';
import { CF_CONSTANTS } from '../constants/app.constants';
import { StorageService } from './storage.service';

export type ThemePreference = 'dark' | 'light' | 'system';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(StorageService);
  private readonly mediaQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  private readonly systemPrefersDark = signal<boolean>(this.mediaQuery?.matches ?? true);
  readonly preference = signal<ThemePreference>(this.loadInitialPreference());

  readonly resolvedTheme = computed<'dark' | 'light'>(() => {
    const pref = this.preference();
    if (pref === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return pref;
  });

  readonly isDark = computed(() => this.resolvedTheme() === 'dark');

  constructor() {
    this.mediaQuery?.addEventListener('change', (event) => {
      this.systemPrefersDark.set(event.matches);
    });

    effect(() => {
      const theme = this.resolvedTheme();
      const root = this.document.documentElement;
      root.setAttribute('data-theme', theme);
      root.classList.toggle('dark', theme === 'dark');
    });
  }

  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
    this.storage.set(CF_CONSTANTS.THEME_KEY, preference);
  }

  toggleTheme(): void {
    this.setPreference(this.resolvedTheme() === 'dark' ? 'light' : 'dark');
  }

  private loadInitialPreference(): ThemePreference {
    const saved = this.storage.get<ThemePreference>(CF_CONSTANTS.THEME_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system') {
      return saved;
    }
    // Dark is default in ConnectFlow CRM
    return 'dark';
  }
}
