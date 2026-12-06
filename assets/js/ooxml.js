/* ============================================================
   Keray OS — 导出内核（OOXML）
   零依赖生成真正的 .docx / .xlsx / .pptx：
   自写 ZIP（store 模式）+ 最小合规 OOXML 包
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- CRC32 / ZIP ---------------- */
  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  const enc = new TextEncoder();
  function utf8(s) { return enc.encode(s); }

  function zip(files) {
    const chunks = [];
    const central = [];
    let offset = 0;
    const DOS_TIME = 0x6000; // 12:00
    const DOS_DATE = 0x5A21; // 2026-12-06 -> ((2026-1980)<<9)|(12<<5)|6

    files.forEach(function (f) {
      const name = utf8(f.name);
      const data = typeof f.data === 'string' ? utf8(f.data) : f.data;
      const crc = crc32(data);

      const local = new Uint8Array(30 + name.length);
      const dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);          // version
      dv.setUint16(6, 0x0800, true);      // UTF-8 flag
      dv.setUint16(8, 0, true);           // store
      dv.setUint16(10, DOS_TIME, true);
      dv.setUint16(12, DOS_DATE, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, name.length, true);
      dv.setUint16(28, 0, true);
      local.set(name, 30);

      chunks.push(local, data);

      const cd = new Uint8Array(46 + name.length);
      const cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, DOS_TIME, true);
      cv.setUint16(14, DOS_DATE, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cd.set(name, 46);
      central.push(cd);

      offset += local.length + data.length;
    });

    let cdSize = 0;
    central.forEach(function (c) { cdSize += c.length; });

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const all = chunks.concat(central, [eocd]);
    const total = all.reduce(function (n, c) { return n + c.length; }, 0);
    const out = new Uint8Array(total);
    let p = 0;
    all.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  function saveBytes(bytes, name, mime) {
    saveBlob(new Blob([bytes], { type: mime || 'application/octet-stream' }), name);
  }

  /* ---------------- XML 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

  /* ---------------- DOCX ---------------- */
  const DOCX_CT = XML_HEAD + `
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const DOCX_RELS = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const DOCX_DOC_RELS = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const DOCX_STYLES = XML_HEAD + `
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="160" w:line="259" w:lineRule="auto"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="100"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:style>
</w:styles>`;

  function runXml(text, fmt) {
    if (!text) return '';
    let rpr = '';
    if (fmt && (fmt.b || fmt.i || fmt.u || fmt.size)) {
      rpr = '<w:rPr>' + (fmt.b ? '<w:b/>' : '') + (fmt.i ? '<w:i/>' : '') +
        (fmt.u ? '<w:u w:val="single"/>' : '') +
        (fmt.size ? '<w:sz w:val="' + Math.round(fmt.size * 2) + '"/>' : '') + '</w:rPr>';
    }
    return text.split('\n').map(function (seg, i) {
      return '<w:r>' + rpr + (i ? '<w:br/>' : '') +
        '<w:t xml:space="preserve">' + esc(seg) + '</w:t></w:r>';
    }).join('');
  }

  function inlineFrom(node, fmt) {
    let out = '';
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out += runXml(n.nodeValue, fmt); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toLowerCase();
      if (tag === 'br') { out += '<w:r><w:br/></w:r>'; return; }
      if (tag === 'img') { out += runXml('[图片]', fmt); return; }
      const f = Object.assign({}, fmt);
      if (tag === 'b' || tag === 'strong') f.b = true;
      if (tag === 'i' || tag === 'em') f.i = true;
      if (tag === 'u') f.u = true;
      if (/^h[1-6]$/.test(tag)) f.size = tag === 'h1' ? 22 : tag === 'h2' ? 18 : 15;
      out += inlineFrom(n, f);
    });
    return out;
  }

  function paraXml(node) {
    const tag = (node.tagName || '').toLowerCase();
    const style = { h1: 'Heading1', h2: 'Heading2', h3: 'Heading3', h4: 'Heading3' }[tag];
    const pPr = style ? '<w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>' : '';
    return '<w:p>' + pPr + inlineFrom(node, {}) + '</w:p>';
  }

  function htmlToBody(html) {
    const doc = new DOMParser().parseFromString(html || '<p></p>', 'text/html');
    let body = '';
    (function walk(parent) {
      Array.from(parent.children).forEach(function (el) {
        const tag = el.tagName.toLowerCase();
        if (tag === 'ul' || tag === 'ol') {
          Array.from(el.children).forEach(function (li, i) {
            body += '<w:p><w:pPr><w:ind w:left="360" w:hanging="240"/></w:pPr>' +
              runXml((tag === 'ol' ? (i + 1) + '. ' : '• '), {}) + inlineFrom(li, {}) + '</w:p>';
          });
          return;
        }
        if (tag === 'table') {
          // 简易表格：逐行输出为制表符分隔段落，避免复杂 tbl 结构损坏文件
          Array.from(el.querySelectorAll('tr')).forEach(function (tr) {
            const cells = Array.from(tr.children).map(function (c) { return c.textContent.trim(); });
            body += '<w:p>' + runXml(cells.join('  |  '), {}) + '</w:p>';
          });
          return;
        }
        if (tag === 'div' || tag === 'section' || tag === 'article') { walk(el); return; }
        if (tag === 'pre') {
          body += '<w:p>' + runXml(el.textContent, {}) + '</w:p>';
          return;
        }
        body += paraXml(el);
      });
    })(doc.body);
    if (!body) body = '<w:p/>';
    return body;
  }

  function docx(opts) {
    opts = opts || {};
    const body = htmlToBody(opts.html);
    const documentXml = XML_HEAD + `
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="851" w:footer="992" w:gutter="0"/></w:sectPr></w:body>
</w:document>`;

    const bytes = zip([
      { name: '[Content_Types].xml', data: DOCX_CT },
      { name: '_rels/.rels', data: DOCX_RELS },
      { name: 'word/document.xml', data: documentXml },
      { name: 'word/_rels/document.xml.rels', data: DOCX_DOC_RELS },
      { name: 'word/styles.xml', data: DOCX_STYLES },
    ]);
    return { bytes: bytes, name: (opts.name || 'document') + '.docx' };
  }

  /* ---------------- XLSX ---------------- */
  const XLSX_STYLES = XML_HEAD + `
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>`;

  function colName(n) {
    let s = '';
    n = n + 1;
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function sheetXml(rows) {
    let maxCol = 0;
    rows.forEach(function (r) { if (r.length > maxCol) maxCol = r.length; });
    maxCol = Math.max(maxCol, 8);
    let cols = '<cols>';
    for (let i = 0; i < maxCol; i++) {
      const w = i === 0 ? 18 : 14;
      cols += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
    }
    cols += '</cols>';

    const lines = rows.map(function (row, ri) {
      const cells = row.map(function (v, ci) {
        if (v === null || v === undefined || v === '') return '';
        const ref = colName(ci) + (ri + 1);
        if (typeof v === 'object') {
          if (v.f) return '<c r="' + ref + '"><f>' + esc(String(v.f)) + '</f><v>' + (Number.isFinite(v.v) ? v.v : 0) + '</v></c>';
          const t0 = String(v.v == null ? '' : v.v);
          if (/^-?\d+(\.\d+)?$/.test(t0) && t0.length <= 15) return '<c r="' + ref + '"><v>' + t0 + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(t0) + '</t></is></c>';
        }
        const s = String(v);
        if (/^-?\d+(\.\d+)?$/.test(s) && s.length <= 15) {
          return '<c r="' + ref + '"><v>' + s + '</v></c>';
        }
        return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(s) + '</t></is></c>';
      }).join('');
      return '<row r="' + (ri + 1) + '">' + cells + '</row>';
    }).join('');

    return XML_HEAD + `
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<dimension ref="A1:${colName(maxCol - 1)}${Math.max(rows.length, 1)}"/>
${cols}
<sheetData>${lines}</sheetData>
</worksheet>`;
  }

  function xlsx(opts) {
    opts = opts || {};
    const sheets = (opts.sheets && opts.sheets.length ? opts.sheets : [{ name: 'Sheet1', rows: [] }])
      .map(function (s, i) { return { name: String(s.name || ('Sheet' + (i + 1))).slice(0, 31).replace(/[\\/:*?\[\]]/g, '-'), rows: s.rows || [] }; });

    const ct = XML_HEAD + `
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${sheets.map(function (s, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('\n')}
</Types>`;

    const rootRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const wb = XML_HEAD + `
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>${sheets.map(function (s, i) {
      return '<sheet name="' + esc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('')}</sheets>
</workbook>`;

    const wbRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${sheets.map(function (s, i) {
      return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('\n')}
<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const files = [
      { name: '[Content_Types].xml', data: ct },
      { name: '_rels/.rels', data: rootRels },
      { name: 'xl/workbook.xml', data: wb },
      { name: 'xl/_rels/workbook.xml.rels', data: wbRels },
      { name: 'xl/styles.xml', data: XLSX_STYLES },
    ];
    sheets.forEach(function (s, i) {
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s.rows) });
    });

    return { bytes: zip(files), name: (opts.name || 'workbook') + '.xlsx' };
  }

  /* ---------------- PPTX ---------------- */
  const EMU = 914400; // 1 inch
  const SLIDE_W = 10 * EMU, SLIDE_H = 5.625 * EMU;

  const PPT_THEME = XML_HEAD + `
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Keray">
<a:themeElements>
<a:clrScheme name="Keray"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F2430"/></a:dk2><a:lt2><a:srgbClr val="F3F5FA"/></a:lt2><a:accent1><a:srgbClr val="2F6BFF"/></a:accent1><a:accent2><a:srgbClr val="00B3A4"/></a:accent2><a:accent3><a:srgbClr val="7C5CFF"/></a:accent3><a:accent4><a:srgbClr val="FF9F0A"/></a:accent4><a:accent5><a:srgbClr val="FF5C7A"/></a:accent5><a:accent6><a:srgbClr val="5AC8FA"/></a:accent6><a:hlink><a:srgbClr val="2F6BFF"/></a:hlink><a:folHlink><a:srgbClr val="7C5CFF"/></a:folHlink></a:clrScheme>
<a:fontScheme name="Keray"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface="Microsoft YaHei"/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface="Microsoft YaHei"/><a:cs typeface=""/></a:minorFont></a:fontScheme>
<a:fmtScheme name="Keray">
<a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="50000"/></a:schemeClr></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:shade val="80000"/></a:schemeClr></a:solidFill></a:fillStyleLst>
<a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>
<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>
<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="50000"/></a:schemeClr></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:shade val="80000"/></a:schemeClr></a:solidFill></a:bgFillStyleLst>
</a:fmtScheme>
</a:themeElements>
<a:objectDefaults/><a:extraClrSchemeLst/>
</a:theme>`;

  const PPT_MASTER = XML_HEAD + `
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
<p:txStyles>
<p:titleStyle><a:lvl1pPr><a:defRPr sz="4400" b="1"/></a:lvl1pPr></p:titleStyle>
<p:bodyStyle><a:lvl1pPr><a:defRPr sz="2000"/></a:lvl1pPr><a:lvl2pPr><a:defRPr sz="1800"/></a:lvl2pPr><a:lvl3pPr><a:defRPr sz="1600"/></a:lvl3pPr></p:bodyStyle>
<p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle>
</p:txStyles>
</p:sldMaster>`;

  const PPT_LAYOUT = XML_HEAD + `
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
<p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

  function shapeXml(sh, id) {
    const x = Math.round((sh.x || 0) * EMU);
    const y = Math.round((sh.y || 0) * EMU);
    const w = Math.round((sh.w || 2) * EMU);
    const h = Math.round((sh.h || 0.6) * EMU);
    const size = Math.round((sh.size || 18) * 100); // pt -> 1/100 pt
    const color = (sh.color || '1F2430').replace('#', '');
    const bold = sh.bold ? ' b="1"' : '';
    const align = sh.align || 'l';

    const paras = String(sh.text || '').split('\n').map(function (line) {
      return '<a:p><a:pPr algn="' + align + '"/><a:r><a:rPr lang="zh-CN" altLang="en-US" sz="' + size + '"' + bold + ' dirty="0"><a:solidFill><a:srgbClr val="' + color + '"/></a:solidFill></a:rPr><a:t>' + esc(line) + '</a:t></a:r></a:p>';
    }).join('');

    return '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="TextBox ' + id + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>' +
      '<p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>' +
      '<p:txBody><a:bodyPr wrap="square" rtlCol="0"><a:normAutofit/></a:bodyPr><a:lstStyle/>' + paras + '</p:txBody></p:sp>';
  }

  function slideXml(slide) {
    const shapes = (slide.shapes || []).slice(0, 40).map(function (s, i) { return shapeXml(s, i + 2); }).join('');
    let bg = '';
    if (slide.bg) bg = '<p:bg><p:bgPr><a:solidFill><a:srgbClr val="' + slide.bg.replace('#', '') + '"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>';
    return XML_HEAD + `
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
<p:cSld>${bg}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapes}</p:spTree></p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
  }

  function pptx(opts) {
    opts = opts || {};
    const slides = (opts.slides && opts.slides.length) ? opts.slides : [{ shapes: [] }];

    const ct = XML_HEAD + `
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
${slides.map(function (s, i) {
      return '<Override PartName="/ppt/slides/slide' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>';
    }).join('\n')}
</Types>`;

    const rootRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`;

    const pres = XML_HEAD + `
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1">
<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
<p:sldIdLst>${slides.map(function (s, i) {
      return '<p:sldId id="' + (256 + i) + '" r:id="rId' + (i + 2) + '"/>';
    }).join('')}</p:sldIdLst>
<p:sldSz cx="9144000" cy="5143500"/><p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

    const presRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
${slides.map(function (s, i) {
      return '<Relationship Id="rId' + (i + 2) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + (i + 1) + '.xml"/>';
    }).join('\n')}
</Relationships>`;

    const masterRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`;

    const layoutRels = XML_HEAD + `
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

    const files = [
      { name: '[Content_Types].xml', data: ct },
      { name: '_rels/.rels', data: rootRels },
      { name: 'ppt/presentation.xml', data: pres },
      { name: 'ppt/_rels/presentation.xml.rels', data: presRels },
      { name: 'ppt/slideMasters/slideMaster1.xml', data: PPT_MASTER },
      { name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: masterRels },
      { name: 'ppt/slideLayouts/slideLayout1.xml', data: PPT_LAYOUT },
      { name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: layoutRels },
      { name: 'ppt/theme/theme1.xml', data: PPT_THEME },
    ];
    slides.forEach(function (s, i) {
      files.push({ name: 'ppt/slides/slide' + (i + 1) + '.xml', data: slideXml(s) });
    });

    return { bytes: zip(files), name: (opts.name || 'slides') + '.pptx' };
  }

  window.KerayExport = {
    zip: zip, crc32: crc32,
    docx: docx, xlsx: xlsx, pptx: pptx,
    saveBytes: saveBytes, saveBlob: saveBlob,
    slideSize: { w: SLIDE_W / EMU, h: SLIDE_H / EMU }, EMU: EMU,
  };
})();
