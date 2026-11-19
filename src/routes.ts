import {Routes} from "@angular/router";

import {CallbackComponent} from "./core/auth/callback/callback.component";
import {CoreComponent} from "./core/core.component";
import {permissionsGuard} from "./core/auth/permissions.guard";
import {GreeterComponent} from "./core/greeter/greeter.component";
import {BeWaterSmartComponent} from "./modules/be-water-smart/be-water-smart.component";
import {BraintankComponent} from "./modules/digital-twin/braintank/braintank.component";
import {braintankRoutes} from "./modules/digital-twin/braintank/routes";
import {RainRetentionBasinComponent} from "./modules/digital-twin/rain-retention-basin/rain-retention-basin.component";
import {rainRetentionBasinRoutes} from "./modules/digital-twin/rain-retention-basin/routes";
import {DIGITAL_TWIN_SCOPES} from "./modules/digital-twin/scopes";
import {GrowlComponent} from "./modules/growl/growl.component";
import {longTermForecastRoutes} from "./modules/long-term-forecast/routes";
import {OowvActionMapComponent} from "./modules/oowv/action-map/action-map.component";
import {PumpModelsComponent} from "./modules/pump-models/pump-models.component";
import {RadarDataComponent} from "./modules/radar-data/radar-data.component";
import {WaterDemandPrediction2Component} from "./modules/water-demand-prediction/water-demand-prediction.component";
import {WaterRightsComponent} from "./modules/water-rights/water-rights.component";
import {waterRightsRoutes} from "./modules/water-rights/routes";
import {WeatherDataComponent} from "./modules/weather-data/weather-data.component";

export const routes: Routes = [
  {path: "callback", component: CallbackComponent},
  {
    path: "",
    component: CoreComponent,
    children: [
      {path: "", component: GreeterComponent}, // Default child route
      {path: "weather-data", component: WeatherDataComponent},
      {path: "radar-data", component: RadarDataComponent},
      {path: "be-water-smart", component: BeWaterSmartComponent},
      {path: "growl", component: GrowlComponent},
      {
        path: "water-rights",
        component: WaterRightsComponent,
        children: waterRightsRoutes,
      },
      {
        path: "long-term-forecast",
        children: longTermForecastRoutes,
      },
      {
        path: "pump-models",
        component: PumpModelsComponent,
        canActivate: [permissionsGuard(...PumpModelsComponent.SCOPES)],
      },
      {
        path: "oowv/action-map",
        component: OowvActionMapComponent,
        canActivate: [permissionsGuard(...OowvActionMapComponent.SCOPES)],
      },
      {
        path: "oowv/water-demand-prediction2",
        component: WaterDemandPrediction2Component,
      },
      /**{
        path: "digital-twin/braintank",
        component: BraintankComponent,
        canActivate: [permissionsGuard(...DIGITAL_TWIN_SCOPES)],
        children: braintankRoutes,
      },**/
      {
        path: "digital-twin/rain-retention-basin",
        component: RainRetentionBasinComponent,
        canActivate: [permissionsGuard(...DIGITAL_TWIN_SCOPES)],
        children: rainRetentionBasinRoutes,
      },
    ],
  },
  {path: "**", redirectTo: ""}, // Wildcard fallback
];
