import {Injectable} from "@angular/core";

import {api} from "../common/api";
import typia from "typia";
import {Geometry} from "geojson";
import dayjs, { Dayjs } from "dayjs";

const URL = "/api/rrb-digital-twin" as const;

@Injectable({
    providedIn: "root"
})
export class RrbDigitalTwinService extends api.service(URL) {
    fetchBasins(): api.Signal<RrbDigitalTwinService.BasinFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-basins`,
            validate: typia.createValidate<RrbDigitalTwinService.BasinFeatureCollection>()
        });
    };

    fetchCatchmentAreasOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.CatchmentAreaFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-catchment-areas-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.CatchmentAreaFeatureCollection>()
        });
    };

    fetchThrottlesOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.ThrottleFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-throttles-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.ThrottleFeatureCollection>()
        });
    };

    fetchInflowSensorsOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.InflowSensorFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-inflow-sensors-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.InflowSensorFeatureCollection>(),
        });
    };

    fetchLatestInflows(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.Inflow[]> {
        let parse = (inflows: RrbDigitalTwinService.Inflow[]): RrbDigitalTwinService.Inflow[]  => {
            inflows.forEach((inflow) => {
                inflow.timestamp = dayjs(inflow.timestamp);
            });
              
            return inflows;
        }; 

        return api.resource({
            url: `${URL}/v1/get-latest-inflows-of-basin?id=${basinId}`,
            parse,
            validate: typia.createValidate<RrbDigitalTwinService.Inflow[]>()
        });
    };
    
    fetchOutflowSensorsOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.OutflowSensorFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-outflow-sensors-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.OutflowSensorFeatureCollection>(),
        });
    };

    fetchLatestOutflows(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.Outflow[]> {
        let parse = (outflows: RrbDigitalTwinService.Outflow[]): RrbDigitalTwinService.Outflow[]  => {
            outflows.forEach((outflow) => {
                outflow.timestamp = dayjs(outflow.timestamp);
            });
              
            return outflows;
        }; 

        return api.resource({
            url: `${URL}/v1/get-latest-outflows-of-basin?id=${basinId}`,
            parse,
            validate: typia.createValidate<RrbDigitalTwinService.Outflow[]>()
        });
    };

    fetchWaterLevelSensorsOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.WaterLevelSensorFeatureCollection> {
        return api.resource({
            url: `${URL}/v1/get-water-level-sensors-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.WaterLevelSensorFeatureCollection>()
        });
    };

    fetchLatestWaterLevels(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.WaterLevel[]> {
        let parse = (waterLevels: RrbDigitalTwinService.WaterLevel[]): RrbDigitalTwinService.WaterLevel[]  => {
            waterLevels.forEach((waterLevel) => {
                waterLevel.timestamp = dayjs(waterLevel.timestamp);
            });
              
            return waterLevels;
        }; 

        return api.resource({
            url: `${URL}/v1/get-latest-water-levels-of-basin?id=${basinId}`,
            parse,
            validate: typia.createValidate<RrbDigitalTwinService.WaterLevel[]>()
        });
    };

    fetchNearestRainStationOfBasin(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.RainStationFeature> {
        return api.resource({
            url: `${URL}/v1/get-nearest-rain-station-of-basin?id=${basinId}`,
            validate: typia.createValidate<RrbDigitalTwinService.RainStationFeature>()
        });
    };

    fetchLatestRain(basinId: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.Rain> {
        let parse = (rain: RrbDigitalTwinService.Rain): RrbDigitalTwinService.Rain  => {
            rain.timestamp = dayjs(rain.timestamp);
            return rain;
        }; 

        return api.resource({
            url: `${URL}/v1/get-latest-rain-of-basin?id=${basinId}`,
            parse,
            validate: typia.createValidate<RrbDigitalTwinService.Rain>()
        });
    };

    fetchRainForecastsOfBasin(basinId: api.RequestSignal<string>, timezone: api.RequestSignal<string>, date: api.RequestSignal<string>): api.Signal<RrbDigitalTwinService.RainForecast[]> {
        let parse = (rainForecasts: RrbDigitalTwinService.RainForecast[] | null): RrbDigitalTwinService.RainForecast[]  => {
            if (!rainForecasts) {
                return [];
            }

            rainForecasts.forEach((rainForecast) => {
                rainForecast.modelrunTime = dayjs(rainForecast.modelrunTime);
                rainForecast.rainForecastHourly.forEach((rainForecastHourly) => {
                    rainForecastHourly.timestamp = dayjs(rainForecastHourly.timestamp);
                });
            });
            return rainForecasts;
        };

        return api.resource({
            url: `${URL}/v1/get-rain-forecasts-of-basin?id=${basinId}&timezone=${timezone}&date=${date}`,
            parse,
            validate: typia.createValidate<RrbDigitalTwinService.RainForecast[]>()
        });
    };
}

export namespace RrbDigitalTwinService {
    export type BasinFeatureCollection = {
        type: "FeatureCollection";
        features: BasinFeature[];
    };

    export type BasinFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            city: string;
            maxSurfaceArea: number;
            maxVolume: number;
            name: string;
            soleArea: number;
        };
    };

    export type CatchmentAreaFeatureCollection = {
        type: "FeatureCollection";
        features: CatchmentAreaFeature[];
    };

    export type CatchmentAreaFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            basinId: number;
            name: string;
            area: number;
            pavedArea: number;
            unpavedArea: number;
        };
    };

    export type InflowSensorFeatureCollection = {
        type: "FeatureCollection";
        features: InflowSensorFeature[];
    };

    export type InflowSensorFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            catchmentAreaId: number;
            name: string;
            type: string;
            unit: string;
        };
    };

    export type Inflow = {
        inflowSensorId: number;
        timestamp: Dayjs;
        volume: number;
    };

    export type ThrottleFeatureCollection = {
        type: "FeatureCollection";
        features: ThrottleFeature[];
    };

    export type ThrottleFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            basinId: number;
            name: string;
            pipeDiameter: number;
            pipeHeightBasin: number;
            pipeHeightOutlet: number;
            pipeLength: number;
            localLossFactor: number;
            roughness: number;
        };
    };

    export type OutflowSensorFeatureCollection = {
        type: "FeatureCollection";
        features: OutflowSensorFeature[];
    };

    export type OutflowSensorFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            throttleId: number;
            name: string;
            type: string;
            unit: string;
        };
    };

    export type Outflow = {
        outflowSensorId: number;
        timestamp: Dayjs;
        volume: number;
    };

    export type WaterLevelSensorFeatureCollection = {
        type: "FeatureCollection";
        features: WaterLevelSensorFeature[];
    };

    export type WaterLevelSensorFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            basinId: number;
            name: string;
            type: string;
            unit: string;
        };
    };

    export type WaterLevel = {
        waterLevelSensorId: number;
        timestamp: Dayjs;
        level: number;
        volume: number;
    };

    export type RainStationFeature = {
        type: "Feature";
        id: string;
        geometry: Geometry;
        properties: {
            name: string;
            type: string;
            unit: string;
            city: string;
        };
    };

    export type Rain = {
        rainStationId: number;
        timestamp: Dayjs;
        value: number;
    };

    export type RainForecast = {
        rainStationId: number;
        modelrunTime: Dayjs;
        precipitationUnit: string;
        probabilityUnit: string;
        rainForecastHourly: RainForecastHourly[];
    };

    export type RainForecastHourly = {
        timestamp: Dayjs;
        precipitation: number;
        probability: number;
    };
}
