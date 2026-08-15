/**
 * Chiang Mai Education Innovation Summit & Showcase 2026
 * Analytics Dashboard Logic & Calculation Engine (script.js)
 * Folder: /for calculate
 */

// Register ChartDataLabels plugin globally if available
if (typeof ChartDataLabels !== 'undefined') {
  Chart.register(ChartDataLabels);
}

// ⚙️ CONFIGURATION CONSTANTS
let GAS_API_URL = "https://script.google.com/macros/s/AKfycbzhY1z82sGj_BXRfkdoGKTUjJHyrT7wxlPjALdPOUHbFzDfHtxHSVJJ15NTHq-tnVB6Kw/exec"; 

// Global State
let rawData = (typeof window !== 'undefined' && Array.isArray(window.LOCAL_DATASET)) ? [...window.LOCAL_DATASET] : [];
let filteredData = [...rawData];

// Section 5 Pagination State (5 items per page)
let currentPage51 = 1;
let currentPage52 = 1;
const ITEMS_PER_PAGE = 5;

// Chart Instances
let radarChartInstance = null;
let roleChartInstance = null;
let chartP21Instance = null;
let chartP22Instance = null;
let chartP23Instance = null;
let chartP24Instance = null;
let chartP31Instance = null;

// Item Question Labels with Smart Wrapped Multi-line Y-Axis Labels
const QUESTION_META = {
  p2_1_1: { section: "2.1 ภาพรวม", label: "2.1.1 ความเหมาะสมของสถานที่ ระบบโสตทัศนูปกรณ์ และสิ่งอำนวยความสะดวก", wrapped: ["2.1.1 ความเหมาะสมของสถานที่", "ระบบโสตทัศนูปกรณ์ และสิ่งอำนวยความสะดวก"] },
  p2_1_2: { section: "2.1 ภาพรวม", label: "2.1.2 ความเหมาะสมของระยะเวลา ลำดับขั้นตอน และการดำเนินรายการ", wrapped: ["2.1.2 ความเหมาะสมของระยะเวลา", "ลำดับขั้นตอน และการดำเนินรายการ"] },
  p2_1_3: { section: "2.1 ภาพรวม", label: "2.1.3 การอภิปราย/การบรรยายพิเศษ มีความน่าสนใจและให้แนวคิดที่เป็นประโยชน์", wrapped: ["2.1.3 การอภิปราย/การบรรยายพิเศษ", "มีความน่าสนใจและให้แนวคิดที่เป็นประโยชน์"] },
  p2_1_4: { section: "2.1 ภาพรวม", label: "2.1.4 การให้บริการ การต้อนรับ และการประสานงานของคณะผู้จัดงาน", wrapped: ["2.1.4 การให้บริการ การต้อนรับ", "และการประสานงานของคณะผู้จัดงาน"] },
  
  p2_2_1: { section: "2.2 นวัตกรรม IFTE", label: "2.2.1 นวัตกรรม Best Practice มีความหลากหลาย สอดคล้องกับกรอบ 5 ด้าน", wrapped: ["2.2.1 นวัตกรรม Best Practice มีความหลากหลาย", "สอดคล้องกับกรอบ 5 ด้าน"] },
  p2_2_2: { section: "2.2 นวัตกรรม IFTE", label: "2.2.2 ผลงานนวัตกรรมมีคุณภาพ นำไปเป็นต้นแบบแก้ปัญหาได้จริง", wrapped: ["2.2.2 ผลงานนวัตกรรมมีคุณภาพ", "นำไปเป็นต้นแบบแก้ปัญหาได้จริง"] },
  p2_2_3: { section: "2.2 นวัตกรรม IFTE", label: "2.2.3 ระบบคลังนวัตกรรมออนไลน์ (IFTE Online) มีความสะดวกและน่าสนใจ", wrapped: ["2.2.3 ระบบคลังนวัตกรรมออนไลน์", "(IFTE Online) มีความสะดวกและน่าสนใจ"] },
  p2_2_4: { section: "2.2 นวัตกรรม IFTE", label: "2.2.4 งานนี้ช่วยส่งเสริมระบบนิเวศทางการศึกษาและเครือข่ายแลกเปลี่ยนเรียนรู้", wrapped: ["2.2.4 งานนี้ช่วยส่งเสริมระบบนิเวศทางการศึกษา", "และเครือข่ายแลกเปลี่ยนเรียนรู้"] },
  
  p3_1_1: { section: "3.1 คุณค่า & การใช้ประโยชน์", label: "3.1.1 ท่านได้รับองค์ความรู้ แนวคิด หรือแรงบันดาลใจใหม่ๆ", wrapped: ["3.1.1 ท่านได้รับองค์ความรู้ แนวคิด", "หรือแรงบันดาลใจใหม่ๆ"] },
  p3_1_2: { section: "3.1 คุณค่า & การใช้ประโยชน์", label: "3.1.2 ท่านสามารถนำผลงาน Best Practice ไปต่อยอด/ขยายผล/ปรับใช้ได้", wrapped: ["3.1.2 ท่านสามารถนำผลงาน Best Practice", "ไปต่อยอด/ขยายผล/ปรับใช้ได้"] },

  p2_3_1: { section: "2.3 สมรรถนะ & Literacy", label: "2.3.1 ผลงานสะท้อนการจัดการเรียนรู้ที่เน้นผู้เรียนเป็นสำคัญ", wrapped: ["2.3.1 ผลงานสะท้อนการจัดการเรียนรู้", "ที่เน้นผู้เรียนเป็นสำคัญ"] },
  p2_3_2: { section: "2.3 สมรรถนะ & Literacy", label: "2.3.2 ตัวอย่างแผนการเรียนรู้/นวัตกรรม นำไปพัฒนาความฉลาดรู้ได้จริง", wrapped: ["2.3.2 ตัวอย่างแผนการเรียนรู้/นวัตกรรม", "นำไปพัฒนาความฉลาดรู้ได้จริง"] },
  p2_3_3: { section: "2.3 สมรรถนะ & Literacy", label: "2.3.3 กระบวนการในงานกระตุ้นแรงบันดาลใจในการนำ PLC ไปใช้", wrapped: ["2.3.3 กระบวนการในงานกระตุ้นแรงบันดาลใจ", "ในการนำ PLC ไปใช้"] },
  p2_3_4: { section: "2.3 สมรรถนะ & Literacy", label: "2.3.4 กิจกรรมสะท้อนความร่วมมือของภาคีเครือข่ายในการพัฒนาสมรรถนะครู", wrapped: ["2.3.4 กิจกรรมสะท้อนความร่วมมือภาคีเครือข่าย", "ในการพัฒนาสมรรถนะครู"] },
  
  p2_4_1: { section: "2.4 ปฐมวัย", label: "2.4.1 นวัตกรรมปฐมวัย สะท้อนการพัฒนาเด็กอย่างรอบด้านสมวัย", wrapped: ["2.4.1 นวัตกรรมปฐมวัย สะท้อนการพัฒนาเด็ก", "อย่างรอบด้านสมวัย"] },
  p2_4_2: { section: "2.4 ปฐมวัย", label: "2.4.2 ผลงานสอดคล้องกับข้อเสนอเชิงนโยบาย 3 เร่ง 3 ลด 3 เพิ่ม", wrapped: ["2.4.2 ผลงานสอดคล้องกับข้อเสนอเชิงนโยบาย", "3 เร่ง 3 ลด 3 เพิ่ม"] },
  p2_4_3: { section: "2.4 ปฐมวัย", label: "2.4.3 แนวทาง สถานพัฒนาเด็กปฐมวัยต้นแบบล้านนา 4D นำไปปรับใช้ได้จริง", wrapped: ["2.4.3 แนวทางสถานพัฒนาเด็กปฐมวัยล้านนา 4D", "นำไปปรับใช้ได้จริง"] },
  p2_4_4: { section: "2.4 ปฐมวัย", label: "2.4.4 งานนี้ช่วยสร้างกลไกการทำงานร่วมกันระหว่างหน่วยงานปฐมวัย", wrapped: ["2.4.4 งานนี้ช่วยสร้างกลไกการทำงานร่วมกัน", "ระหว่างหน่วยงานปฐมวัย"] }
};

