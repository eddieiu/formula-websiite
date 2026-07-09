function switchTab(evt, tabName) {
  const contents = document.getElementsByClassName("tab-content");
  for (let i = 0; i < contents.length; i++) {
    contents[i].classList.remove("active");
  }
  const btns = document.getElementsByClassName("tab-btn");
  for (let i = 0; i < btns.length; i++) {
    btns[i].classList.remove("active");
  }
  document.getElementById(tabName).classList.add("active");
  evt.currentTarget.classList.add("active");
}

function convertToLMin(value, unit) {
  if (unit === 'L_sec') return value * 60;
  if (unit === 'm3_h') return value * 16.6667;
  return value; 
}

function convertToLSec(value, unit) {
  if (unit === 'L_min') return value / 60;
  if (unit === 'm3_h') return value / 3.6;
  return value; 
}

function convertToM3H(value, unit) {
  if (unit === 'L_min') return value * 0.06;
  if (unit === 'L_sec') return value * 3.6;
  return value; 
}

function convertToBarGauge(value, unit) {
  if (unit === 'psi') return value * 0.0689476;
  if (unit === 'mpa') return value * 10;
  return value; 
}

function convertToMeters(value, unit) {
  if (unit === 'ft') return value * 0.3048;
  return value;
}

function convertToMM(value, unit) {
  if (unit === 'inch') return value * 25.4;
  return value;
}

const standardSizes = [24, 50, 60, 80, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000];

// Tab 1: Fixed Tank
function calculateVolume() {
  const rawQmax = parseFloat(document.getElementById('qmax').value);
  const rawPo = parseFloat(document.getElementById('po').value);
  const rawPi = parseFloat(document.getElementById('pi').value);
  const rawPp = parseFloat(document.getElementById('pp').value);
  const a = parseFloat(document.getElementById('starts').value);
  
  const qUnit = document.getElementById('qmax-unit').value;
  const poUnit = document.getElementById('po-unit').value;
  const piUnit = document.getElementById('pi-unit').value;
  const ppUnit = document.getElementById('pp-unit').value;

  const resultBox = document.getElementById('result-box-tank');
  const recommendationBox = document.getElementById('recommendation-box');
  const standardSizeText = document.getElementById('standard-size');

  if (isNaN(rawQmax) || isNaN(rawPo) || isNaN(rawPi) || isNaN(rawPp) || isNaN(a)) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please fill in all fields!';
    recommendationBox.style.display = 'none'; 
    return;
  }

  const Qmax = convertToLMin(rawQmax, qUnit);
  const po_gauge = convertToBarGauge(rawPo, poUnit);
  const pi_gauge = convertToBarGauge(rawPi, piUnit);
  const pp_gauge = convertToBarGauge(rawPp, ppUnit);

  const Po = po_gauge + 1;
  const Pi = pi_gauge + 1;
  const Pp = pp_gauge + 1;

  if (Po <= Pi) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Error: Cut-out pressure must be greater than Cut-in pressure!';
    recommendationBox.style.display = 'none';
    return;
  }

  const V = (16.5 * Qmax * Po * Pi) / (a * (Po - Pi) * Pp);
  const usableVolume = V * Pp * ((1 / Pi) - (1 / Po));
  
  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `
    <div style="font-size: 14px; color: #555; margin-bottom: 5px;">Usable Volume: ${usableVolume.toFixed(1)} L</div>
    Theoretical Size:<br><span style="font-size: 24px;">${V.toFixed(1)} L</span>
  `;

  const recommendedSize = standardSizes.find(size => size >= V);
  recommendationBox.style.display = 'block'; 
  if (recommendedSize) {
    standardSizeText.innerHTML = `${recommendedSize} L`;
  } else {
    standardSizeText.innerHTML = `Parallel or Custom Required`;
  }
}

// Tab 2: VFD Tank
function calculateVFDTank() {
  const rawQ = parseFloat(document.getElementById('vfd-q').value);
  const T = parseFloat(document.getElementById('vfd-t').value);
  const rawPo = parseFloat(document.getElementById('vfd-po').value);
  const rawPi = parseFloat(document.getElementById('vfd-pi').value);

  const qUnit = document.getElementById('vfd-q-unit').value;
  const poUnit = document.getElementById('vfd-po-unit').value;
  const piUnit = document.getElementById('vfd-pi-unit').value;

  const resultBox = document.getElementById('result-box-vfd');
  const recommendationBox = document.getElementById('recommendation-box-vfd');
  const standardSizeText = document.getElementById('standard-size-vfd');

  if (isNaN(rawQ) || isNaN(T) || isNaN(rawPo) || isNaN(rawPi)) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please fill in all fields!';
    recommendationBox.style.display = 'none';
    return;
  }

  const Q_lsec = convertToLSec(rawQ, qUnit);
  const Po = convertToBarGauge(rawPo, poUnit);
  const Pi = convertToBarGauge(rawPi, piUnit);

  if (Po <= Pi) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Error: Constant working pressure must be greater than Minimum working pressure!';
    recommendationBox.style.display = 'none';
    return;
  }

  const usableVolume = Q_lsec * T;
  const V = usableVolume * (Po + 1) / (Po - Pi);

  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `
    <div style="font-size: 14px; color: #555; margin-bottom: 5px;">Usable Volume: ${usableVolume.toFixed(1)} L</div>
    Theoretical Size:<br><span style="font-size: 24px;">${V.toFixed(1)} L</span>
  `;

  const recommendedSize = standardSizes.find(size => size >= V);
  recommendationBox.style.display = 'block';
  if (recommendedSize) {
    standardSizeText.innerHTML = `${recommendedSize} L`;
  } else {
    standardSizeText.innerHTML = `Parallel or Custom Required`;
  }
}

