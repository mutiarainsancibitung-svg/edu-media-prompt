/**
 * Utilitas Excel (.xlsx) murni di browser (tanpa dependency eksternal):
 * 1) Ekspor daftar kode aktivasi & hasil generate massal
 * 2) Generator Template Excel ber-trigger Dropdown (OOXML Data Validations)
 * 3) Parser workbook .xlsx (mendukung ZIP Store & Deflate / Excel / LibreOffice / Google Sheets)
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createStoredZipBytes(entries) {
  const encoder = new TextEncoder();
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new ArrayBuffer(30);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // Store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);

    localChunks.push(new Uint8Array(localHeader), nameBytes, dataBytes);

    const centralHeader = new ArrayBuffer(46);
    const cv = new DataView(centralHeader);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);

    centralChunks.push(new Uint8Array(centralHeader), nameBytes);
    offset += 30 + nameBytes.length + dataBytes.length;
  }

  const centralSize = centralChunks.reduce((sum, c) => sum + c.length, 0);
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const allParts = [...localChunks, ...centralChunks, new Uint8Array(eocd)];
  const totalLen = allParts.reduce((acc, part) => acc + part.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of allParts) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function unescapeXml(value) {
  return String(value ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function buildColLetter(index) {
  let n = index + 1;
  let col = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

function colLetterToIndex(letters) {
  let idx = 0;
  const clean = letters.toUpperCase();
  for (let i = 0; i < clean.length; i++) {
    idx = idx * 26 + (clean.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function buildStyledStylesXml() {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="2">' +
    '<font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
    '</fonts>' +
    '<fills count="3">' +
    '<fill><patternFill patternType="none"/></fill>' +
    '<fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF1D4ED8"/><bgColor indexed="64"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2">' +
    '<border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' +
    '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="3">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>' +
    '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>'
  );
}

function buildRowsXml(rows, useHeaderStyle = true) {
  let xml = '';
  rows.forEach((row, rIndex) => {
    const excelRow = rIndex + 1;
    const styleAttr = rIndex === 0 && useHeaderStyle ? ' s="1"' : ' s="2"';
    xml += `<row r="${excelRow}"${rIndex === 0 ? ' ht="24" customHeight="1"' : ''}>`;
    row.forEach((val, cIndex) => {
      const col = buildColLetter(cIndex);
      xml += `<c r="${col}${excelRow}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${escapeXml(val)}</t></is></c>`;
    });
    xml += '</row>';
  });
  return xml;
}

function triggerBlobDownload(bytes, filenamePrefix) {
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '_',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}_${stamp}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function applyWorkbookCellStyle(cell, isHeader) {
  cell.numFmt = '@';
  cell.alignment = { vertical: 'middle', wrapText: true };
  cell.border = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };
  if (isHeader) {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
  } else {
    cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF0F172A' } };
  }
}

/**
 * Membuat workbook melalui ExcelJS agar paket OOXML lengkap dan kompatibel
 * dengan Microsoft Excel desktop, LibreOffice, dan Google Sheets.
 */
