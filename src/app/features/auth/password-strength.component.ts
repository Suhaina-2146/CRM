import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cf-password-strength',
  template: `
    <div class="pw-meter">
      <div class="pw-meter__bars" aria-hidden="true">
        @for (seg of [1, 2, 3, 4]; track seg) {
          <span
            class="pw-meter__bar"
            [class.is-weak]="score() === 1 && seg === 1"
            [class.is-fair]="score() === 2 && seg <= 2"
            [class.is-good]="score() === 3 && seg <= 3"
            [class.is-strong]="score() === 4 && seg <= 4"
          ></span>
        }
      </div>

      <div class="pw-meter__head">
        <span>Password strength</span>
        <strong [class]="'pw-label--' + score()">{{ strengthLabel() }}</strong>
      </div>

      <ul class="pw-checks">
        <li [class.is-met]="checks().minLen">
          <i [class]="checks().minLen ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
          <span>8+ characters</span>
        </li>
        <li [class.is-met]="checks().upper">
          <i [class]="checks().upper ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
          <span>Uppercase letter</span>
        </li>
        <li [class.is-met]="checks().number">
          <i [class]="checks().number ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
          <span>Number</span>
        </li>
        <li [class.is-met]="checks().symbol">
          <i [class]="checks().symbol ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
          <span>Symbol (!&#64;#$%)</span>
        </li>
      </ul>
    </div>
  `,
  styles: `
    .pw-meter {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: var(--radius-control);
      background: var(--bg-base);
      border: 1px solid var(--border);
    }

    .pw-meter__bars {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .pw-meter__bar {
      height: 4px;
      border-radius: var(--radius-pill);
      background: var(--neutral-soft);
      transition: background-color var(--motion-fast);
    }

    .pw-meter__bar.is-weak { background: var(--danger); }
    .pw-meter__bar.is-fair { background: var(--warning); }
    .pw-meter__bar.is-good { background: var(--accent); }
    .pw-meter__bar.is-strong { background: var(--success); }

    .pw-meter__head {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--text-secondary);
    }

    .pw-label--1 { color: var(--danger); }
    .pw-label--2 { color: var(--warning); }
    .pw-label--3 { color: var(--accent); }
    .pw-label--4 { color: var(--success); }

    .pw-checks {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4px 10px;
      font-size: 11.5px;
      color: var(--text-muted);
    }

    .pw-checks li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .pw-checks li.is-met {
      color: var(--success);
    }
  `,
})
export class PasswordStrengthComponent {
  readonly password = input<string>('');

  protected readonly checks = computed(() => {
    const pw = this.password();
    return {
      minLen: pw.length >= 8,
      upper: /[A-Z]/.test(pw),
      number: /\d/.test(pw),
      symbol: /[^A-Za-z0-9]/.test(pw),
    };
  });

  protected readonly score = computed(() => {
    const c = this.checks();
    return Number(c.minLen) + Number(c.upper) + Number(c.number) + Number(c.symbol);
  });

  protected readonly strengthLabel = computed(() => {
    switch (this.score()) {
      case 4:
        return 'Strong';
      case 3:
        return 'Good';
      case 2:
        return 'Fair';
      case 1:
        return 'Weak';
      default:
        return 'Enter password';
    }
  });
}
