/**
 * Chiang Mai Education Innovation Summit & Showcase 2026
 * Analytics Dashboard Backend API (code.gs)
 * Folder: /for calculate
 *
 * Reads evaluation data directly from Google Sheets Tab "calculate"
 * and serves structured JSON for real-time dashboard updates.
 */

function doGet(e) {
  try {
    // Local scope variables to avoid collision with existing global constants in Apps Script
    const targetSpreadsheetId = "1ORc-Dgv27i4gknF55netGJfgxaENpm3vttExcQY5Mlg";
    const targetSheetTabName = "calculate";

    const ss = SpreadsheetApp.openById(targetSpreadsheetId);
    const sheet = ss.getSheetByName(targetSheetTabName) || ss.getSheets()[0];
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    if (!values || values.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        total: 0,
        data: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const rows = values.slice(1);
    
    const parsedData = rows.map(row => {
      // Helper to safely parse numeric ratings (1 to 5)
      const parseNum = (val) => {
        const num = parseFloat(val);
        return (!isNaN(num) && num > 0) ? num : 0;
      };

      return {
        timestamp: row[0] ? String(row[0]) : "",
        email: row[1] ? String(row[1]) : "",
        role: row[2] ? String(row[2]).trim() : "ไม่ระบุ",
        affiliation: row[3] ? String(row[3]).trim() : "ไม่ระบุ",
        
        // 2.1 ภาพรวมการจัดงาน (4 items)
        p2_1_1: parseNum(row[4]),
        p2_1_2: parseNum(row[5]),
        p2_1_3: parseNum(row[6]),
        p2_1_4: parseNum(row[7]),
        
        // 2.2 กลุ่มนวัตกรรมการศึกษา IFTE (4 items)
        p2_2_1: parseNum(row[8]),
        p2_2_2: parseNum(row[9]),
        p2_2_3: parseNum(row[10]),
        p2_2_4: parseNum(row[11]),
        
        // 2.3 กลุ่ม Literacy & สมรรถนะครู (4 items)
        p2_3_1: parseNum(row[12]),
        p2_3_2: parseNum(row[13]),
        p2_3_3: parseNum(row[14]),
        p2_3_4: parseNum(row[15]),
        
        // 2.4 กลุ่มการศึกษาปฐมวัย (4 items)
        p2_4_1: parseNum(row[16]),
        p2_4_2: parseNum(row[17]),
        p2_4_3: parseNum(row[18]),
        p2_4_4: parseNum(row[19]),
        
        // 3.1 คุณค่าและการนำไปใช้ประโยชน์ (2 items)
        p3_1_1: parseNum(row[20]),
        p3_1_2: parseNum(row[21]),
        
        // 5.1 & 5.2 ความคิดเห็น
        p5_1: row[22] ? String(row[22]).trim() : "",
        p5_2: row[23] ? String(row[23]).trim() : ""
      };
    }).filter(r => r.role !== "ไม่ระบุ" || r.p2_1_1 > 0);

    const responseOutput = ContentService.createTextOutput(JSON.stringify({
      status: "success",
      total: parsedData.length,
      updatedAt: new Date().toISOString(),
      data: parsedData
    })).setMimeType(ContentService.MimeType.JSON);

    return responseOutput;

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
