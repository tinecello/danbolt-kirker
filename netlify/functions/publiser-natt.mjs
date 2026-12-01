// Hver natt: publiserer alt som er lagret i løpet av dagen, i én samlet publisering.
// Er ingenting endret, skjer ingenting (og det koster ingenting).
import { publiser } from '../../_verktoy/publiser.mjs';

export default async () => {
  try {
    const r = await publiser('nattlig');
    console.log(r.melding);
  } catch (f) {
    console.error('Nattlig publisering feilet:', f.message);
  }
};

// 02:00 UTC = 03:00 norsk vintertid / 04:00 sommertid.
export const config = { schedule: '0 2 * * *' };
