import postgres from "postgres";
import crypto from "crypto";

// Columns stored as TEXT but holding JSON — auto (de)serialized by the helpers.
const JSON_COLS = {
  school: ["rolePermissions"],
  mark: ["scores"],
  resource: ["fields"],
};
const HAS_UPDATED_AT = new Set(["plan", "school", "user", "student", "fee", "mark"]);
function withTimestamp(table, data) {
  return HAS_UPDATED_AT.has(table) ? { ...data, updatedAt: new Date() } : data;
}

let _sql = null;
export function sql() {
  if (_sql) return _sql;
  const url = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!url) throw new Error("Missing DATABASE_URL — add it to .env.local (see .env.example)");
  const local = /localhost|127\.0\.0\.1/.test(url);
  _sql = postgres(url, {
    ssl: local ? false : "require",
    max: 3,
    idle_timeout: 20,
    prepare: false, // required for Neon's pooled (PgBouncer) endpoint
  });
  return _sql;
}

export function genId() {
  return "c" + crypto.randomBytes(12).toString("hex");
}

function encode(table, data) {
  const jc = JSON_COLS[table] || [];
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    out[k] = jc.includes(k) ? JSON.stringify(v ?? null) : v;
  }
  return out;
}
function decode(table, row) {
  if (!row) return row;
  const jc = JSON_COLS[table] || [];
  for (const k of jc) {
    if (typeof row[k] === "string") {
      try { row[k] = JSON.parse(row[k]); } catch { /* leave as-is */ }
    }
  }
  return row;
}

function whereFrag(s, where) {
  const entries = Object.entries(where || {}).filter(([, v]) => v !== undefined);
  if (!entries.length) return s``;
  let frag = s`where`;
  entries.forEach(([k, v], i) => {
    let cond;
    if (v === null) cond = s`${s(k)} is null`;
    else if (v && typeof v === "object" && "in" in v) cond = s`${s(k)} = any(${v.in})`;
    else if (v && typeof v === "object" && "not" in v) cond = s`${s(k)} <> ${v.not}`;
    else cond = s`${s(k)} = ${v}`;
    frag = i === 0 ? s`${frag} ${cond}` : s`${frag} and ${cond}`;
  });
  return frag;
}

export const db = {
  async findMany(table, where = {}, { orderBy, limit } = {}) {
    const s = sql();
    const w = whereFrag(s, where);
    const o = orderBy
      ? s`order by ${s(Object.keys(orderBy)[0])} ${Object.values(orderBy)[0] === "desc" ? s`desc` : s`asc`}`
      : s``;
    const l = limit ? s`limit ${limit}` : s``;
    const rows = await s`select * from ${s(table)} ${w} ${o} ${l}`;
    return rows.map((r) => decode(table, r));
  },

  async findOne(table, where = {}) {
    const rows = await db.findMany(table, where, { limit: 1 });
    return rows[0] || null;
  },

  async findById(table, id) {
    return db.findOne(table, { id });
  },

  async insert(table, data) {
    const s = sql();
    const row = encode(table, { id: genId(), ...data });
    const [out] = await s`insert into ${s(table)} ${s(row)} returning *`;
    return decode(table, out);
  },

  async updateById(table, id, data) {
    const s = sql();
    const patch = encode(table, withTimestamp(table, data));
    const [out] = await s`update ${s(table)} set ${s(patch)} where id = ${id} returning *`;
    return decode(table, out);
  },

  async updateMany(table, where, data) {
    const s = sql();
    const patch = encode(table, withTimestamp(table, data));
    const rows = await s`update ${s(table)} set ${s(patch)} ${whereFrag(s, where)} returning *`;
    return rows.map((r) => decode(table, r));
  },

  async remove(table, where) {
    const s = sql();
    const rows = await s`delete from ${s(table)} ${whereFrag(s, where)} returning id`;
    return rows.length;
  },

  async count(table, where = {}) {
    const s = sql();
    const [{ n }] = await s`select count(*)::int as n from ${s(table)} ${whereFrag(s, where)}`;
    return n;
  },

  // upsert by a unique key set — used for marks, attendance, timetable, permissions
  async upsert(table, match, data) {
    const existing = await db.findOne(table, match);
    if (existing) return db.updateById(table, existing.id, data);
    return db.insert(table, { ...match, ...data });
  },

  raw() { return sql(); },
};

// Rename id -> _id recursively for the API boundary (keeps the frontend unchanged).
export function ser(v) {
  if (Array.isArray(v)) return v.map(ser);
  if (v && typeof v === "object" && !(v instanceof Date)) {
    const out = {};
    for (const [k, val] of Object.entries(v)) out[k === "id" ? "_id" : k] = ser(val);
    return out;
  }
  return v;
}
