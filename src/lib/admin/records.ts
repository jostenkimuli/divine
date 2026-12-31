import { and, asc, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { getDatabase } from "@/db";
import { AuthError } from "@/lib/auth/permissions";
import { hashPassword } from "@/lib/crypto";
import {
  getColumns,
  getFields,
  getPrimaryKeys,
  inputSchema,
  parseFieldValue,
  prepareValues,
  resources,
  serializeRow,
  type AdminField,
  type ResourceDefinition,
} from "@/lib/admin/resources";

export type ListOptions = {
  search?: string;
  filters?: Record<string, unknown>;
  sort?: string;
  direction?: "asc" | "desc";
  limit?: number;
  offset?: number;
  revealSensitive?: boolean;
};

export function getResource(resourceKey: string): ResourceDefinition {
  const resource = resources[resourceKey];
  if (!resource) {
    throw new AuthError(404, "RESOURCE_NOT_FOUND", "That administration resource does not exist.");
  }
  return resource;
}

function parseId(resourceKey: string, rawId: string) {
  const primaryKeys = getPrimaryKeys(resourceKey);
  if (!primaryKeys.length) {
    throw new AuthError(500, "INVALID_RESOURCE", "This resource has no primary key.");
  }

  let decoded: Record<string, unknown>;
  if (rawId.trim().startsWith("{")) {
    try {
      decoded = JSON.parse(rawId);
    } catch {
      decoded = JSON.parse(decodeURIComponent(rawId));
    }
  } else if (primaryKeys.length === 1) {
    decoded = { [primaryKeys[0].key]: rawId };
  } else {
    throw new AuthError(
      400,
      "INVALID_ID",
      "Composite records must be identified with a JSON object of key values.",
    );
  }

  if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
    throw new AuthError(400, "INVALID_ID", "The record identifier is invalid.");
  }

  const fields = getFields(resourceKey);
  const values: Record<string, unknown> = {};

  for (const primaryKey of primaryKeys) {
    if (!(primaryKey.key in decoded)) {
      throw new AuthError(400, "INVALID_ID", "The record identifier is incomplete.");
    }
    const field = fields.find((item) => item.key === primaryKey.key);
    if (!field) {
      throw new AuthError(500, "INVALID_RESOURCE", "The primary key field is unavailable.");
    }
    values[primaryKey.key] = parseFieldValue(field, decoded[primaryKey.key]);
  }

  return values;
}

function idCondition(resourceKey: string, rawId: string) {
  const values = parseId(resourceKey, rawId);
  const columns = getColumns(resourceKey);
  const conditions: SQL[] = [];

  for (const [key, value] of Object.entries(values)) {
    const column = columns[key];
    if (!column) {
      throw new AuthError(500, "INVALID_RESOURCE", "The primary key column is unavailable.");
    }
    conditions.push(eq(column, value));
  }

  return and(...conditions);
}

function parseFilter(field: AdminField, value: string) {
  if (value === "__null__") return null;
  if (field.sqlType.toLowerCase().includes("json")) {
    try {
      return JSON.parse(value);
    } catch {
      throw new AuthError(400, "INVALID_FILTER", `The filter for ${field.name} is invalid JSON.`);
    }
  }
  return parseFieldValue(field, value);
}

export async function listRecords(resourceKey: string, options: ListOptions = {}) {
  const resource = getResource(resourceKey);
  const database = await getDatabase();
  const columns = getColumns(resourceKey);
  const fields = getFields(resourceKey);
  const conditions: SQL[] = [];
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 100);
  const offset = Math.max(options.offset ?? 0, 0);

  if (options.search) {
    const searchable = fields.filter(
      (field) =>
        !field.sensitive &&
        !field.virtual &&
        (field.sqlType === "text" || field.sqlType.includes("character varying")),
    );
    const searchConditions = searchable
      .map((field) => {
        const column = columns[field.key];
        return column ? ilike(column, `%${options.search}%`) : undefined;
      })
      .filter((condition): condition is SQL => Boolean(condition));

    const combined = searchConditions.length ? or(...searchConditions) : undefined;
    if (combined) conditions.push(combined);
  }

  for (const [key, rawValue] of Object.entries(options.filters ?? {})) {
    const field = fields.find((item) => item.key === key);
    const column = columns[key];
    if (!field || !column || field.virtual) continue;
    conditions.push(eq(column, parseFilter(field, String(rawValue))));
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const sortField = options.sort && fields.some((field) => field.key === options.sort && !field.virtual)
    ? options.sort
    : getPrimaryKeys(resourceKey)[0]?.key ?? "id";
  const sortColumn = columns[sortField] ?? Object.values(columns)[0];
  if (!sortColumn) {
    throw new AuthError(500, "INVALID_RESOURCE", "This resource has no sortable columns.");
  }
  const orderBy = options.direction === "asc" ? asc(sortColumn) : desc(sortColumn);

  const [rows, totals] = await Promise.all([
    database
      .select()
      .from(resource.table)
      .where(where)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset),
    database.select({ value: count() }).from(resource.table).where(where),
  ]);

  return {
    data: rows.map((row) =>
      serializeRow(resourceKey, row as Record<string, unknown>, {
        revealSensitive: options.revealSensitive,
      }),
    ),
    meta: {
      total: Number(totals[0]?.value ?? 0),
      limit,
      offset,
      resource: resource.label,
    },
  };
}

