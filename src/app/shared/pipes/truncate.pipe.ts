import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 60): string {
    if (!value) return '';
    if (value.length <= limit) return value;
    return `${value.slice(0, Math.max(0, limit - 1)).trimEnd()}…`;
  }
}
