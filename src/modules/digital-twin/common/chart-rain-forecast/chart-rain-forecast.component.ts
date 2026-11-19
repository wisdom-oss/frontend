import {input, Component} from "@angular/core";
import {TranslateDirective} from "@ngx-translate/core";
import {ChartData, ChartTypeRegistry} from "chart.js";
import {BaseChartDirective} from "ng2-charts";

@Component({
  selector: "chart-rain-forecast",
  imports: [BaseChartDirective, TranslateDirective],
  templateUrl: "./chart-rain-forecast.component.html",
})
export class ChartRainForecastComponent {
  readonly chartData =
    input.required<
      ChartData<keyof ChartTypeRegistry, {x: string; y: number}[]>
    >();
}
