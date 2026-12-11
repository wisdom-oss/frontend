import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  viewChild,
  output
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import dayjs from 'dayjs';

import flatpickr from 'flatpickr';
import { German } from 'flatpickr/dist/l10n/de.js';

import type { Instance } from 'flatpickr/dist/types/instance';

@Component({
  selector: 'date-range-picker',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: "./date-range-picker.component.html",
})
export class DateRangePickerComponent implements AfterViewInit, OnDestroy {
  dateInput = viewChild('dateInput', { read: ElementRef<HTMLInputElement> });

  dateRangeChange = output<Date[]>();

  private picker?: Instance;

  ngAfterViewInit(): void {
    const dateInput = this.dateInput();
    if (!dateInput) {
      return;
    }

    this.picker = flatpickr(
      dateInput.nativeElement,
      {
        mode: 'range',
        locale: German,
        dateFormat: 'd.m.Y',
        maxDate: dayjs().subtract(1, 'day').toDate(),
        allowInput: true,
        onChange: (selectedDates) => {
          this.dateRangeChange.emit(selectedDates);
        }
      }
    );
  };

  ngOnDestroy(): void {
    this.picker?.destroy();
  };
}