import {computed, inject, signal, Component, Signal} from "@angular/core";
import {toSignal} from "@angular/core/rxjs-interop";
import {RouterLinkActive, RouterLink, ActivatedRoute} from "@angular/router";
import {
  LayerComponent,
  MapComponent,
  PopupComponent,
  GeoJSONSourceComponent,
} from "@maplibre/ngx-maplibre-gl";
import {provideIcons, NgIconComponent} from "@ng-icons/core";
import {
  remixArrowLeftWideLine,
  remixArrowRightWideLine,
  remixBox2Line,
  remixCheckboxMultipleBlankFill,
  remixCollageLine,
  remixCommunityLine,
  remixContrastDrop2Line,
  remixExchangeLine,
  remixHome8Line,
  remixImageFill,
  remixInfoCardLine,
  remixMap2Fill,
  remixShowersLine,
  remixTimeLine,
  remixTreeLine,
  remixWaterPercentLine,
} from "@ng-icons/remixicon";
import {TranslateDirective, TranslateService} from "@ngx-translate/core";
import {centerOfMass} from "@turf/turf";
import {ChartData} from "chart.js";
import dayjs from "dayjs";
import {LngLatLike, StyleSpecification} from "maplibre-gl";
import {map} from "rxjs";

import {RrbDigitalTwinService} from "../../../../../api/rrb-digital-twin.service";
import colorful from "../../../../../assets/map/styles/colorful.json";
import {CarouselComponent} from "../../../common/carousel/carousel.component";
import {ChartRainForecastComponent} from "../../../common/chart-rain-forecast/chart-rain-forecast.component";
import {ModelViewComponent} from "../../model-view/model-view.component";
import {RainRetentionBasinService} from "../../rain-retention-basin.service";

@Component({
  selector: "rrb-current-status",
  imports: [
    TranslateDirective,
    NgIconComponent,
    CarouselComponent,
    ModelViewComponent,
    RouterLink,
    RouterLinkActive,
    MapComponent,
    GeoJSONSourceComponent,
    LayerComponent,
    PopupComponent,
    ChartRainForecastComponent,
  ],
  templateUrl: "./current-status.component.html",
  styleUrl: "./current-status.component.scss",
  providers: [
    provideIcons({
      remixContrastDrop2Line,
      remixWaterPercentLine,
      remixTimeLine,
      remixHome8Line,
      remixShowersLine,
      remixMap2Fill,
      remixImageFill,
      remixCheckboxMultipleBlankFill,
      remixArrowLeftWideLine,
      remixArrowRightWideLine,
      remixCommunityLine,
      remixInfoCardLine,
      remixTreeLine,
      remixCollageLine,
      remixBox2Line,
      remixExchangeLine,
    }),
  ],
})
export class CurrentStatusComponent {
  private rrb = inject(RainRetentionBasinService);
  private route = inject(ActivatedRoute);
  private translateService = inject(TranslateService);

  protected style = colorful as any as StyleSpecification;

  protected params = toSignal(this.route.params);
  protected activeView = computed<"model" | "map" | "pictures">(
    () => this.params()?.["view"],
  );

  protected basinId: Signal<string> = toSignal(
    this.route.queryParams.pipe(map(params => params["id"])),
    {initialValue: ""},
  );

  readonly basin: Signal<RrbDigitalTwinService.BasinFeature | undefined> =
    computed(() => this.rrb.getBasinById(this.basinId()));

  readonly catchmentAreas: Signal<RrbDigitalTwinService.CatchmentAreaFeatureCollection> =
    this.rrb.getCatchmentAreas(this.basinId());
  protected hoveredCatchmentArea =
    signal<RrbDigitalTwinService.CatchmentAreaFeature | null>(null);

  readonly catchmentAreasPolygons: Signal<RrbDigitalTwinService.CatchmentAreaFeatureCollection> =
    computed(() =>
      this.splitGeometryCollection(this.catchmentAreas(), [
        "Polygon",
        "MultiPolygon",
      ]),
    );
  readonly catchmentAreasLineStrings: Signal<RrbDigitalTwinService.CatchmentAreaFeatureCollection> =
    computed(() =>
      this.splitGeometryCollection(this.catchmentAreas(), [
        "LineString",
        "MultiLineString",
      ]),
    );

  readonly inflowSensors: Signal<RrbDigitalTwinService.InflowSensorFeatureCollection> =
    this.rrb.getInflowSensors(this.basinId());
  protected hoveredInflowSensor =
    signal<RrbDigitalTwinService.InflowSensorFeature | null>(null);

  readonly latestInflows: Signal<RrbDigitalTwinService.Inflow[]> =
    this.rrb.getLatestInflows(this.basinId());

  readonly throttles: Signal<RrbDigitalTwinService.ThrottleFeatureCollection> =
    this.rrb.getThrottles(this.basinId());
  protected hoveredThrottle =
    signal<RrbDigitalTwinService.ThrottleFeature | null>(null);

  readonly outflowSensors: Signal<RrbDigitalTwinService.OutflowSensorFeatureCollection> =
    this.rrb.getOutflowSensors(this.basinId());
  protected hoveredOutflowSensor =
    signal<RrbDigitalTwinService.OutflowSensorFeature | null>(null);

  readonly latestOutflows: Signal<RrbDigitalTwinService.Outflow[]> =
    this.rrb.getLatestOutflows(this.basinId());

  readonly waterLevelSensors: Signal<RrbDigitalTwinService.WaterLevelSensorFeatureCollection> =
    this.rrb.getWaterLevelSensors(this.basinId());
  protected hoveredWaterLevelSensor =
    signal<RrbDigitalTwinService.WaterLevelSensorFeature | null>(null);

