/**
 * Tạo file Excel ngay trên trình duyệt. File .xlsx thật ra là file zip chứa vài file XML,
 * nên chỉ cần ghép đúng khuôn, không phải kéo thêm thư viện.
 */

export interface SheetColumn<T> {
  header: string
  /** Bề rộng cột, tính theo số ký tự. */
  width: number
  /** Cột số dùng làm mã, không tách hàng nghìn. */
  isId?: boolean
  value: (row: T) => CellValue
}

type CellValue = string | number | Date | null

const encoder = new TextEncoder()

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value
})

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = (crcTable[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

const u16 = (value: number) => [value & 0xff, (value >>> 8) & 0xff]
const u32 = (value: number) => [...u16(value), ...u16(value >>> 16)]

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0))
  let offset = 0
  for (const part of parts) {
    result.set(part, offset)
    offset += part.length
  }
  return result
}

/** Gói các file vào zip, không nén. */
function zip(files: Record<string, string>): Uint8Array<ArrayBuffer> {
  const contents: Uint8Array[] = []
  const directory: Uint8Array[] = []
  let offset = 0
  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path)
    const data = encoder.encode(text)
    // Phiên bản, tên file dạng UTF-8, không nén, giờ và ngày (1/1/1980), mã CRC, dung lượng, độ dài tên.
    const info = [
      ...u16(20),
      ...u16(0x0800),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc32(data)),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(name.length),
      ...u16(0),
    ]
    contents.push(Uint8Array.from([...u32(0x04034b50), ...info]), name, data)
    directory.push(Uint8Array.from([...u32(0x02014b50), ...u16(20), ...info, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name)
    offset += 30 + name.length + data.length
  }
  const count = Object.keys(files).length
  const directorySize = directory.reduce((total, part) => total + part.length, 0)
  const end = [...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(count), ...u16(count), ...u32(directorySize), ...u32(offset), ...u16(0)]
  return concat([...contents, ...directory, Uint8Array.from(end)])
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const OFFICE_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006'

/** Vị trí của từng kiểu trong cellXfs bên dưới. */
const STYLE = { plain: 0, header: 1, number: 2, date: 3 }

const styles = `${XML}<styleSheet xmlns="${MAIN}">
<numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy hh:mm"/></numFmts>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6E6FF"/></patternFill></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="3" applyNumberFormat="1"/><xf numFmtId="164" applyNumberFormat="1"/></cellXfs>
</styleSheet>`

function escapeXml(text: string): string {
  return (
    text
      // Ký tự điều khiển không được phép có trong XML, để lại thì Excel báo file hỏng.
      // oxlint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  )
}

/** Excel lưu ngày giờ bằng số ngày tính từ 30/12/1899, theo giờ địa phương. */
function toExcelDate(date: Date): number {
  return (date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000 + 25_569
}

/** Tên cột kiểu Excel: 0 là A, 25 là Z, 26 là AA. */
function columnName(index: number): string {
  const rest = Math.floor(index / 26)
  return (rest > 0 ? columnName(rest - 1) : '') + String.fromCharCode(65 + (index % 26))
}

function textCell(position: string, text: string, style = STYLE.plain): string {
  return `<c r="${position}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`
}

function valueCell(position: string, value: CellValue, isId = false): string {
  if (value === null || value === '') return ''
  if (typeof value === 'string') return textCell(position, value)
  if (value instanceof Date) return `<c r="${position}" s="${STYLE.date}"><v>${toExcelDate(value)}</v></c>`
  return `<c r="${position}" s="${isId ? STYLE.plain : STYLE.number}"><v>${value}</v></c>`
}

/** Một trang tính, dòng đầu là tên cột và luôn đứng yên khi cuộn. */
export function buildXlsx<T>(sheetName: string, columns: SheetColumn<T>[], rows: T[]): Uint8Array<ArrayBuffer> {
  const headerRow = columns.map((column, index) => textCell(`${columnName(index)}1`, column.header, STYLE.header)).join('')
  const dataRows = rows.map((row, rowIndex) => {
    const number = rowIndex + 2
    const cells = columns.map((column, index) => valueCell(`${columnName(index)}${number}`, column.value(row), column.isId)).join('')
    return `<row r="${number}">${cells}</row>`
  })
  const widths = columns.map((column, index) => `<col min="${index + 1}" max="${index + 1}" width="${column.width}" customWidth="1"/>`)

  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE_REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${XML}<workbook xmlns="${MAIN}" xmlns:r="${OFFICE_REL}"><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE_REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${OFFICE_REL}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': `${XML}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.join('')}</cols><sheetData><row r="1">${headerRow}</row>${dataRows.join('')}</sheetData></worksheet>`,
  })
}
