/**
 * Convert CSV text to an array of objects, handling quoted fields, commas
 * and newlines inside quotes, and escaped double-quotes (""). No
 * dependencies — handy for turning a sheet export into workflow data.
 *
 * Usage:
 *   const rows = csvToJson('name,city\n"Ali, Jr.",Multan\nSara,Lahore');
 *   // [{ name: "Ali, Jr.", city: "Multan" }, { name: "Sara", city: "Lahore" }]
 *
 * Options:
 *   delimiter  field separator (default ",")
 *   trim       trim whitespace around unquoted fields (default true)
 */
export function csvToJson(csv, options = {}) {
  const { delimiter = ",", trim = true } = options;
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  const text = String(csv).replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"' && field === "") {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(trim ? field.trim() : field);
      field = "";
    } else if (ch === "\n") {
      row.push(trim ? field.trim() : field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(trim ? field.trim() : field);
    rows.push(row);
  }

  const [headers, ...dataRows] = rows.filter(
    (r) => r.length > 1 || (r.length === 1 && r[0] !== ""),
  );
  if (!headers) return [];

  return dataRows.map((values) =>
    Object.fromEntries(headers.map((header, i) => [header, values[i] ?? ""])),
  );
}