// DOM Initialization
document.addEventListener('DOMContentLoaded', async () => {
  initControlToggles();
  await loadInitialDataset();
  initDynamicOptions();
  bindFilterEvents();
  renderDashboard();
});

// Helper to sanitize dataset:
// - Patches p3_1_1 / p3_1_2 if 0 from old API (column index mismatch)
// - Patches role / affiliation if they are numeric (API not re-deployed yet)
function sanitizeDataset(dataList) {
  if (!Array.isArray(dataList) || dataList.length === 0) return [];
  const localList = (typeof window !== 'undefined' && Array.isArray(window.LOCAL_DATASET)) ? window.LOCAL_DATASET : [];

  return dataList.map((item, idx) => {
    const localItem = localList[idx] || {};
    const newItem = { ...item };

    // Fix role if numeric or empty — use local dataset value
    const roleIsNumeric = !isNaN(parseFloat(newItem.role)) && isFinite(newItem.role);
    if (roleIsNumeric || !newItem.role || newItem.role === 'ไม่ระบุ') {
      if (localItem.role && localItem.role !== 'ไม่ระบุ') {
        newItem.role = localItem.role;
      }
    }

    // Fix affiliation if numeric or empty — use local dataset value
    const affIsNumeric = !isNaN(parseFloat(newItem.affiliation)) && isFinite(newItem.affiliation);
    if (affIsNumeric || !newItem.affiliation || newItem.affiliation === 'ไม่ระบุ') {
      if (localItem.affiliation && localItem.affiliation !== 'ไม่ระบุ') {
        newItem.affiliation = localItem.affiliation;
      }
    }

    // Fix p3_1_1 / p3_1_2 if 0 from old API column index
    if ((!newItem.p3_1_1 || newItem.p3_1_1 === 0) && localItem.p3_1_1 > 0) {
      newItem.p3_1_1 = localItem.p3_1_1;
    }
    if ((!newItem.p3_1_2 || newItem.p3_1_2 === 0) && localItem.p3_1_2 > 0) {
      newItem.p3_1_2 = localItem.p3_1_2;
    }

    // Fix p5_1 / p5_2 if empty from API column index mismatch
    if ((!newItem.p5_1 || newItem.p5_1.trim() === '') && localItem.p5_1) {
      newItem.p5_1 = localItem.p5_1;
    }
    if ((!newItem.p5_2 || newItem.p5_2.trim() === '') && localItem.p5_2) {
      newItem.p5_2 = localItem.p5_2;
    }

    return newItem;
  });
}

