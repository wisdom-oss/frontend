import { inject, Injectable } from "@angular/core";
import { RrbDigitalTwinService } from "../../../api/rrb-digital-twin.service";
import { signals } from "../../../common/signals";
import dayjs from "dayjs";

@Injectable({
    providedIn: "root",
})
export class RainRetentionBasinService {
    private rrb = inject(RrbDigitalTwinService);

    readonly basins = this.rrb.fetchBasins();

    getBasinById(currentId: string) {
        return this.basins()?.features.find(basin => basin.id === currentId);
    };

    getCatchmentAreas(basinId: string) {
        return signals.mapTo(this.rrb.fetchCatchmentAreasOfBasin(basinId), 
            (catchmentAreas): RrbDigitalTwinService.CatchmentAreaFeatureCollection => ({
                type: "FeatureCollection",
                features: (catchmentAreas?.features ?? [])
                .map(feature => ({
                    type: "Feature",
                    id: feature?.id ?? "",
                    geometry: feature?.geometry ?? {type: "GeometryCollection", coordinates: []},
                    properties: feature?.properties ?? {basinId: 0, name: "", area: 0, pavedArea: 0, unpavedArea: 0},
                })),
            }),
        );
    };

    getInflowSensors(basinId: string) {
        return signals.mapTo(this.rrb.fetchInflowSensorsOfBasin(basinId), 
            (sensors): RrbDigitalTwinService.InflowSensorFeatureCollection => ({
                type: "FeatureCollection",
                features: (sensors?.features ?? [])
                .map(feature => ({
                    type: "Feature",
                    id: feature?.id ?? "",
                    geometry: feature?.geometry ?? {type: "Point", coordinates: []},
                    properties: feature?.properties ?? {catchmentAreaId: 0, name: "", type: "", unit: ""},
                })),
            }),
        );
    };

    getLatestInflows(basinId: string) {
        return signals.mapTo(this.rrb.fetchLatestInflows(basinId),
            (inflows): RrbDigitalTwinService.Inflow[] => {
                return (inflows ?? []).map(inflow => ({
                    inflowSensorId: inflow?.inflowSensorId ?? 0,
                    timestamp: inflow?.timestamp ?? dayjs(),
                    volume: inflow?.volume ?? 0
                }));
            }
        );  
    };

    getThrottles(basinId: string) {
        return signals.mapTo(this.rrb.fetchThrottlesOfBasin(basinId), 
            (throttles): RrbDigitalTwinService.ThrottleFeatureCollection => ({
                type: "FeatureCollection",
                features: (throttles?.features ?? [])
                .map(feature => ({
                    type: "Feature",
                    id: feature?.id ?? "",
                    geometry: feature?.geometry ?? {type: "MultiLineString", coordinates: []},
                    properties: feature?.properties ?? {basinId: 0, name: "", pipeDiameter: 0, pipeHeightBasin: 0, pipeHeightOutlet: 0, pipeLength: 0, localLossFactor: 0, roughness: 0},
                })),
            }),
        );
    };

    getOutflowSensors(basinId: string) {
        return signals.mapTo(this.rrb.fetchOutflowSensorsOfBasin(basinId), 
            (sensors): RrbDigitalTwinService.OutflowSensorFeatureCollection => ({
                type: "FeatureCollection",
                features: (sensors?.features ?? [])
                .map(feature => ({
                    type: "Feature",
                    id: feature?.id ?? "",
                    geometry: feature?.geometry ?? {type: "Point", coordinates: []},
                    properties: feature?.properties ?? {catchmentAreaId: 0, name: "", type: "", unit: ""},
                })),
            }),
        );
    };

    getLatestOutflows(basinId: string) {
        return signals.mapTo(this.rrb.fetchLatestOutflows(basinId),
            (outflows): RrbDigitalTwinService.Outflow[] => {
                return (outflows ?? []).map(outflow => ({
                    outflowSensorId: outflow?.outflowSensorId ?? 0,
                    timestamp: outflow?.timestamp ?? dayjs(),
                    volume: outflow?.volume ?? 0
                }));
            }
        );  
    };

    getWaterLevelSensors(basinId: string) {
        return signals.mapTo(this.rrb.fetchWaterLevelSensorsOfBasin(basinId), 
            (sensors): RrbDigitalTwinService.WaterLevelSensorFeatureCollection => ({
                type: "FeatureCollection",
                features: (sensors?.features ?? [])
                .map(feature => ({
                    type: "Feature",
                    id: feature?.id ?? "",
                    geometry: feature?.geometry ?? {type: "Point", coordinates: []},
                    properties: feature?.properties ?? {basinId: 0, name: "", type: "", unit: ""},
                })),
            }),
        );
    };

    getLatestWaterLevels(basinId: string) {
        return signals.mapTo(this.rrb.fetchLatestWaterLevels(basinId),
            (waterLevels): RrbDigitalTwinService.WaterLevel[] => {
                return (waterLevels ?? []).map(waterLevel => ({
                    waterLevelSensorId: waterLevel?.waterLevelSensorId ?? 0,
                    timestamp: waterLevel?.timestamp ?? dayjs(),
                    level: waterLevel?.level ?? 0,
                    volume: waterLevel?.volume ?? 0
                }));
            }
        );  
    };

    getNearestRainStation(basinId: string) {
        return signals.mapTo(this.rrb.fetchNearestRainStationOfBasin(basinId), 
            (station): RrbDigitalTwinService.RainStationFeature => ({
                type: "Feature",
                id: station?.id ?? "",
                geometry: station?.geometry ?? {type: "Point", coordinates: []},
                properties: station?.properties ?? {name: "", type: "", unit: "", city: ""},
            }),
        );
    };

    getLatestRain(basinId: string) {
        return signals.mapTo(this.rrb.fetchLatestRain(basinId),
            (rain): RrbDigitalTwinService.Rain => ({
                rainStationId: rain?.rainStationId ?? 0,
                timestamp: rain?.timestamp ?? dayjs(),
                value: rain?.value ?? 0
            }),
        );
    };

    getRainForecasts(basinId: string, startTime: string, endTime: string, bucket: string) {
        return signals.mapTo(this.rrb.fetchRainForecastsOfBasin(basinId, startTime, endTime, bucket),
            (forecasts): RrbDigitalTwinService.RainForecast[] => {
                return (forecasts ?? []).map(forecast => ({
                    rainStationId: forecast?.rainStationId ?? 0,
                    modelrunTime: forecast?.modelrunTime ?? dayjs(),
                    precipitationUnit: forecast?.precipitationUnit ?? "",
                    probabilityUnit: forecast?.probabilityUnit ?? "",
                    rainForecastHourly: forecast?.rainForecastHourly ?? []
                }));
            }
        );
    };
}
