import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterByUser',
})
export class FilterByUserPipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