// Load Dataset (Try GAS_API_URL first, fallback to window.LOCAL_DATASET)
async function loadInitialDataset() {
  if (GAS_API_URL && GAS_API_URL.trim() !== "") {
    try {
      const res = await fetch(GAS_API_URL);
      const json = await res.json();
      if (json && json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
        rawData = sanitizeDataset(json.data);
        filteredData = [...rawData];
        return;
      }
    } catch (e) {
      console.warn("GAS_API_URL fetch failed, using window.LOCAL_DATASET", e);
    }
  }

  if (typeof window !== 'undefined' && Array.isArray(window.LOCAL_DATASET) && window.LOCAL_DATASET.length > 0) {
    rawData = [...window.LOCAL_DATASET];
    filteredData = [...rawData];
  }
}

// CONTROL TOGGLES (THEME, FONT SIZE, REFRESH & PDF EXPORT)
function initControlToggles() {
  // Font Size Buttons
  const fontBtns = document.querySelectorAll('[data-font]');
  fontBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      fontBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const fontClass = btn.getAttribute('data-font');
      document.body.classList.remove('font-small', 'font-medium', 'font-large');
      document.body.classList.add(fontClass);
    });
  });

  // Theme Buttons
  const themeBtns = document.querySelectorAll('[data-theme]');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const themeClass = btn.getAttribute('data-theme');
      document.body.classList.remove('theme-warm', 'theme-light', 'theme-dark');
      document.body.classList.add(themeClass);
      renderCharts();
    });
  });

  // PDF Export Button
  const btnPdf = document.getElementById('btnExportPdf');
  if (btnPdf) {
    btnPdf.addEventListener('click', exportDashboardPdf);
  }

  // Refresh Button
  const btnRefresh = document.getElementById('btnRefreshData');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => {
      btnRefresh.classList.add('spinning');
      fetchLiveData().finally(() => {
        setTimeout(() => btnRefresh.classList.remove('spinning'), 600);
      });
    });
  }

  // Reset Filters Button
  const btnReset = document.getElementById('btnResetFilters');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      document.getElementById('roleFilter').value = 'ALL';
      document.getElementById('affFilter').value = 'ALL';
      const groupFilter = document.getElementById('groupFilter');
      if (groupFilter) groupFilter.value = 'ALL';
      currentPage51 = 1;
      currentPage52 = 1;
      applyFilters();
    });
  }
}

