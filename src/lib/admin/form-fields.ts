import type { ResourceFormField } from "@/components/admin/resource-form";
import { getFields, type AdminField } from "@/lib/admin/resources";

function labelFor(field: AdminField) {
  return field.name
    .replaceAll("_", " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function isHiddenFormField(resourceKey: string, field: AdminField) {
  if (["id", "createdAt", "updatedAt", "createdBy", "updatedBy", "passwordHash"].includes(field.key)) {
    return true;
  }
  if (field.virtual && field.key !== "password") return true;
  // Events use `venue` as the public location field; `address` is a duplicate in the form.
  if (resourceKey === "events" && field.key === "address") return true;
  return false;
}

export function formFieldsFor(resourceKey: string): ResourceFormField[] {
  return getFields(resourceKey)
    .filter((field) => !isHiddenFormField(resourceKey, field))
    .map((field) => ({
      key: field.key,
      label: resourceKey === "events" && field.key === "venue" ? "Venue / location" : labelFor(field),
      sqlType: field.sqlType,
      options: field.options,
      defaultValue: field.defaultValue,
      required: field.required && !field.virtual,
      hasDefault: field.hasDefault,
      sensitive: Boolean(field.sensitive || field.virtual),
    }));
}
