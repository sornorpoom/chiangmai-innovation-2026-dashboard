/**
 * Chiang Mai Education Innovation Summit & Showcase 2026
 * Analytics Dashboard Backend API (code.gs)
 * Folder: /for calculate
 *
 * Reads evaluation data directly from Google Sheets Tab "calculate"
 * Tab "calculate" Column Indexes (0-based):
 * 0: Role
 * 1: Affiliation
 * 2-5: 2.1 (p2_1_1 .. p2_1_4)
 * 6-9: 2.2 (p2_2_1 .. p2_2_4)
 * 10-13: 2.3 (p2_3_1 .. p2_3_4)
 * 14-17: 2.4 (p2_4_1 .. p2_4_4)
 * 18-19: 3.1 (p3_1_1 .. p3_1_2)
 * 20: 5.1 Feedback Impressions
 * 21: 5.2 Feedback Suggestions
 */

function doGet(e) {
  try {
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
      const parseNum = (val) => {
        const num = parseFloat(val);
        return (!isNaN(num) && num > 0) ? num : 0;
      };

      return {
        role: row[0] ? String(row[0]).trim() : "ไม่ระบุ",
        affiliation: row[1] ? String(row[1]).trim() : "ไม่ระบุ",
        
        // 2.1 ภาพรวมการจัดงาน (4 items: row[2] - row[5])
        p2_1_1: parseNum(row[2]),
        p2_1_2: parseNum(row[3]),
        p2_1_3: parseNum(row[4]),
        p2_1_4: parseNum(row[5]),
        
        // 2.2 กลุ่มนวัตกรรมการศึกษา IFTE (4 items: row[6] - row[9])
        p2_2_1: parseNum(row[6]),
        p2_2_2: parseNum(row[7]),
        p2_2_3: parseNum(row[8]),
        p2_2_4: parseNum(row[9]),
        
        // 2.3 กลุ่ม Literacy & สมรรถนะครู (4 items: row[10] - row[13])
        p2_3_1: parseNum(row[10]),
        p2_3_2: parseNum(row[11]),
        p2_3_3: parseNum(row[12]),
        p2_3_4: parseNum(row[13]),
        
        // 2.4 กลุ่มการศึกษาปฐมวัย (4 items: row[14] - row[17])
        p2_4_1: parseNum(row[14]),
        p2_4_2: parseNum(row[15]),
        p2_4_3: parseNum(row[16]),
        p2_4_4: parseNum(row[17]),
        
        // 3.1 คุณค่าและการนำไปใช้ประโยชน์ (2 items: row[18] - row[19])
        p3_1_1: parseNum(row[18]),
        p3_1_2: parseNum(row[19]),
        
        // 5.1 & 5.2 ความคิดเห็น (row[20] & row[21])
        p5_1: row[20] ? String(row[20]).trim() : "",
        p5_2: row[21] ? String(row[21]).trim() : ""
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