// LIVE DATA FETCHING FROM GOOGLE APPS SCRIPT API
async function fetchLiveData() {
  if (!GAS_API_URL || GAS_API_URL.trim() === '') {
    const inputUrl = prompt('กรุณากรอก Web App URL ของ Google Apps Script ที่ Deploy จาก Google Sheet tab "calculate":', GAS_API_URL);
    if (inputUrl && inputUrl.trim() !== '') {
      GAS_API_URL = inputUrl.trim();
    } else {
      await loadInitialDataset();
      applyFilters();
      alert('รีเฟรชข้อมูลสำเร็จ! แสดงผลข้อมูลล่าสุดทั้งหมด ' + rawData.length + ' รายการ');
      return;
    }
  }
  
  try {
    const res = await fetch(GAS_API_URL);
    const json = await res.json();
    if (json && json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
      rawData = sanitizeDataset(json.data);
      initDynamicOptions();
      currentPage51 = 1;
      currentPage52 = 1;
      applyFilters();
      alert('ดึงข้อมูล Real-time จาก tab "calculate" สำเร็จ! อัปเดตข้อมูลทั้งหมด ' + json.data.length + ' รายการ');
    } else {
      throw new Error(json.message || 'ไม่สามารถโหลดข้อมูลจากชีตได้');
    }
  } catch (err) {
    console.warn('Realtime fetch failed, falling back to local dataset:', err);
    await loadInitialDataset();
    applyFilters();
    alert('เกิดข้อผิดพลาดในการดึงข้อมูลสด ระบบจะแสดงผลข้อมูลในระบบทั้งหมด ' + rawData.length + ' รายการ');
  }
}

// PDF EXPORT HANDLER
function exportDashboardPdf() {
  const element = document.querySelector('.main-wrapper');
  if (!element) {
    window.print();
    return;
  }

  if (typeof html2pdf !== 'undefined') {
    const opt = {
      margin:       [10, 10, 10, 10],
      filename:     'Analytics_Report_ChiangMai_Summit_2026.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    const btnPdf = document.getElementById('btnExportPdf');
    if (btnPdf) btnPdf.disabled = true;

    html2pdf().set(opt).from(element).save().finally(() => {
      if (btnPdf) btnPdf.disabled = false;
    });
  } else {
    window.print();
  }
}

// INTERACTIVE FILTER ENGINE
function initDynamicOptions() {
  const roleSelect = document.getElementById('roleFilter');
  if (roleSelect) {
    const currentVal = roleSelect.value || 'ALL';
    roleSelect.innerHTML = '<option value="ALL">-- ทุกบทบาทหลัก (ภาพรวม) --</option>';
    const roles = [...new Set(rawData.map(d => d.role).filter(r => r && r !== 'ไม่ระบุ'))];
    roles.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      roleSelect.appendChild(opt);
    });
    roleSelect.value = roles.includes(currentVal) ? currentVal : 'ALL';
  }

  const affSelect = document.getElementById('affFilter');
  if (affSelect) {
    const currentVal = affSelect.value || 'ALL';
    affSelect.innerHTML = '<option value="ALL">-- ทุกสังกัด / หน่วยงาน --</option>';
    const affs = [...new Set(rawData.map(d => d.affiliation).filter(a => a && a !== 'ไม่ระบุ'))].sort();
    affs.forEach(aff => {
      const opt = document.createElement('option');
      opt.value = aff;
      opt.textContent = aff;
      affSelect.appendChild(opt);
    });
    affSelect.value = affs.includes(currentVal) ? currentVal : 'ALL';
  }
}

function bindFilterEvents() {
  const roleFilter = document.getElementById('roleFilter');
  const affFilter = document.getElementById('affFilter');
  const groupFilter = document.getElementById('groupFilter');

  if (roleFilter) roleFilter.addEventListener('change', () => { currentPage51 = 1; currentPage52 = 1; applyFilters(); });
  if (affFilter) affFilter.addEventListener('change', () => { currentPage51 = 1; currentPage52 = 1; applyFilters(); });
  if (groupFilter) groupFilter.addEventListener('change', () => { currentPage51 = 1; currentPage52 = 1; applyFilters(); });
}

function applyFilters() {
  const role = document.getElementById('roleFilter').value;
  const aff = document.getElementById('affFilter').value;

  filteredData = rawData.filter(item => {
    // Role filter
    if (role !== 'ALL' && (item.role || '').replace(/\s+/g, '') !== role.replace(/\s+/g, '')) return false;
    
    // Affiliation filter
    if (aff !== 'ALL' && (item.affiliation || '').replace(/\s+/g, '') !== aff.replace(/\s+/g, '')) return false;
    
    return true;
  });

  renderDashboard();
}