export async function buildStyledWorkbookBytes({ sheets }) {
  // Muat generator hanya ketika admin menekan tombol Excel agar bundle utama tetap ringan.
  const excelModule = await import('exceljs');
  const ExcelJS = excelModule.default || excelModule;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Edu-Prompt Media';
  workbook.company = 'Edu-Prompt Media';
  workbook.created = new Date();
  workbook.modified = new Date();

  sheets.forEach((sheet) => {
    const worksheet = workbook.addWorksheet(sheet.name, {
      views: [{ state: 'frozen', ySplit: 1 }],
      pageSetup: { margins: { left: 0.25, right: 0.25, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } },
    });

    (sheet.colWidths || [24, 34, 26]).forEach((width, index) => {
      worksheet.getColumn(index + 1).width = width;
    });

    (sheet.rows || [[]]).forEach((values, rowIndex) => {
      const row = worksheet.addRow(values.map((value) => String(value ?? '')));
      row.height = rowIndex === 0 ? 24 : 21;
      row.eachCell({ includeEmpty: true }, (cell) => applyWorkbookCellStyle(cell, rowIndex === 0));
    });

    if (sheet.autoFilter !== false && worksheet.rowCount > 0 && worksheet.columnCount > 0) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: Math.max(1, worksheet.rowCount), column: worksheet.columnCount },
      };
    }

    (sheet.dataValidations || []).forEach((validation) => {
      const startRow = validation.startRow || 2;
      const endRow = validation.endRow || 201;
      const columnLetter = buildColLetter(validation.column - 1);
      worksheet.dataValidations.add(`${columnLetter}${startRow}:${columnLetter}${endRow}`, {
        type: 'list',
        allowBlank: true,
        showInputMessage: true,
        showErrorMessage: false,
        promptTitle: validation.promptTitle,
        prompt: validation.prompt,
        formulae: [`"${validation.options.join(',')}"`],
      });
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

function buildLegacyStyledWorkbookBytes({ sheets }) {
  const ctOverrides = [
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
  ];
  const wbSheetsXml = [];
  const wbRelsXml = [];
  const entries = [];

  sheets.forEach((sheet, idx) => {
    const num = idx + 1;
    const partPath = `worksheets/sheet${num}.xml`;
    ctOverrides.push(
      `<Override PartName="/xl/${partPath}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    );
    wbSheetsXml.push(`<sheet name="${escapeXml(sheet.name)}" sheetId="${num}" r:id="rId${num}"/>`);
    wbRelsXml.push(
      `<Relationship Id="rId${num}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="${partPath}"/>`
    );

    const colsXml = (sheet.colWidths || [24, 34, 26])
      .map((w, ci) => `<col min="${ci + 1}" max="${ci + 1}" width="${w}" customWidth="1"/>`)
      .join('');
    const rowsXml = buildRowsXml(sheet.rows || [[]], true);
    const maxColLetter = buildColLetter(Math.max(0, (sheet.rows?.[0]?.length || 1) - 1));
    const lastRow = Math.max(1, sheet.rows?.length || 1);
    const autoFilterXml = sheet.autoFilter !== false ? `<autoFilter ref="A1:${maxColLetter}${lastRow}"/>` : '';
    const dvXml = sheet.dataValidationsXml || '';

    entries.push({
      name: `xl/${partPath}`,
      content:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
        `<cols>${colsXml}</cols>` +
        `<sheetData>${rowsXml}</sheetData>` +
        autoFilterXml +
        dvXml +
        '<pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>' +
        '</worksheet>',
    });
  });

  const styleRelId = `rId${sheets.length + 1}`;
  wbRelsXml.push(
    `<Relationship Id="${styleRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
  );

  entries.unshift(
    {
      name: '[Content_Types].xml',
      content:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        ctOverrides.join('') +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      content:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>',
    },
    {
      name: 'xl/workbook.xml',
      content:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        `<sheets>${wbSheetsXml.join('')}</sheets></workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        wbRelsXml.join('') +
        '</Relationships>',
    },
    {
      name: 'xl/styles.xml',
      content: buildStyledStylesXml(),
    }
  );

  return createStoredZipBytes(entries);
}

export async function buildBulkUserTemplateBytes() {
  return buildStyledWorkbookBytes({
    sheets: [
      {
        name: 'Daftar User',
        colWidths: [28, 34, 28, 22, 22],
        rows: [['Nama Lengkap', 'Email', 'Generate Kode', 'Masa Berlaku', 'Jumlah Device']],
        dataValidations: [
          {
            column: 3,
            promptTitle: 'Opsi Generate Kode',
            prompt: 'Pilih AUTO atau ketik kode aktivasi custom.',
            options: ['AUTO (Generate Otomatis)'],
          },
          {
            column: 4,
            promptTitle: 'Masa Berlaku Akun',
            prompt: 'Pilih durasi atau ketik tanggal YYYY-MM-DD.',
            options: ['Tanpa Batas', '7 Hari', '14 Hari', '30 Hari', '90 Hari', '180 Hari', '365 Hari'],
          },
          {
            column: 5,
            promptTitle: 'Jumlah Device',
            prompt: 'Pilih batas perangkat per akun pengguna.',
            options: ['Ikut Global', '1 Perangkat', '2 Perangkat', '3 Perangkat', '5 Perangkat', 'Tanpa Batas'],
          },
        ],
      },
      {
        name: 'Panduan Pilihan',
        colWidths: [24, 48, 38],
        autoFilter: false,
        rows: [
          ['Kolom', 'Cara Pengisian', 'Pilihan Dropdown Bawaan'],
          ['Nama Lengkap', 'Isi nama lengkap pengguna (2-120 karakter).', 'Teks bebas'],
          ['Email', 'Isi alamat email aktif unik pengguna.', 'Format email valid'],
          [
            'Generate Kode',
            'Pilih dropdown AUTO agar dibuat otomatis oleh sistem, atau ketik kode custom Anda sendiri.',
            'AUTO (Generate Otomatis) / Manual',
          ],
          [
            'Masa Berlaku',
            'Pilih durasi dari dropdown atau tulis tanggal akhir format YYYY-MM-DD (misal 2027-06-30).',
            'Tanpa Batas, 7 Hari, 14 Hari, 30 Hari, 90 Hari, 180 Hari, 365 Hari',
          ],
          [
            'Jumlah Device',
            'Pilih maksimal perangkat aktif bersamaan yang diizinkan untuk akun tersebut.',
            'Ikut Global, 1 Perangkat, 2 Perangkat, 3 Perangkat, 5 Perangkat, Tanpa Batas',
          ],
        ],
      },
    ],
  });
}

export async function downloadBulkUserTemplateXlsx(filenamePrefix = 'Template_Pendaftaran_User_Massal') {
  const bytes = await buildBulkUserTemplateBytes();
  triggerBlobDownload(bytes, filenamePrefix);
}

export async function downloadBulkRegisterResultXlsx(results = [], filenamePrefix = 'Hasil_Pendaftaran_Massal') {
  const rows = [
    ['No', 'Nama Lengkap', 'Email', 'Kode Aktivasi', 'Sandi Sementara', 'Masa Berlaku', 'Batas Device', 'Status', 'Keterangan'],
    ...results.map((r, idx) => [
      String(idx + 1),
      r.name || '',
      r.email || '',
      r.code || '-',
      r.temporaryPassword || '-',
      r.expiresLabel || 'Tanpa Batas',
      r.deviceLimitLabel || 'Ikut Global',
      r.status === 'created' ? 'Berhasil' : 'Dilewati',
      r.note || '',
    ]),
  ];
  const bytes = await buildStyledWorkbookBytes({
    sheets: [
      {
        name: 'Hasil Pendaftaran',
        colWidths: [8, 26, 32, 20, 20, 22, 20, 14, 34],
        rows,
      },
    ],
  });
  triggerBlobDownload(bytes, filenamePrefix);
}

export async function downloadActivationCodesXlsx(rows, filenamePrefix = 'MIM_Kode_Aktivasi') {
  const safeRows = Array.isArray(rows) && rows.length ? rows : [['Nomor', 'Email', 'Kode']];
  const bytes = await buildStyledWorkbookBytes({
    sheets: [
      {
        name: 'Kode Aktivasi',
        colWidths: [10, 38, 24],
        rows: safeRows,
      },
    ],
  });
  triggerBlobDownload(bytes, filenamePrefix);
}

async function decompressDeflateRaw(compressedBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser tidak mendukung DecompressionStream untuk membaca file Excel terkompresi.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([compressedBytes]).stream().pipeThrough(ds);
  const decompressedBuf = await new Response(stream).arrayBuffer();
  return new Uint8Array(decompressedBuf);
}

async function readZipTextEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('File bukan arsip .xlsx yang valid.');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');
  const result = {};
  let ptr = cdOffset;

  for (let e = 0; e < totalEntries; e++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const fileName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (!fileName.endsWith('.xml')) continue;

    const lNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

    let plainBytes;
    if (method === 0) {
      plainBytes = rawSlice;
    } else if (method === 8) {
      plainBytes = await decompressDeflateRaw(rawSlice);
    } else {
      continue;
    }
    result[fileName] = decoder.decode(plainBytes);
  }
  return result;
}