export async function getRecord(
  resourceKey: string,
  rawId: string,
  options: { revealSensitive?: boolean } = {},
) {
  const resource = getResource(resourceKey);
  const database = await getDatabase();
  const [row] = await database
    .select()
    .from(resource.table)
    .where(idCondition(resourceKey, rawId))
    .limit(1);

  if (!row) {
    throw new AuthError(404, "NOT_FOUND", "The requested record was not found.");
  }

  return serializeRow(resourceKey, row as Record<string, unknown>, options);
}

export async function createRecord(
  resourceKey: string,
  body: unknown,
  options: { actorId?: string } = {},
) {
  const resource = getResource(resourceKey);
  if (resource.readOnly) {
    throw new AuthError(403, "READ_ONLY", "This resource cannot be changed.");
  }

  const parsed = inputSchema(resourceKey, "create").parse(body ?? {});
  const { values, password } = prepareValues(resourceKey, parsed as Record<string, unknown>);

  if (password && resourceKey === "users") {
    values.passwordHash = hashPassword(password);
  }

  const columns = getColumns(resourceKey);
  if (options.actorId) {
    if (columns.createdBy) values.createdBy = options.actorId;
    if (columns.updatedBy) values.updatedBy = options.actorId;
  }

  const cleaned = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
  if (!Object.keys(cleaned).length) {
    throw new AuthError(400, "EMPTY_PAYLOAD", "No editable values were supplied.");
  }

  const database = await getDatabase();
  const [row] = await database.insert(resource.table).values(cleaned).returning();
  return serializeRow(resourceKey, row as Record<string, unknown>, { revealSensitive: true });
}

export async function updateRecord(
  resourceKey: string,
  rawId: string,
  body: unknown,
  options: { actorId?: string } = {},
) {
  const resource = getResource(resourceKey);
  if (resource.readOnly) {
    throw new AuthError(403, "READ_ONLY", "This resource cannot be changed.");
  }

  const parsed = inputSchema(resourceKey, "update").parse(body ?? {});
  const { values, password } = prepareValues(resourceKey, parsed as Record<string, unknown>);

  if (password && resourceKey === "users") {
    values.passwordHash = hashPassword(password);
  }

  const columns = getColumns(resourceKey);
  if (options.actorId && columns.updatedBy) {
    values.updatedBy = options.actorId;
  }
  if (columns.updatedAt) {
    values.updatedAt = new Date();
  }

  const cleaned = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
  if (!Object.keys(cleaned).length) {
    throw new AuthError(400, "EMPTY_PAYLOAD", "No editable values were supplied.");
  }

  const database = await getDatabase();
  const [row] = await database
    .update(resource.table)
    .set(cleaned)
    .where(idCondition(resourceKey, rawId))
    .returning();

  if (!row) {
    throw new AuthError(404, "NOT_FOUND", "The requested record was not found.");
  }

  return serializeRow(resourceKey, row as Record<string, unknown>, { revealSensitive: true });
}

export async function deleteRecord(resourceKey: string, rawId: string) {
  const resource = getResource(resourceKey);
  if (resource.readOnly) {
    throw new AuthError(403, "READ_ONLY", "This resource cannot be changed.");
  }

  const database = await getDatabase();
  const deleted = await database
    .delete(resource.table)
    .where(idCondition(resourceKey, rawId))
    .returning();

  if (!deleted.length) {
    throw new AuthError(404, "NOT_FOUND", "The requested record was not found.");
  }

  return { id: rawId };
}

export function resourcePrimaryKeyValues(resourceKey: string, rawId: string) {
  return parseId(resourceKey, rawId);
}

export function encodedRecordId(resourceKey: string, row: Record<string, unknown>) {
  const primaryKeys = getPrimaryKeys(resourceKey);
  const values = primaryKeys.map((primaryKey) => {
    const value = row[primaryKey.key];
    if (value === null || value === undefined) {
      throw new AuthError(500, "INVALID_RECORD", "A record is missing its primary key.");
    }
    return [primaryKey.key, value instanceof Date ? value.toISOString() : value] as const;
  });

  if (values.length === 1) return encodeURIComponent(String(values[0][1]));
  return encodeURIComponent(JSON.stringify(Object.fromEntries(values)));
}