// STATISTICAL CALCULATIONS (Mean X̄, S.D., N, %, Likert Level)
function calcMean(vals) {
  const valid = vals.filter(v => typeof v === 'number' && v > 0);
  if (valid.length === 0) return 0;
  const sum = valid.reduce((a, b) => a + b, 0);
  return Math.round((sum / valid.length) * 100) / 100;
}

function calcSD(vals, meanVal) {
  const valid = vals.filter(v => typeof v === 'number' && v > 0);
  if (valid.length <= 1) return 0;
  const mean = meanVal !== undefined ? meanVal : calcMean(valid);
  const variance = valid.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (valid.length - 1);
  return Math.round(Math.sqrt(variance) * 100) / 100;
}

function getRatingLevel(mean) {
  if (mean >= 4.50) return { text: "มากที่สุด", class: "badge-excellent" };
  if (mean >= 3.50) return { text: "มาก", class: "badge-good" };
  if (mean >= 2.50) return { text: "ปานกลาง", class: "badge-moderate" };
  if (mean >= 1.50) return { text: "น้อย", class: "badge-moderate" };
  return { text: "น้อยที่สุด", class: "badge-moderate" };
}

// MAIN DASHBOARD RENDERER
function renderDashboard() {
  renderKPIs();
  applyGroupVisibility();
  renderCharts();
  renderStatsTable();
  renderQualitativeFeedback();
}

// Show/Hide section chart blocks based on group filter
function applyGroupVisibility() {
  const groupFilter = document.getElementById('groupFilter') ? document.getElementById('groupFilter').value : 'ALL';
  const sectionMap = {
    'p2_1': 'sectionP21',
    'p2_2': 'sectionP22',
    'p2_3': 'sectionP23',
    'p2_4': 'sectionP24',
    'p3_1': 'sectionP31'
  };
  Object.entries(sectionMap).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = (groupFilter === 'ALL' || groupFilter === key) ? '' : 'none';
    }
  });
}

// 1. KPI Summary Render (Top Highest Item & Top Lowest Item)
function renderKPIs() {
  const totalN = filteredData.length;
  document.getElementById('kpiTotalN').textContent = totalN.toLocaleString();
  
  if (totalN === 0) {
    document.getElementById('kpiOverallMean').textContent = '0.00';
    document.getElementById('kpiOverallSD').textContent = 'S.D. = 0.00';
    document.getElementById('kpiTopItem').textContent = '-';
    document.getElementById('kpiTopItemScore').textContent = 'คะแนนเฉลี่ย -';
    document.getElementById('kpiMinItem').textContent = '-';
    document.getElementById('kpiMinItemScore').textContent = 'คะแนนเฉลี่ย -';
    return;
  }

  const groupFilter = document.getElementById('groupFilter') ? document.getElementById('groupFilter').value : 'ALL';
  const itemKeys = Object.keys(QUESTION_META).filter(k => groupFilter === 'ALL' || k.startsWith(groupFilter));
  
  const allValues = [];
  itemKeys.forEach(k => {
    filteredData.forEach(d => {
      if (d[k] > 0) allValues.push(d[k]);
    });
  });

  const overallMean = calcMean(allValues);
  const overallSD = calcSD(allValues, overallMean);

  document.getElementById('kpiOverallMean').textContent = overallMean.toFixed(2);
  document.getElementById('kpiOverallSD').textContent = 'S.D. = ' + overallSD.toFixed(2);

  // Calculate scores per item to find Top Highest Item & Top Lowest Item
  const itemScores = itemKeys.map(k => {
    const vals = [];
    filteredData.forEach(d => { if (d[k] > 0) vals.push(d[k]); });
    return { key: k, meta: QUESTION_META[k], mean: calcMean(vals) };
  }).filter(i => i.mean > 0);

  itemScores.sort((a, b) => b.mean - a.mean);
  const topItem = itemScores[0];
  const minItem = itemScores[itemScores.length - 1];

  if (topItem) {
    document.getElementById('kpiTopItem').textContent = topItem.meta.label;
    document.getElementById('kpiTopItemScore').textContent = 'คะแนนเฉลี่ย ' + topItem.mean.toFixed(2) + ' / 5.00';
  } else {
    document.getElementById('kpiTopItem').textContent = '-';
    document.getElementById('kpiTopItemScore').textContent = 'คะแนนเฉลี่ย -';
  }

  if (minItem) {
    document.getElementById('kpiMinItem').textContent = minItem.meta.label;
    document.getElementById('kpiMinItemScore').textContent = 'คะแนนเฉลี่ย ' + minItem.mean.toFixed(2) + ' / 5.00';
  } else {
    document.getElementById('kpiMinItem').textContent = '-';
    document.getElementById('kpiMinItemScore').textContent = 'คะแนนเฉลี่ย -';
  }
}