// Tab 3: Pump Power
function calculatePumpPower() {
  const rawQ = parseFloat(document.getElementById('pump-q').value);
  const rawH = parseFloat(document.getElementById('pump-h').value);
  const eff = parseFloat(document.getElementById('pump-eff').value);
  const qUnit = document.getElementById('pump-q-unit').value;
  const hUnit = document.getElementById('pump-h-unit').value;
  const resultBox = document.getElementById('result-box-pump');

  if (isNaN(rawQ) || isNaN(rawH) || isNaN(eff) || eff <= 0) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please enter valid numbers!';
    return;
  }
  
  const Q = convertToM3H(rawQ, qUnit);
  const H = convertToMeters(rawH, hUnit);
  const P = (Q * H) / (367 * (eff / 100));
  
  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `Required Shaft Power:<br><span style="font-size: 24px;">${P.toFixed(2)} kW</span>`;
}

// Tab 4: Pipe Velocity
function calculateVelocity() {
  const rawQ = parseFloat(document.getElementById('pipe-q').value);
  const rawD = parseFloat(document.getElementById('pipe-d').value);
  const qUnit = document.getElementById('pipe-q-unit').value;
  const dUnit = document.getElementById('pipe-d-unit').value;
  const resultBox = document.getElementById('result-box-pipe');

  if (isNaN(rawQ) || isNaN(rawD) || rawD <= 0) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please enter valid numbers!';
    return;
  }
  
  const Q_lmin = convertToLMin(rawQ, qUnit);
  const D_mm = convertToMM(rawD, dUnit);
  
  const Q_ms = Q_lmin / 60000;
  const radius_m = (D_mm / 2) / 1000;
  const Area = Math.PI * Math.pow(radius_m, 2);
  const v = Q_ms / Area;

  let warning = "";
  if (v > 2.5) {
    warning = "<br><span style='color:red; font-size:12px;'>(Warning: Velocity may be too high, risk of water hammer)</span>";
  }
  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `Pipe Velocity:<br><span style="font-size: 24px;">${v.toFixed(2)} m/s</span>${warning}`;
}

// Tab 5: BS 5306-2 Data Set
const bs5306Data = {
  "50": [
    {po: 2.5, d: 25.9}, {po: 2.25, d: 26.5}, {po: 2, d: 27.1}, {po: 1.75, d: 27.9},
    {po: 1.5, d: 28.8}, {po: 1.25, d: 29.6}, {po: 1, d: 30.9}, {po: 0.9, d: 31.5},
    {po: 0.8, d: 32.2}, {po: 0.7, d: 32.8}, {po: 0.6, d: 33.7}, {po: 0.5, d: 34.7},
    {po: 0.4, d: 35.9}, {po: 0.3, d: 37.5}, {po: 0.2, d: 39.7}, {po: 0.1, d: 42.7}
  ],
  "65": [
    {po: 0.8, d: 34.5}, {po: 0.7, d: 35.3}, {po: 0.6, d: 36.3}, {po: 0.5, d: 37.6},
    {po: 0.4, d: 39.3}, {po: 0.3, d: 41.2}, {po: 0.2, d: 44.2}, {po: 0.1, d: 49.1},
    {po: 0.05, d: 53.6}
  ],
  "80": [
    {po: 35, d: 41.9}, {po: 30, d: 43}, {po: 25, d: 44.8}, {po: 20, d: 46.4},
    {po: 15, d: 48.9}, {po: 10, d: 52.3}, {po: 9, d: 53.2}, {po: 8, d: 54.1},
    {po: 7, d: 55.3}, {po: 6, d: 56.6}, {po: 5, d: 58.2}, {po: 4, d: 59.8},
    {po: 3, d: 62}, {po: 2, d: 65}
  ],
  "100": [
    {po: 10, d: 56.2}, {po: 9, d: 57.6}, {po: 8, d: 59}, {po: 7, d: 60.4},
    {po: 6, d: 62}, {po: 5, d: 63.9}, {po: 4, d: 66.5}, {po: 3, d: 69.7},
    {po: 2, d: 74.2}, {po: 1, d: 81.1}, {po: 0.9, d: 82.2}, {po: 0.8, d: 83.3},
    {po: 0.7, d: 84.4}, {po: 0.6, d: 85.7}, {po: 0.5, d: 87}
  ],
  "150": [
    {po: 2, d: 82.3}, {po: 1, d: 95.8}, {po: 0.9, d: 97.1}, {po: 0.8, d: 99.3},
    {po: 0.7, d: 102}, {po: 0.6, d: 104}, {po: 0.5, d: 107}, {po: 0.4, d: 110},
    {po: 0.3, d: 115}, {po: 0.2, d: 121}
  ],
  "200": [
    {po: 0.9, d: 106}, {po: 0.8, d: 108}, {po: 0.7, d: 111}, {po: 0.6, d: 114},
    {po: 0.5, d: 118}, {po: 0.4, d: 122}, {po: 0.3, d: 129}, {po: 0.2, d: 138},
    {po: 0.1, d: 153}, {po: 0.05, d: 166}
  ]
};

