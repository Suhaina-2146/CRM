import { Service, inject } from '@angular/core';
import { CF_CONSTANTS } from '../core/constants/app.constants';
import {
  Activity,
  AppNotification,
  CrmTask,
  Customer,
  CustomerInquiry,
  Employee,
  Lead,
  Ticket,
  User,
} from '../core/models';
import { StorageService } from '../core/services/storage.service';
import { ConnectFlowSeedBundle, generateConnectFlowSeed } from './seed-data';

export type MockCollection = keyof ConnectFlowSeedBundle;

@Service()
export class MockDataService {
  private readonly storage = inject(StorageService);
  private seeded = false;

  constructor() {
    this.ensureSeeded();
  }

  ensureSeeded(): void {
    if (this.seeded) return;
    if (!this.storage.has(this.key('users'))) {
      this.resetDemoData();
    }
    this.seeded = true;
  }

  getCollection<K extends MockCollection>(name: K): ConnectFlowSeedBundle[K] {
    this.ensureSeeded();
    return (this.storage.get<ConnectFlowSeedBundle[K]>(this.key(name)) ??
      []) as ConnectFlowSeedBundle[K];
  }

  setCollection<K extends MockCollection>(name: K, items: ConnectFlowSeedBundle[K]): void {
    this.storage.set(this.key(name), items);
  }

  resetDemoData(): void {
    const bundle = generateConnectFlowSeed();
    this.setCollection('users', bundle.users as User[]);
    this.setCollection('employees', bundle.employees as Employee[]);
    this.setCollection('customers', bundle.customers as Customer[]);
    this.setCollection('leads', bundle.leads as Lead[]);
    this.setCollection('tasks', bundle.tasks as CrmTask[]);
    this.setCollection('tickets', bundle.tickets as Ticket[]);
    this.setCollection('activities', bundle.activities as Activity[]);
    this.setCollection('notifications', bundle.notifications as AppNotification[]);
    this.setCollection('inquiries', bundle.inquiries as CustomerInquiry[]);
  }

  private key(name: MockCollection): string {
    return `${CF_CONSTANTS.STORAGE_PREFIX}.${name}`;
  }
}