function getDomainMeans() {
  const calcGroupMean = (keys) => {
    const vals = [];
    keys.forEach(k => filteredData.forEach(d => { if (d[k] > 0) vals.push(d[k]); }));
    return calcMean(vals);
  };

  return [
    { label: "2.1 ภาพรวมการจัดงาน", mean: calcGroupMean(['p2_1_1', 'p2_1_2', 'p2_1_3', 'p2_1_4']) },
    { label: "2.2 กลุ่มนวัตกรรมการศึกษา (โครงการ IFTE)", mean: calcGroupMean(['p2_2_1', 'p2_2_2', 'p2_2_3', 'p2_2_4']) },
    { label: "2.3 กลุ่มยกระดับสมรรถนะผู้เรียน & Literacy", mean: calcGroupMean(['p2_3_1', 'p2_3_2', 'p2_3_3', 'p2_3_4']) },
    { label: "2.4 กลุ่มการศึกษาปฐมวัยในพื้นที่", mean: calcGroupMean(['p2_4_1', 'p2_4_2', 'p2_4_3', 'p2_4_4']) },
    { label: "3.1 คุณค่าและการนำไปใช้ประโยชน์", mean: calcGroupMean(['p3_1_1', 'p3_1_2']) }
  ];
}

// 2. Charts Render
function renderCharts() {
  renderRadarChart();
  renderRoleDonutChart();
  renderSectionChart('chartP21', ['p2_1_1', 'p2_1_2', 'p2_1_3', 'p2_1_4'], 'chartP21Instance');
  renderSectionChart('chartP22', ['p2_2_1', 'p2_2_2', 'p2_2_3', 'p2_2_4'], 'chartP22Instance');
  renderSectionChart('chartP23', ['p2_3_1', 'p2_3_2', 'p2_3_3', 'p2_3_4'], 'chartP23Instance');
  renderSectionChart('chartP24', ['p2_4_1', 'p2_4_2', 'p2_4_3', 'p2_4_4'], 'chartP24Instance');
  renderSectionChart('chartP31', ['p3_1_1', 'p3_1_2'], 'chartP31Instance');
}

function getThemeColors() {
  const isDark = document.body.classList.contains('theme-dark');
  const isLight = document.body.classList.contains('theme-light');
  
  if (isDark) {
    return { primary: '#38bdf8', secondary: '#34d399', text: '#f8fafc', grid: '#334155' };
  } else if (isLight) {
    return { primary: '#1e3a8a', secondary: '#0284c7', text: '#0f172a', grid: '#e2e8f0' };
  } else {
    // Warm
    return { primary: '#b45309', secondary: '#059669', text: '#451a03', grid: '#fef3c7' };
  }
}

function renderRadarChart() {
  const ctx = document.getElementById('radarChart');
  if (!ctx) return;
  
  if (radarChartInstance) radarChartInstance.destroy();

  const domainMeans = getDomainMeans();
  const colors = getThemeColors();

  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: domainMeans.map(d => d.label.split(' ')[0] + ' ' + d.label.split(' ')[1]),
      datasets: [{
        label: 'คะแนนเฉลี่ย (X̄)',
        data: domainMeans.map(d => d.mean),
        backgroundColor: colors.primary + '33',
        borderColor: colors.primary,
        borderWidth: 2,
        pointBackgroundColor: colors.primary
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 5,
          ticks: { stepSize: 1, color: colors.text },
          grid: { color: colors.grid },
          pointLabels: { color: colors.text, font: { size: 11, family: 'Sarabun' } }
        }
      },
      plugins: {
        legend: { labels: { color: colors.text, font: { family: 'Sarabun' } } },
        datalabels: {
          color: colors.primary,
          font: { weight: 'bold', size: 11, family: 'Sarabun' },
          formatter: (value) => value > 0 ? value.toFixed(2) : ''
        }
      }
    }
  });
}

