import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../models/task';

@Pipe({
  name: 'filterPriority',
  standalone: true
})
export class FilterPriorityPipe implements PipeTransform {
  
  transform(tasks: Task[], priority: string): Task[] {
    if (!tasks) return [];
    if (priority === 'toutes' || !priority) return tasks;
    return tasks.filter(task => task.priority === priority);
  }
}