function parseSharedStrings(xml) {
  if (!xml) return [];
  const strings = [];
  const siMatches = xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g);
  for (const m of siMatches) {
    const inner = m[1];
    const parts = [];
    const tMatches = inner.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g);
    for (const t of tMatches) {
      parts.push(unescapeXml(t[1]));
    }
    strings.push(parts.join(''));
  }
  return strings;
}

function excelSerialToIsoDate(serialNum) {
  if (!Number.isFinite(serialNum) || serialNum < 25000 || serialNum > 80000) return null;
  const utcDays = Math.floor(serialNum - 25569);
  const dt = new Date(utcDays * 86400 * 1000);
  if (Number.isNaN(dt.getTime())) return null;
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseWorksheetMatrix(sheetXml, sharedStrings) {
  const rows = [];
  const rowMatches = sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g);
  for (const rm of rowMatches) {
    const rowArr = [];
    const cellMatches = rm[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g);
    for (const cm of cellMatches) {
      const attrs = cm[1];
      const inner = cm[2];
      const refMatch = attrs.match(/\br="([A-Z]+)\d+"/i);
      const colIdx = refMatch ? colLetterToIndex(refMatch[1]) : rowArr.length;
      const typeMatch = attrs.match(/\bt="([^"]+)"/i);
      const cellType = typeMatch ? typeMatch[1] : '';

      let val = '';
      if (cellType === 'inlineStr') {
        const tMatches = inner.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g);
        const pieces = [];
        for (const t of tMatches) pieces.push(unescapeXml(t[1]));
        val = pieces.join('');
      } else {
        const vMatch = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        const rawV = vMatch ? unescapeXml(vMatch[1]) : '';
        if (cellType === 's') {
          const sIdx = parseInt(rawV, 10);
          val = sharedStrings[sIdx] ?? '';
        } else if (cellType === 'b') {
          val = rawV === '1' ? 'TRUE' : 'FALSE';
        } else if (cellType === 'str' || cellType === 'e') {
          val = rawV;
        } else {
          // Numerik / serial tanggal Excel
          val = rawV;
        }
      }
      while (rowArr.length <= colIdx) rowArr.push('');
      rowArr[colIdx] = String(val).trim();
    }
    rows.push(rowArr);
  }
  return rows;
}

