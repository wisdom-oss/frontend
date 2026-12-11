import {computed, signal, Component} from "@angular/core";
import {TranslateDirective} from "@ngx-translate/core";
import {ChartData} from "chart.js";
import dayjs, {Dayjs} from "dayjs";

import {ChartComponent} from "../../../common/chart/chart.component";
import {DateRangePickerComponent} from "../../../common/date-range-picker/date-range-picker.component";

@Component({
  selector: "rrb-history",
  imports: [TranslateDirective, ChartComponent, DateRangePickerComponent],
  templateUrl: "./history.component.html",
})
export class HistoryComponent {
  protected startDate = signal<Dayjs | null>(null);
  protected endDate = signal<Dayjs | null>(null);
  protected period = signal<null | "15 min" | "1 h" | "6 h" | "1 d">(null);
  readonly ready = computed(
    () => !!this.startDate() && !!this.endDate() && !!this.period(),
  );

  protected periodMap = computed(() => {
    let map = new Map<string, boolean>();

    const startDate = this.startDate();
    const endDate = this.endDate();

    map.set("15 min", false);
    map.set("1 h", false);
    map.set("6 h", false);
    map.set("1 d", false);

    if (!startDate || !endDate) {
      return map;
    }

    const numDays = endDate.diff(startDate, "days") + 1;

    if (numDays <= 2) {
      map.set("15 min", true);
      map.set("1 h", true);
    } else if (numDays > 2 && numDays <= 7) {
      map.set("1 h", true);
      map.set("6 h", true);
    } else if (numDays > 7 && numDays <= 50) {
      map.set("6 h", true);
      map.set("1 d", true);
    } else {
      map.set("1 d", true);
    }

    return map;
  });

  onDateRangeChange(dates: Date[]): void {
    this.period.set(null);

    if (dates.length === 2) {
      const [startDate, endDate] = dates;

      const startDayjs = dayjs(startDate)
        .set("hour", 0)
        .set("minute", 0)
        .set("second", 0)
        .set("millisecond", 0);
      const endDayjs = dayjs(endDate)
        .set("hour", 23)
        .set("minute", 59)
        .set("second", 59)
        .set("millisecond", 999);

      this.startDate.set(startDayjs);
      this.endDate.set(endDayjs);
    }
  }

  loadData(): void {}

  dataWaterLevel: ChartData<"line", {x: string; y: number}[]> = {
    datasets: [
      {
        label: "Aquatos Web LTX",
        data: [
          {x: "0:00", y: 0.3},
          {x: "3:00", y: 0.55},
          {x: "6:00", y: 0.9},
          {x: "9:00", y: 1.5},
          {x: "12:00", y: 1.75},
          {x: "15:00", y: 2.4},
          {x: "18:00", y: 2.8},
          {x: "21:00", y: 2.6},
        ],
        parsing: {
          xAxisKey: "x",
          yAxisKey: "y",
        },
        fill: true,
      },
    ],
  };

  dataDrainage: ChartData<"bar", {x: string; y: number}[]> = {
    datasets: [
      {
        label: "Nivus Flow Mobile 750",
        data: [
          {x: "0:00", y: 10},
          {x: "3:00", y: 20},
          {x: "6:00", y: 30},
          {x: "9:00", y: 40},
          {x: "12:00", y: 40},
          {x: "15:00", y: 45},
          {x: "18:00", y: 50},
          {x: "21:00", y: 60},
        ],
        parsing: {
          xAxisKey: "x",
          yAxisKey: "y",
        },
      },
    ],
  };

  dataRainForecast: ChartData<"bar", {x: string; y: number}[]> = {
    datasets: [
      {
        data: [
          {x: "0:00", y: 0},
          {x: "3:00", y: 5},
          {x: "6:00", y: 2},
          {x: "9:00", y: 0},
          {x: "12:00", y: 3},
          {x: "15:00", y: 2},
          {x: "18:00", y: 8},
          {x: "21:00", y: 16},
        ],
        parsing: {
          xAxisKey: "x",
          yAxisKey: "y",
        },
      },
    ],
  };
}
