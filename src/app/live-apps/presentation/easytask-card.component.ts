import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-easytask-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-md shadow-[0_1px_6px_rgba(0,0,0,0.2)] overflow-hidden">
      <ng-content />
    </div>
  `,
})
export class EasyTaskCardComponent {}
