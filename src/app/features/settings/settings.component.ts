import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CF_CONSTANTS } from '../../core/constants/app.constants';
import { ROLES, UserRole } from '../../core/constants/roles';
import { User } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { StorageService } from '../../core/services/storage.service';
import { ThemePreference, ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import {
  CfAvatarComponent,
  CfButtonComponent,
  CfCardComponent,
  CfDataTableComponent,
  CfInputComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSelectComponent,
  CfSelectOption,
  CfTableColumn,
  CfTabsComponent,
  CfTabItem,
} from '../../shared';
import { PasswordStrengthComponent } from '../auth/password-strength.component';

@Component({
  selector: 'cf-settings',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CfAvatarComponent,
    CfButtonComponent,
    CfCardComponent,
    CfDataTableComponent,
    CfInputComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSelectComponent,
    CfTabsComponent,
    PasswordStrengthComponent,
  ],
  template: `
    <cf-page-header
      title="Account & Settings"
      description="Manage your profile, password, appearance preferences, organization, and access roles."
    >
      <div page-filters class="w-100">
        <cf-tabs [items]="tabs()" [(activeTab)]="activeTab" variant="underline" />
      </div>
    </cf-page-header>

    @switch (activeTab()) {
      @case ('profile') {
        <div class="row g-4">
          <div class="col-12 col-lg-4">
            <cf-card title="Avatar & Identity" subtitle="Preview your workspace badge">
              <div class="d-flex flex-column align-items-center text-center gap-3">
                <cf-avatar [name]="profileForm.controls.name.value" [color]="avatarColor()" size="xl" status="online" />
                <div>
                  <strong>{{ profileForm.controls.name.value }}</strong>
                  <span class="d-block" style="font-size: var(--text-xs); color: var(--text-secondary);">
                    {{ auth.currentUser()?.email }}
                  </span>
                </div>
                <div class="d-flex gap-2">
                  @for (c of avatarPalette; track c) {
                    <button
                      type="button"
                      class="color-swatch"
                      [style.background]="c"
                      [class.is-active]="avatarColor() === c"
                      (click)="avatarColor.set(c)"
                      [attr.aria-label]="'Pick avatar color ' + c"
                    ></button>
                  }
                </div>
              </div>
            </cf-card>
          </div>
          <div class="col-12 col-lg-8">
            <cf-card title="Personal Details">
              <form [formGroup]="profileForm" class="row g-3" (ngSubmit)="saveProfile()">
                <div class="col-12 col-md-6">
                  <cf-input label="Full Name" [required]="true" formControlName="name" />
                </div>
                <div class="col-12 col-md-6">
                  <cf-input label="Phone" formControlName="phone" />
                </div>
                <div class="col-12 col-md-6">
                  <cf-input label="Designation" formControlName="designation" />
                </div>
                <div class="col-12 col-md-6">
                  <cf-input label="Department" formControlName="department" />
                </div>
                <div class="col-12 d-flex justify-content-end">
                  <cf-button type="submit" variant="primary" icon="bi-check2">Save Profile</cf-button>
                </div>
              </form>
            </cf-card>
          </div>
        </div>
      }

      @case ('account') {
        <div class="row g-4">
          <div class="col-12 col-lg-6">
            <cf-card title="Change Password" subtitle="Update workspace credentials">
              <div class="d-flex flex-column gap-3">
                <cf-input label="Current Password" type="password" [ngModel]="currentPw()" (ngModelChange)="currentPw.set($event)" />
                <cf-input label="New Password" type="password" [ngModel]="newPw()" (ngModelChange)="newPw.set($event)" />
                <cf-password-strength [password]="newPw()" />
                <cf-button variant="primary" icon="bi-shield-check" (clicked)="savePassword()">Update Password</cf-button>
              </div>
            </cf-card>
          </div>

          <div class="col-12 col-lg-6 d-flex flex-column gap-4">
            <cf-card title="Preferences & Notifications">
              <div class="d-flex flex-column gap-3">
                <cf-select label="Timezone" [options]="timezoneOptions" [ngModel]="timezone()" (ngModelChange)="timezone.set($event ?? 'UTC')" />
                <label class="toggle-row">
                  <span>Email digest for lead assignments</span>
                  <input type="checkbox" [ngModel]="notifyLeads()" (ngModelChange)="notifyLeads.set($event)" />
                </label>
                <label class="toggle-row">
                  <span>Desktop alerts for SLA ticket updates</span>
                  <input type="checkbox" [ngModel]="notifyTickets()" (ngModelChange)="notifyTickets.set($event)" />
                </label>
              </div>
            </cf-card>

            <cf-card title="Demo Workspace Data" subtitle="Restore initial seed records in localStorage">
              <cf-button variant="danger" icon="bi-arrow-counterclockwise" (clicked)="resetDemoData()">
                Reset Demo Data
              </cf-button>
            </cf-card>
          </div>
        </div>
      }

      @case ('appearance') {
        <div class="row g-4">
          <div class="col-12 col-lg-8">
            <cf-card title="Theme Mode" subtitle="Switch between Dark, Light, or OS System preference">
              <div class="row g-3">
                @for (t of themeCards; track t.id) {
                  <div class="col-12 col-md-4">
                    <button
                      type="button"
                      class="theme-card"
                      [class.is-active]="theme.preference() === t.id"
                      (click)="theme.setPreference(t.id)"
                    >
                      <div [class]="'theme-preview theme-preview--' + t.id">
                        <span></span><span></span>
                      </div>
                      <strong>{{ t.label }}</strong>
                      <span>{{ t.desc }}</span>
                    </button>
                  </div>
                }
              </div>
            </cf-card>
          </div>
          <div class="col-12 col-lg-4">
            <cf-card title="Layout Preferences">
              <div class="d-flex flex-column gap-3">
                <label class="toggle-row">
                  <span>Collapse sidebar by default</span>
                  <input type="checkbox" [ngModel]="defaultCollapsed()" (ngModelChange)="toggleDefaultSidebar($event)" />
                </label>
                <cf-select
                  label="Table Density"
                  [options]="densityOptions"
                  [ngModel]="density()"
                  (ngModelChange)="setDensity($event)"
                />
              </div>
            </cf-card>
          </div>
        </div>
      }

      @case ('organization') {
        <cf-card title="Organization Profile" subtitle="Admin workspace configuration">
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <cf-input label="Organization Name" [ngModel]="orgName()" (ngModelChange)="orgName.set($event)" />
            </div>
            <div class="col-12 col-md-6">
              <cf-input label="Billing & Support Email" [ngModel]="orgEmail()" (ngModelChange)="orgEmail.set($event)" />
            </div>
            <div class="col-12 col-md-6">
              <cf-input label="Primary Phone" [ngModel]="orgPhone()" (ngModelChange)="orgPhone.set($event)" />
            </div>
            <div class="col-12 col-md-6">
              <cf-input label="Headquarters Address" [ngModel]="orgAddress()" (ngModelChange)="orgAddress.set($event)" />
            </div>
            <div class="col-12 d-flex justify-content-end">
              <cf-button variant="primary" icon="bi-check2" (clicked)="saveOrganization()">Save Organization</cf-button>
            </div>
          </div>
        </cf-card>
      }

      @case ('users') {
        <cf-data-table
          [columns]="userColumns"
          [rows]="store.users()"
          [total]="store.users().length"
          [selectable]="false"
          (rowClick)="openEditUser($event)"
        />

        <cf-modal [open]="!!editingUser()" title="Edit User Role & Status" size="sm" (closed)="editingUser.set(null)">
          <div class="d-flex flex-column gap-3">
            <cf-select label="Role" [options]="roleOptions" [ngModel]="editUserRole()" (ngModelChange)="editUserRole.set($event ?? 'employee')" />
            <label class="toggle-row">
              <span>Account Active</span>
              <input type="checkbox" [ngModel]="editUserActive()" (ngModelChange)="editUserActive.set($event)" />
            </label>
          </div>
          <div modal-footer class="d-flex gap-2">
            <cf-button variant="secondary" (clicked)="editingUser.set(null)">Cancel</cf-button>
            <cf-button variant="primary" (clicked)="saveUserRole()">Save</cf-button>
          </div>
        </cf-modal>
      }

      @case ('permissions') {
        <cf-card title="Role Permissions Matrix" subtitle="Module access enforced across routes and layouts">
          <div class="table-responsive">
            <table class="perm-table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Admin</th>
                  <th>Employee</th>
                  <th>Customer</th>
                </tr>
              </thead>
              <tbody>
                @for (row of permissionMatrix; track row.module) {
                  <tr>
                    <td><strong>{{ row.module }}</strong></td>
                    <td><i [class]="row.admin ? 'bi bi-check-circle-fill text-success' : 'bi bi-dash text-muted'"></i></td>
                    <td><i [class]="row.employee ? 'bi bi-check-circle-fill text-success' : 'bi bi-dash text-muted'"></i></td>
                    <td><i [class]="row.customer ? 'bi bi-check-circle-fill text-success' : 'bi bi-dash text-muted'"></i></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </cf-card>
      }
    }
  `,
  styles: `
    .color-swatch {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid transparent;
    }

    .color-swatch.is-active {
      border-color: var(--text-primary);
      transform: scale(1.12);
    }

    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: var(--text-xs);
      cursor: pointer;
    }

    .toggle-row input {
      accent-color: var(--primary);
    }

    .theme-card {
      width: 100%;
      padding: 12px;
      border-radius: var(--radius-card);
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .theme-card.is-active {
      border-color: var(--accent);
      box-shadow: var(--focus-ring);
    }

    .theme-card strong {
      font-size: var(--text-sm);
      color: var(--text-primary);
    }

    .theme-card span {
      font-size: 11.5px;
      color: var(--text-secondary);
    }

    .theme-preview {
      height: 54px;
      border-radius: 8px;
      padding: 8px;
      margin-bottom: 6px;
      display: flex;
      gap: 6px;
      border: 1px solid var(--border);
    }

    .theme-preview--dark { background: #060A18; }
    .theme-preview--light { background: #F4F7FC; }
    .theme-preview--system { background: linear-gradient(135deg, #060A18 50%, #F4F7FC 50%); }

    .theme-preview span:first-child {
      width: 24%;
      border-radius: 4px;
      background: #3B6FFF;
    }

    .theme-preview span:last-child {
      flex: 1;
      border-radius: 4px;
      background: rgba(148, 163, 184, 0.25);
    }

    .perm-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--text-sm);
    }

    .perm-table th,
    .perm-table td {
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
      text-align: center;
    }

    .perm-table th:first-child,
    .perm-table td:first-child {
      text-align: left;
    }

    .text-success { color: var(--success); }
    .text-muted { color: var(--text-muted); }
  `,
})
export class SettingsComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly store = inject(CrmDataStore);
  private readonly storage = inject(StorageService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly activeTab = signal('profile');
  protected readonly avatarPalette = ['#3B6FFF', '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B', '#F43F5E'];
  protected readonly avatarColor = signal(this.auth.currentUser()?.avatarColor ?? '#3B6FFF');

  protected readonly currentPw = signal('');
  protected readonly newPw = signal('');
  protected readonly timezone = signal('America/New_York');
  protected readonly notifyLeads = signal(true);
  protected readonly notifyTickets = signal(true);

  protected readonly defaultCollapsed = signal(
    this.storage.get<boolean>(CF_CONSTANTS.SIDEBAR_KEY) ?? false,
  );
  protected readonly density = signal<'comfortable' | 'compact'>(
    this.storage.get<'comfortable' | 'compact'>(CF_CONSTANTS.DENSITY_KEY) ?? 'comfortable',
  );

  protected readonly orgName = signal('ConnectFlow Technologies Inc.');
  protected readonly orgEmail = signal('ops@connectflow.demo');
  protected readonly orgPhone = signal('+1 (555) 890-2400');
  protected readonly orgAddress = signal('450 Mission St, Suite 900, San Francisco, CA');

  protected readonly editingUser = signal<User | null>(null);
  protected readonly editUserRole = signal<UserRole>('employee');
  protected readonly editUserActive = signal(true);

  protected readonly isAdmin = computed(() => this.auth.userRole() === 'admin');

  protected readonly tabs = computed<CfTabItem[]>(() => [
    { id: 'profile', label: 'My Profile', icon: 'bi-person' },
    { id: 'account', label: 'Account Settings', icon: 'bi-shield-lock' },
    { id: 'appearance', label: 'Appearance', icon: 'bi-palette' },
    ...(this.isAdmin()
      ? [
          { id: 'organization', label: 'Organization', icon: 'bi-building' },
          { id: 'users', label: 'User Management', icon: 'bi-people' },
          { id: 'permissions', label: 'Permissions', icon: 'bi-key' },
        ]
      : []),
  ]);

  protected readonly profileForm = this.fb.nonNullable.group({
    name: [this.auth.currentUser()?.name ?? '', Validators.required],
    phone: [this.auth.currentUser()?.phone ?? ''],
    designation: [this.auth.currentUser()?.designation ?? ''],
    department: [this.auth.currentUser()?.department ?? ''],
  });

  protected readonly timezoneOptions: CfSelectOption[] = [
    { label: 'America/New_York (EST)', value: 'America/New_York' },
    { label: 'Asia/Kolkata (IST)', value: 'Asia/Kolkata' },
    { label: 'Europe/London (GMT)', value: 'Europe/London' },
    { label: 'UTC', value: 'UTC' },
  ];

  protected readonly densityOptions: CfSelectOption<'comfortable' | 'compact'>[] = [
    { label: 'Comfortable', value: 'comfortable' },
    { label: 'Compact', value: 'compact' },
  ];

  protected readonly roleOptions: CfSelectOption<UserRole>[] = [
    { label: ROLES.admin.label, value: 'admin' },
    { label: ROLES.employee.label, value: 'employee' },
    { label: ROLES.customer.label, value: 'customer' },
  ];

  protected readonly themeCards: Array<{ id: ThemePreference; label: string; desc: string }> = [
    { id: 'dark', label: 'Dark Mode', desc: 'Deep navy enterprise canvas' },
    { id: 'light', label: 'Light Mode', desc: 'Crisp high-contrast daylight' },
    { id: 'system', label: 'System Sync', desc: 'Follows OS preference' },
  ];

  protected readonly userColumns: CfTableColumn<User>[] = [
    { key: 'id', label: 'ID', mono: true, width: '100px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', mono: true },
    { key: 'role', label: 'Role', type: 'badge' },
    { key: 'department', label: 'Department' },
  ];

  protected readonly permissionMatrix = [
    { module: 'Dashboard', admin: true, employee: true, customer: false },
    { module: 'Customers & Leads', admin: true, employee: true, customer: false },
    { module: 'Tasks & Calendar', admin: true, employee: true, customer: false },
    { module: 'Support Tickets', admin: true, employee: true, customer: true },
    { module: 'Employees Directory', admin: true, employee: false, customer: false },
    { module: 'Reports & Activity Logs', admin: true, employee: false, customer: false },
    { module: 'Organization & User Roles', admin: true, employee: false, customer: false },
  ];

  protected saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.auth.updateCurrentUser({
      ...this.profileForm.getRawValue(),
      avatarColor: this.avatarColor(),
    });
    this.toast.success('Profile updated', 'Your changes have been saved.');
  }

  protected savePassword(): void {
    if (this.newPw().length < 8) {
      this.toast.warning('Weak password', 'New password must be at least 8 characters.');
      return;
    }
    this.currentPw.set('');
    this.newPw.set('');
    this.toast.success('Password updated', 'Credentials updated for this demo session.');
  }

  protected async resetDemoData(): Promise<void> {
    const ok = await this.confirm.open({
      title: 'Reset all demo data?',
      message: 'This restores the default seed dataset across customers, leads, tasks, employees, tickets, and logs.',
      confirmLabel: 'Reset Demo Data',
      tone: 'danger',
    });
    if (!ok) return;
    this.store.resetDemoData();
    this.toast.success('Demo data restored', 'Seed records refreshed in localStorage.');
  }

  protected toggleDefaultSidebar(val: boolean): void {
    this.defaultCollapsed.set(val);
    this.storage.set(CF_CONSTANTS.SIDEBAR_KEY, val);
    this.toast.info('Saved', 'Default sidebar state updated.');
  }

  protected setDensity(val: 'comfortable' | 'compact' | null): void {
    if (!val) return;
    this.density.set(val);
    this.storage.set(CF_CONSTANTS.DENSITY_KEY, val);
    this.toast.info('Saved', `Default density set to ${val}.`);
  }

  protected saveOrganization(): void {
    this.toast.success('Organization saved', `${this.orgName()} updated.`);
  }

  protected openEditUser(user: User): void {
    this.editingUser.set(user);
    this.editUserRole.set(user.role);
    this.editUserActive.set(user.active);
  }

  protected saveUserRole(): void {
    const u = this.editingUser();
    if (!u) return;
    this.store.updateUserRoleAndStatus(u.id, this.editUserRole(), this.editUserActive());
    this.editingUser.set(null);
    this.toast.success('User updated', `${u.name} role updated to ${this.editUserRole()}.`);
  }
}