  readonly latestWaterLevels: Signal<RrbDigitalTwinService.WaterLevel[]> =
    this.rrb.getLatestWaterLevels(this.basinId());

  readonly rainStation: Signal<RrbDigitalTwinService.RainStationFeature> =
    this.rrb.getNearestRainStation(this.basinId());
  protected hoveredRainStation =
    signal<RrbDigitalTwinService.RainStationFeature | null>(null);

  readonly latestRain: Signal<RrbDigitalTwinService.Rain> =
    this.rrb.getLatestRain(this.basinId());

  readonly city = computed(() => this.basin()?.properties.city ?? "");
  readonly name = computed(() => this.basin()?.properties.name ?? "");
  readonly volume = computed(() => this.basin()?.properties.maxVolume ?? 0);
  readonly catchmentArea: Signal<number> = computed(() =>
    this.getSumOfArea(this.catchmentAreas(), "all"),
  );
  readonly pavedArea: Signal<number> = computed(() =>
    this.getSumOfArea(this.catchmentAreas(), "paved"),
  );
  readonly unpavedArea: Signal<number> = computed(() =>
    this.getSumOfArea(this.catchmentAreas(), "unpaved"),
  );

  private date = dayjs().format("YYYY-MM-DD");
  private timezone = "Europe/Berlin";

  readonly rainForecasts: Signal<RrbDigitalTwinService.RainForecast[]> =
    this.rrb.getRainForecasts(this.basinId(), this.timezone, this.date);

  protected rainForecastData = computed(() =>
    this.transformRainForecasts(this.rainForecasts()),
  );

  private transformRainForecasts(
    rainForecasts: RrbDigitalTwinService.RainForecast[],
  ): ChartData<"bar" | "line", {x: string; y: number}[]> {
    const datasets = rainForecasts.flatMap((rainForecast, index) => {
      const precipitation = rainForecast.rainForecastHourly.map(values => ({
        x: values.timestamp.format("DD.MM, HH:mm"),
        y: values.precipitation,
      }));

      const probability = rainForecast.rainForecastHourly.map(values => ({
        x: values.timestamp.format("DD.MM, HH:mm"),
        y: values.probability,
      }));

      return [
        {
          type: "bar" as const,
          data: precipitation,
          label: `${this.translateService.instant("digitalTwin.chart.rainForecast")} ${rainForecast.modelrunTime.format("DD.MM")}`,
          yAxisID: "y",
          backgroundColor: this.getColorByIndex(index),
        },
        {
          type: "line" as const,
          data: probability,
          label: `${this.translateService.instant("digitalTwin.chart.probability")}`,
          yAxisID: "y1",
          backgroundColor: this.getColorByIndex(index),
        },
      ];
    });

    return {
      datasets: datasets,
    };
  }

  private getColorByIndex(index: number): string {
    switch (index) {
      case 0:
        return "#0088AA";
      case 1:
        return "#00AA88";
      case 2:
        return "#AA0088";
      case 3:
        return "#AA8800";
      case 4:
        return "#88AA00";
      default:
        return "#8800AA";
    }
  }

  private splitGeometryCollection(
    catchmentAreas: RrbDigitalTwinService.CatchmentAreaFeatureCollection,
    types: string[],
  ): RrbDigitalTwinService.CatchmentAreaFeatureCollection {
    let result: RrbDigitalTwinService.CatchmentAreaFeature[] = [];

    catchmentAreas.features.forEach(feature => {
      const geometries =
        feature.geometry.type === "GeometryCollection"
          ? feature.geometry.geometries
          : [feature.geometry];

      geometries.forEach(geometry => {
        if (types.includes(geometry.type)) {
          result = result.concat([
            {
              type: "Feature",
              id: feature.id,
              geometry: geometry,
              properties: {...feature.properties},
            },
          ]);
        }
      });
    });

    return {
      type: "FeatureCollection",
      features: result,
    };
  }

  private getSumOfArea(
    catchmentAreas: RrbDigitalTwinService.CatchmentAreaFeatureCollection,
    type: string,
  ): number {
    const features = catchmentAreas.features;

    let sum = 0;

    switch (type) {
      case "all":
        features.forEach(feature => (sum = sum + feature.properties.area));
        break;
      case "paved":
        features.forEach(feature => (sum = sum + feature.properties.pavedArea));
        break;
      case "unpaved":
        features.forEach(
          feature => (sum = sum + feature.properties.unpavedArea),
        );
        break;
      default:
        break;
    }

    return Math.round(sum * 100) / 100;
  }

  getLatestWaterLevel(
    sensorId: string,
  ): Signal<RrbDigitalTwinService.WaterLevel | undefined> {
    return computed(() =>
      this.latestWaterLevels().find(
        waterLevel => waterLevel.waterLevelSensorId.toString() === sensorId,
      ),
    );
  }

  getLatestInflow(
    sensorId: string,
  ): Signal<RrbDigitalTwinService.Inflow | undefined> {
    return computed(() =>
      this.latestInflows().find(
        inflow => inflow.inflowSensorId.toString() === sensorId,
      ),
    );
  }

  getLatestOutflow(
    sensorId: string,
  ): Signal<RrbDigitalTwinService.Outflow | undefined> {
    return computed(() =>
      this.latestOutflows().find(
        outflow => outflow.outflowSensorId.toString() === sensorId,
      ),
    );
  }

  protected getLngLat(geometry: GeoJSON.Geometry): LngLatLike {
    const center = centerOfMass(geometry).geometry.coordinates;
    return [center[0], center[1]];
  }
}
