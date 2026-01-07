import { DateTime, Zone } from "luxon"

export const now = () => DateTime.now().toUTC();

export const nowTz = (tz: string | Zone) => DateTime.now().setZone(tz);
