import type { ResourceFormField } from "@/components/admin/resource-form";
import { getFields, type AdminField } from "@/lib/admin/resources";

function labelFor(field: AdminField) {
  return field.name
    .replaceAll("_", " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export function formFieldsFor(resourceKey: string): ResourceFormField[] {
  return getFields(resourceKey)
    .filter(
      (field) =>
        !["id", "createdAt", "updatedAt", "passwordHash"].includes(field.key) &&
        (!field.virtual || field.key === "password"),
    )
    .map((field) => ({
      key: field.key,
      label: labelFor(field),
      sqlType: field.sqlType,
      options: field.options,
      defaultValue: field.defaultValue,
      required: field.required && !field.virtual,
      hasDefault: field.hasDefault,
      sensitive: Boolean(field.sensitive || field.virtual),
    }));
}
