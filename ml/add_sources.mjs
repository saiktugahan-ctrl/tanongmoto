import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvPath = path.join(__dirname, 'tanongmoto_dataset.csv');

const SOURCE_BY_CATEGORY = {
  Brakes:
    "TESDA Motorcycle/Small Engine Servicing NC II (Brake System); Honda Click 125i & Yamaha NMAX 155 Official Owner's Manuals; MSF T-CLOCS (Controls & Fluids)",
  Engine:
    "TESDA Motorcycle/Small Engine Servicing NC II (Engine, Fuel, Lubrication & Cooling Systems); Honda Click 125i & Yamaha NMAX 155 Official Owner's Manuals",
  Electrical:
    "TESDA Motorcycle/Small Engine Servicing NC II (Ignition & Electrical Systems); MSF T-CLOCS (Lights & Electrics); Honda/Yamaha Owner's Manuals",
  Tires:
    "MSF T-CLOCS Pre-Ride Inspection Checklist (Tires & Wheels); TESDA Motorcycle/Small Engine Servicing NC II (Chassis); Honda/Yamaha Owner's Manuals",
  Others:
    "TESDA Motorcycle/Small Engine Servicing NC II (Chassis, Suspension & Final Drive); MSF T-CLOCS (Chassis & Stands); Honda/Yamaha Owner's Manuals"
};

const raw = fs.readFileSync(csvPath, 'utf8').trim();
const lines = raw.split(/\r?\n/);

if (lines[0].includes('reference_source')) {
  console.log('reference_source column already exists!');
  process.exit(0);
}

const updated = [lines[0] + ',reference_source'];
let count = 0;

for (let i = 1; i < lines.length; i++) {
  const line = lines[i];
  if (!line.trim()) continue;
  let cat = 'Others';
  for (const key of Object.keys(SOURCE_BY_CATEGORY)) {
    if (line.includes(`,"${key}",`)) {
      cat = key;
      break;
    }
  }
  const src = SOURCE_BY_CATEGORY[cat].replace(/"/g, '""');
  updated.push(`${line},"${src}"`);
  count++;
}

fs.writeFileSync(csvPath, updated.join('\n') + '\n', 'utf8');
console.log(`SUCCESS! Added official reference_source column to ${count} rows.`);