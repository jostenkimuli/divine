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
  if (resourceKey === "events") {
    // Events use `venue` as the public location field; `address` is a duplicate in the form.
    if (field.key === "address") return true;
    // All event times use the ministry's configured time zone and public capacity is not managed here.
    if (field.key === "timezone" || field.key === "capacity") return true;
  }
  return false;
}

export function formFieldsFor(resourceKey: string): ResourceFormField[] {
  return getFields(resourceKey)
    .filter((field) => !isHiddenFormField(resourceKey, field))
    .map((field) => {
      const label =
        resourceKey === "events" && field.key === "venue"
          ? "Venue / location"
          : resourceKey === "events" && field.key === "streamUrl"
            ? "Live stream URL"
            : labelFor(field);

      return {
        key: field.key,
        label,
        sqlType: field.sqlType,
        options: field.options,
        defaultValue: field.defaultValue,
        required: field.required && !field.virtual,
        hasDefault: field.hasDefault,
        sensitive: Boolean(field.sensitive || field.virtual),
      };
    });
}
