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
      const isEventField = (key: string) => resourceKey === "events" && field.key === key;
      const label = isEventField("venue")
        ? "Venue / location"
        : isEventField("streamUrl")
          ? "Live stream URL"
          : isEventField("registrationUrl")
            ? "External registration URL"
            : labelFor(field);

      const optionLabels = isEventField("registrationMode")
        ? {
            internal: "Internal (form on this website)",
            external: "External (link to another website)",
            none: "None (no online registration)",
          }
        : undefined;

      const helpText = isEventField("registrationMode")
        ? "Internal shows the built-in registration form on this website and saves attendees under Event registrations. External does NOT show that form — it shows a button linking to the External registration URL. None disables online registration."
        : isEventField("registrationUrl")
          ? "Required for External registration mode: visitors who click Register are sent to this link. Leave blank if using Internal or None mode."
          : isEventField("registrationFields")
            ? "Custom questions for the built-in registration form. Only used when Registration mode is Internal."
            : undefined;

      return {
        key: field.key,
        label,
        sqlType: field.sqlType,
        options: field.options,
        optionLabels,
        helpText,
        defaultValue: field.defaultValue,
        required: field.required && !field.virtual,
        hasDefault: field.hasDefault,
        sensitive: Boolean(field.sensitive || field.virtual),
      };
    });
}