export function normalizeExpiryCell(rawValue) {
  const raw = String(rawValue ?? '').trim();
  const lower = raw.toLowerCase();
  if (!raw || lower === 'tanpa batas' || lower === 'unlimited' || lower === 'selamanya' || lower === '0') {
    return { expiresDays: 0, expiresAt: '', label: 'Tanpa Batas' };
  }
  if (/^\d{5}(\.\d+)?$/.test(raw)) {
    const serialDate = excelSerialToIsoDate(parseFloat(raw));
    if (serialDate) {
      return { expiresDays: 0, expiresAt: serialDate, label: serialDate };
    }
  }
  const daysMatch = lower.match(/^(\d+)\s*(?:hari)?$/);
  if (daysMatch) {
    const d = parseInt(daysMatch[1], 10);
    return { expiresDays: d, expiresAt: '', label: d <= 0 ? 'Tanpa Batas' : `${d} Hari` };
  }
  return { expiresDays: 0, expiresAt: raw, label: raw };
}

export function normalizeDeviceCell(rawValue) {
  const raw = String(rawValue ?? '').trim();
  const lower = raw.toLowerCase();
  if (!raw || lower.includes('global') || lower === 'default') {
    return { maxDevices: 'global', label: 'Ikut Global' };
  }
  if (lower.includes('tanpa batas') || lower === 'unlimited' || lower === 'bebas' || lower === '0' || lower === '∞') {
    return { maxDevices: 0, label: 'Tanpa Batas' };
  }
  const m = lower.match(/\d+/);
  if (m) {
    const count = Math.min(25, Math.max(1, parseInt(m[0], 10)));
    return { maxDevices: count, label: `${count} Perangkat` };
  }
  return { maxDevices: 'global', label: 'Ikut Global' };
}

export async function parseBulkUserXlsxFile(arrayBuffer) {
  const entries = await readZipTextEntries(arrayBuffer);
  const sheetKey = entries['xl/worksheets/sheet1.xml']
    ? 'xl/worksheets/sheet1.xml'
    : Object.keys(entries).find((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));

  if (!sheetKey || !entries[sheetKey]) {
    throw new Error('Sheet pertama tidak ditemukan di dalam file .xlsx.');
  }

  const sharedStrings = parseSharedStrings(entries['xl/sharedStrings.xml']);
  const matrix = parseWorksheetMatrix(entries[sheetKey], sharedStrings);
  if (matrix.length < 2) {
    throw new Error('File Excel belum berisi baris data pengguna.');
  }

  const headerRow = matrix[0].map((h) => String(h || '').toLowerCase());
  const findCol = (keywords, fallbackIdx) => {
    const idx = headerRow.findIndex((h) => keywords.some((kw) => h.includes(kw)));
    return idx >= 0 ? idx : fallbackIdx;
  };

  const nameIdx = findCol(['nama'], 0);
  const emailIdx = findCol(['email'], 1);
  const codeIdx = findCol(['kode', 'code'], 2);
  const expiryIdx = findCol(['berlaku', 'expiry', 'exp'], 3);
  const deviceIdx = findCol(['device', 'perangkat'], 4);

  const parsedEntries = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    const name = String(row[nameIdx] || '').trim();
    const email = String(row[emailIdx] || '').trim();
    if (!name && !email) continue;

    const rawCode = String(row[codeIdx] || '').trim();
    const accessCode = !rawCode || rawCode.toUpperCase().startsWith('AUTO') ? 'AUTO' : rawCode.toUpperCase();
    const expInfo = normalizeExpiryCell(row[expiryIdx]);
    const devInfo = normalizeDeviceCell(row[deviceIdx]);

    parsedEntries.push({
      rowNumber: r + 1,
      name,
      email,
      accessCode,
      expiresDays: expInfo.expiresDays,
      expiresAt: expInfo.expiresAt,
      expiresLabel: expInfo.label,
      maxDevices: devInfo.maxDevices,
      deviceLabel: devInfo.label,
    });
  }

  return parsedEntries;
}
