import { Pipe, PipeTransform } from '@angular/core';
import { formatTimeAgo } from '../../core/utils/date';

@Pipe({
  name: 'timeAgo',
})
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '—';
    const iso = value instanceof Date ? value.toISOString() : value;
    return formatTimeAgo(iso);
  }
}