function calculateBS5306() {
  const rawQ = parseFloat(document.getElementById('bs-q').value);
  const pipeSize = document.getElementById('bs-pipe').value;
  const rawP1 = parseFloat(document.getElementById('bs-p1').value);
  const rawP2 = parseFloat(document.getElementById('bs-p2').value);
  
  const qUnit = document.getElementById('bs-q-unit').value;
  const p1Unit = document.getElementById('bs-p1-unit').value;
  const p2Unit = document.getElementById('bs-p2-unit').value;

  const resultBox = document.getElementById('result-box-bs5306');

  if (isNaN(rawQ) || isNaN(rawP1) || isNaN(rawP2)) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please fill in all fields!';
    return;
  }

  const Qmax = convertToLMin(rawQ, qUnit);
  const P1 = convertToBarGauge(rawP1, p1Unit);
  const P2 = convertToBarGauge(rawP2, p2Unit);
  
  const Px = P1 - P2;
  
  if (Px <= 0) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Error: Pump Head (P1) must be greater than Orifice Head (P2)!';
    return;
  }

  let Po = 0;
  if (parseInt(pipeSize) <= 65) {
    Po = Px * Math.pow((500 / Qmax), 2);
  } else {
    Po = Px * Math.pow((5000 / Qmax), 2);
  }

  const kFactor = Qmax / Math.sqrt(Px);
  const table = bs5306Data[pipeSize];
  let p1, p2, d1, d2;
  let isExtrapolated = false;

  if (Po >= table[0].po) {
    p1 = table[0].po; d1 = table[0].d;
    p2 = table[1].po; d2 = table[1].d;
    isExtrapolated = true;
  } else if (Po <= table[table.length - 1].po) {
    const len = table.length;
    p1 = table[len - 2].po; d1 = table[len - 2].d;
    p2 = table[len - 1].po; d2 = table[len - 1].d;
    isExtrapolated = true;
  } else {
    for (let i = 0; i < table.length - 1; i++) {
      if (Po <= table[i].po && Po >= table[i+1].po) {
        p1 = table[i].po; d1 = table[i].d;
        p2 = table[i+1].po; d2 = table[i+1].d;
        break;
      }
    }
  }

  const fraction = (Po - p1) / (p2 - p1);
  const orificeSize = d1 + fraction * (d2 - d1);

  let extraMsg = isExtrapolated ? "<br><span style='color:orange; font-size:12px;'>(Note: Extrapolated beyond table limits)</span>" : "";

  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `
    <div style="font-size: 14px; color: #555; text-align: left; padding: 0 10px 10px 10px;">
      • Loss (Px): <strong>${Px.toFixed(2)} Bar</strong><br>
      • P<sub>o</sub> Value: <strong>${Po.toFixed(4)}</strong><br>
      • K Factor: <strong>${kFactor.toFixed(2)}</strong>
    </div>
    Interpolated Orifice Size:<br><span style="font-size: 24px; color:#d63384;">${orificeSize.toFixed(2)} mm</span>
    ${extraMsg}
  `;
}

// Tab 6: General Orifice
function calculateOrifice() {
  const rawQ = parseFloat(document.getElementById('orifice-q').value);
  const rawP = parseFloat(document.getElementById('orifice-p').value);
  const Cd = parseFloat(document.getElementById('orifice-cd').value);
  const qUnit = document.getElementById('orifice-q-unit').value;
  const pUnit = document.getElementById('orifice-p-unit').value;
  const resultBox = document.getElementById('result-box-orifice');

  if (isNaN(rawQ) || isNaN(rawP) || isNaN(Cd) || rawQ <= 0 || rawP <= 0 || Cd <= 0) {
    resultBox.style.color = 'red';
    resultBox.innerHTML = 'Please enter valid positive numbers!';
    return;
  }
  
  const Q_lsec = convertToLSec(rawQ, qUnit);
  const Q_m3s = Q_lsec / 1000;
  
  const P_bar = convertToBarGauge(rawP, pUnit);
  const P_pa = P_bar * 100000;
  
  const v = Math.sqrt((2 * P_pa) / 1000);
  const Area = Q_m3s / (Cd * v);
  
  const d_m = Math.sqrt((4 * Area) / Math.PI);
  const d_mm = d_m * 1000;
  
  resultBox.style.color = '#0056b3';
  resultBox.innerHTML = `Required Orifice Diameter:<br><span style="font-size: 24px;">${d_mm.toFixed(2)} mm</span>`;
}