function renderRoleDonutChart() {
  const ctx = document.getElementById('roleChart');
  if (!ctx) return;
  
  if (roleChartInstance) roleChartInstance.destroy();

  const roleCounts = {};
  filteredData.forEach(d => {
    if (d.role) roleCounts[d.role] = (roleCounts[d.role] || 0) + 1;
  });

  const colors = getThemeColors();
  const palette = ['#b45309', '#059669', '#2563eb', '#d97706', '#8b5cf6'];

  roleChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(roleCounts),
      datasets: [{
        data: Object.values(roleCounts),
        backgroundColor: palette
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: colors.text, font: { family: 'Sarabun' } } },
        datalabels: {
          color: '#ffffff',
          font: { weight: 'bold', size: 12, family: 'Sarabun' },
          formatter: (val, ctx) => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
            const pct = Math.round((val / total) * 100);
            return pct > 5 ? (pct + '%') : '';
          }
        }
      }
    }
  });
}

function renderSectionChart(canvasId, keys, instanceVarName) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  if (window[instanceVarName]) window[instanceVarName].destroy();

  const labels = keys.map(k => QUESTION_META[k].wrapped);
  const means = keys.map(k => calcMean(filteredData.map(d => d[k])));
  const colors = getThemeColors();

  window[instanceVarName] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'คะแนนเฉลี่ย (X̄)',
        data: means,
        backgroundColor: colors.primary,
        borderRadius: 6,
        barThickness: 18
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: { right: 45 }
      },
      scales: {
        x: { min: 0, max: 5.5, ticks: { color: colors.text }, grid: { color: colors.grid } },
        y: {
          ticks: {
            color: colors.text,
            font: { family: 'Sarabun', size: 11 },
            autoSkip: false
          },
          grid: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        datalabels: {
          anchor: 'end',
          align: 'end',
          offset: 6,
          color: colors.primary,
          font: { weight: 'bold', size: 12, family: 'Sarabun' },
          formatter: (value) => value > 0 ? value.toFixed(2) : ''
        }
      }
    }
  });
}

// 3. Detailed Stats Table Render (Without Percentage Column)
function renderStatsTable() {
  const tbody = document.getElementById('tableBody');
  if (!tbody) return;

  tbody.innerHTML = '';

  const totalN = filteredData.length;
  if (totalN === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">ไม่พบข้อมูลตามตัวกรองที่เลือก</td></tr>';
    return;
  }

  const groupFilter = document.getElementById('groupFilter') ? document.getElementById('groupFilter').value : 'ALL';
  const keys = Object.keys(QUESTION_META).filter(k => groupFilter === 'ALL' || k.startsWith(groupFilter));

  keys.forEach(k => {
    const vals = filteredData.map(d => d[k]).filter(v => v > 0);
    const mean = calcMean(vals);
    const sd = calcSD(vals, mean);
    const levelObj = getRatingLevel(mean);
    const meta = QUESTION_META[k];

    const tr = document.createElement('tr');
    tr.innerHTML = '<td><b>' + meta.section + ':</b> ' + meta.label + '</td>' +
      '<td style="text-align: center;">' + vals.length + '</td>' +
      '<td style="text-align: center; font-weight: bold; color: var(--primary);">' + mean.toFixed(2) + '</td>' +
      '<td style="text-align: center;">' + sd.toFixed(2) + '</td>' +
      '<td style="text-align: center;"><span class="badge-level ' + levelObj.class + '">' + levelObj.text + '</span></td>';
    tbody.appendChild(tr);
  });
}

// Helper to filter out trivial / empty / short feedback
function isMeaningfulFeedback(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 5) return false;
  const lower = trimmed.toLowerCase();
  const trivialList = ['-', '.', 'ไม่มี', 'ไม่มีค่ะ', 'ไม่มีครับ', 'ไม่มีข้อเสนอแนะ', 'ไม่มีสิ่งปรับปรุง', 'ดี', 'ดีมาก', 'ทดสอบ', 'เพิ่มเวลา', 'ภาพรวมดี', 'รวดเร็วงานไปเยิ่นเย้อ'];
  if (trivialList.includes(lower)) return false;
  return true;
}

