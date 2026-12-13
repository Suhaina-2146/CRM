import { NotificationCategory } from '../constants/statuses';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  read: boolean;
  route?: string;
  createdAt: string;
}
