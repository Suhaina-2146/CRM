import { Component, computed, input } from '@angular/core';
import { InitialsPipe } from '../../pipes/initials.pipe';

export type CfAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type CfPresenceStatus = 'online' | 'away' | 'busy' | 'offline' | 'none';

const FALLBACK_COLORS = [
  '#3B6FFF',
  '#0EA5E9',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#F43F5E',
  '#06B6D4',
];

@Component({
  selector: 'cf-avatar',
  imports: [InitialsPipe],
  template: `
    <span
      [class]="'cf-avatar cf-avatar--' + size()"
      [style.background]="src() ? 'transparent' : resolvedColor()"
      [attr.title]="name()"
    >
      @if (src()) {
        <img [src]="src()" [alt]="name()" class="cf-avatar__img" />
      } @else {
        <span class="cf-avatar__initials">{{ name() | initials }}</span>
      }
      @if (status() !== 'none') {
        <span
          [class]="'cf-avatar__dot cf-avatar__dot--' + status()"
          [attr.aria-label]="status()"
        ></span>
      }
    </span>
  `,
  styles: `
    .cf-avatar {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-pill);
      color: #FFFFFF;
      font-family: var(--font-heading);
      font-weight: 600;
      flex-shrink: 0;
      user-select: none;
    }

    .cf-avatar--xs { width: 24px; height: 24px; font-size: 10px; }
    .cf-avatar--sm { width: 30px; height: 30px; font-size: 11px; }
    .cf-avatar--md { width: 36px; height: 36px; font-size: 13px; }
    .cf-avatar--lg { width: 46px; height: 46px; font-size: 15px; }
    .cf-avatar--xl { width: 64px; height: 64px; font-size: 20px; }

    .cf-avatar__img {
      width: 100%;
      height: 100%;
      border-radius: var(--radius-pill);
      object-fit: cover;
    }

    .cf-avatar__dot {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 28%;
      height: 28%;
      min-width: 8px;
      min-height: 8px;
      border-radius: 50%;
      border: 2px solid var(--bg-surface);
    }

    .cf-avatar__dot--online { background: var(--success); }
    .cf-avatar__dot--away { background: var(--warning); }
    .cf-avatar__dot--busy { background: var(--danger); }
    .cf-avatar__dot--offline { background: var(--text-muted); }
  `,
})
export class CfAvatarComponent {
  readonly name = input('User');
  readonly src = input<string | undefined>(undefined);
  readonly color = input<string | undefined>(undefined);
  readonly size = input<CfAvatarSize>('md');
  readonly status = input<CfPresenceStatus>('none');

  protected readonly resolvedColor = computed(() => {
    if (this.color()) return this.color()!;
    const text = this.name();
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
  });
}
