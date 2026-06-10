import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.css'
})
export class FilterBar {
  
  @Output() filterChange = new EventEmitter<string>();
  
  activeFilter: string = 'toutes';
  
  filters = [
    { value: 'toutes', label: 'Toutes', color: '#0a0a0a' },
    { value: 'haute', label: 'Haute', color: '#dc2626' },
    { value: 'moyenne', label: 'Moyenne', color: '#d97706' },
    { value: 'basse', label: 'Basse', color: '#16a34a' }
  ];

  selectFilter(value: string): void {
    this.activeFilter = value;
    this.filterChange.emit(value);
  }
}
