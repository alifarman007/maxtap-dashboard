import Dashboard from './Dashboard'
import SiteMap from './SiteMap'
import LiveMonitoring from './LiveMonitoring'
import Electrical from './Electrical'
import PumpMotor from './PumpMotor'
import WaterLevel from './WaterLevel'
import FlowMonitoring from './FlowMonitoring'
import Aquifer from './Aquifer'
import Alarms from './Alarms'
import EnergyReports from './EnergyReports'
import ParameterLog from './ParameterLog'
import WaterTableLog from './WaterTableLog'
import NbIotMeters from './NbIotMeters'
import WaterTankLevel from './WaterTankLevel'
import FlowMeter from './FlowMeter'
import SolarInverter from './SolarInverter'
import DeviceStatus from './DeviceStatus'
import Settings from './Settings'
import UsersRoles from './UsersRoles'

// Route id → page component. App.jsx resolves window.location.pathname against
// these keys; anything unknown falls back to the dashboard.
export const PAGES = {
  dashboard: Dashboard,
  map: SiteMap,
  live: LiveMonitoring,
  electrical: Electrical,
  pump: PumpMotor,
  'water-level': WaterLevel,
  flow: FlowMonitoring,
  aquifer: Aquifer,
  alarms: Alarms,
  energy: EnergyReports,
  'param-log': ParameterLog,
  'gwl-log': WaterTableLog,
  nbiot: NbIotMeters,
  tank: WaterTankLevel,
  'flow-meter': FlowMeter,
  solar: SolarInverter,
  control: WaterTankLevel,
  device: DeviceStatus,
  settings: Settings,
  users: UsersRoles,
}

export default PAGES
