import PhoneShell from './PhoneShell';
import { driverMenu, driverTabs } from './navConfig';

export default function DriverLayout() {
  return <PhoneShell tabs={driverTabs} menu={driverMenu} label="Driver · Nepal Transit" labelNe="चालक · नेपाल ट्रान्जिट" />;
}
