// Regenerates the upload fixtures used by the end-to-end tests. Both files are
// drawn here from scratch, so they carry no third-party copyright.
//
//   node e2e/fixtures/make-fixtures.mjs
import path from 'node:path';
import { chromium } from '@playwright/test';

const here = import.meta.dirname;
const browser = await chromium.launch();

const leaf = await browser.newPage({ viewport: { width: 640, height: 480 } });
await leaf.setContent(`
  <body style="margin:0;background:#e9f2e3">
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
      <path d="M90 250 C 180 60, 470 60, 560 250 C 470 430, 180 430, 90 250 Z" fill="#3f8a3a" stroke="#2c6a2a" stroke-width="6"/>
      <path d="M90 250 L 560 250" stroke="#2c6a2a" stroke-width="5"/>
      <g stroke="#2c6a2a" stroke-width="3" fill="none">
        <path d="M200 250 L 250 160"/><path d="M300 250 L 350 140"/><path d="M400 250 L 450 165"/>
        <path d="M200 250 L 250 340"/><path d="M300 250 L 350 360"/><path d="M400 250 L 450 335"/>
      </g>
      <g fill="#6b4423" stroke="#d9c04a" stroke-width="5">
        <circle cx="240" cy="200" r="20"/><circle cx="370" cy="300" r="26"/>
        <circle cx="430" cy="210" r="15"/><circle cx="290" cy="320" r="13"/>
      </g>
    </svg>
  </body>`);
await leaf.screenshot({ path: path.join(here, 'leaf.png') });

const report = await browser.newPage();
await report.setContent(`
  <body style="font-family:Arial,sans-serif;padding:32px">
    <h1>Soil Test Report</h1>
    <p>Sample: Field 3, Plot B. Depth 0-15 cm. Laboratory: Example Soil Lab.</p>
    <table border="1" cellpadding="6" style="border-collapse:collapse">
      <tr><th>Parameter</th><th>Result</th><th>Rating</th></tr>
      <tr><td>pH (1:2.5)</td><td>6.8</td><td>Neutral</td></tr>
      <tr><td>Electrical conductivity</td><td>0.32 dS/m</td><td>Normal</td></tr>
      <tr><td>Organic carbon</td><td>0.48 %</td><td>Low</td></tr>
      <tr><td>Available nitrogen</td><td>182 kg/ha</td><td>Low</td></tr>
      <tr><td>Available phosphorus</td><td>24 kg/ha</td><td>Medium</td></tr>
      <tr><td>Available potassium</td><td>310 kg/ha</td><td>High</td></tr>
      <tr><td>Zinc</td><td>0.5 mg/kg</td><td>Deficient</td></tr>
    </table>
  </body>`);
await report.pdf({ path: path.join(here, 'soil-report.pdf'), format: 'A4' });

await browser.close();
console.log('Wrote leaf.png and soil-report.pdf');