// 4. Qualitative Feedback Render (5.1 Impressions & 5.2 Suggestions - 5 items per page with Pagination)
function renderQualitativeFeedback() {
  const container51 = document.getElementById('feedback51Container');
  const container52 = document.getElementById('feedback52Container');
  const bar51 = document.getElementById('pagination51Bar');
  const bar52 = document.getElementById('pagination52Bar');

  if (container51) container51.innerHTML = '';
  if (container52) container52.innerHTML = '';
  if (bar51) bar51.innerHTML = '';
  if (bar52) bar52.innerHTML = '';

  const items51 = filteredData.filter(d => isMeaningfulFeedback(d.p5_1));
  const items52 = filteredData.filter(d => isMeaningfulFeedback(d.p5_2));

  // --- Render 5.1 (Impressions) ---
  const totalPages51 = Math.max(1, Math.ceil(items51.length / ITEMS_PER_PAGE));
  if (currentPage51 > totalPages51) currentPage51 = totalPages51;
  const startIndex51 = (currentPage51 - 1) * ITEMS_PER_PAGE;
  const pageItems51 = items51.slice(startIndex51, startIndex51 + ITEMS_PER_PAGE);

  pageItems51.forEach(item => {
    const card = document.createElement('div');
    card.className = 'feedback-card';
    card.innerHTML = '<span class="feedback-tag">❤️ ความประทับใจ</span>' +
      '<div class="feedback-text">"' + escapeHtml(item.p5_1) + '"</div>' +
      '<div class="feedback-meta">— ' + escapeHtml(item.role) + ' (' + escapeHtml(item.affiliation) + ')</div>';
    if (container51) container51.appendChild(card);
  });

  if (items51.length === 0 && container51) {
    container51.innerHTML = '<div style="color:var(--text-muted); font-size:0.9rem;">ไม่มีข้อความประทับใจที่เด่นชัดตามตัวกรอง</div>';
  } else if (bar51 && totalPages51 > 1) {
    bar51.innerHTML = `
      <button type="button" class="btn-page" id="btnPrev51" ${currentPage51 === 1 ? 'disabled' : ''}>◀ ก่อนหน้า (Previous)</button>
      <span class="page-info">หน้าที่ ${currentPage51} / ${totalPages51} (รวม ${items51.length} ประเด็น)</span>
      <button type="button" class="btn-page" id="btnNext51" ${currentPage51 === totalPages51 ? 'disabled' : ''}>ถัดไป (Next) ▶</button>
    `;
    document.getElementById('btnPrev51')?.addEventListener('click', () => { currentPage51--; renderQualitativeFeedback(); });
    document.getElementById('btnNext51')?.addEventListener('click', () => { currentPage51++; renderQualitativeFeedback(); });
  }

  // --- Render 5.2 (Suggestions) ---
  const totalPages52 = Math.max(1, Math.ceil(items52.length / ITEMS_PER_PAGE));
  if (currentPage52 > totalPages52) currentPage52 = totalPages52;
  const startIndex52 = (currentPage52 - 1) * ITEMS_PER_PAGE;
  const pageItems52 = items52.slice(startIndex52, startIndex52 + ITEMS_PER_PAGE);

  pageItems52.forEach(item => {
    const card = document.createElement('div');
    card.className = 'feedback-card';
    card.style.borderLeftColor = 'var(--accent)';
    card.innerHTML = '<span class="feedback-tag" style="background:var(--primary-light); color:var(--accent);">💡 ข้อเสนอแนะ</span>' +
      '<div class="feedback-text">"' + escapeHtml(item.p5_2) + '"</div>' +
      '<div class="feedback-meta">— ' + escapeHtml(item.role) + ' (' + escapeHtml(item.affiliation) + ')</div>';
    if (container52) container52.appendChild(card);
  });

  if (items52.length === 0 && container52) {
    container52.innerHTML = '<div style="color:var(--text-muted); font-size:0.9rem;">ไม่มีข้อเสนอแนะที่เด่นชัดตามตัวกรอง</div>';
  } else if (bar52 && totalPages52 > 1) {
    bar52.innerHTML = `
      <button type="button" class="btn-page" id="btnPrev52" ${currentPage52 === 1 ? 'disabled' : ''}>◀ ก่อนหน้า (Previous)</button>
      <span class="page-info">หน้าที่ ${currentPage52} / ${totalPages52} (รวม ${items52.length} ประเด็น)</span>
      <button type="button" class="btn-page" id="btnNext52" ${currentPage52 === totalPages52 ? 'disabled' : ''}>ถัดไป (Next) ▶</button>
    `;
    document.getElementById('btnPrev52')?.addEventListener('click', () => { currentPage52--; renderQualitativeFeedback(); });
    document.getElementById('btnNext52')?.addEventListener('click', () => { currentPage52++; renderQualitativeFeedback(); });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}