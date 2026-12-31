import { revalidatePath } from "next/cache";
import { getDatabase } from "@/db";
import { siteSettings } from "@/db/schema";
import { apiRoute, assertWriteOrigin } from "@/lib/api-handler";
import { readJsonBody } from "@/lib/admin/route-helpers";
import { logAudit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/session";
import { TYPOGRAPHY_SETTING_KEY, typographySettingsSchema } from "@/lib/typography";

const updateTypography = apiRoute(async (request) => {
  assertWriteOrigin(request);
  const context = await requirePermission("settings:write");
  const raw = await readJsonBody(request);
  const parsed = typographySettingsSchema.parse(raw);

  const database = await getDatabase();
  const now = new Date();
  const [row] = await database
    .insert(siteSettings)
    .values({
      settingKey: TYPOGRAPHY_SETTING_KEY,
      settingValue: parsed,
      isPublic: true,
      updatedAt: now,
      updatedBy: context.user.id,
    })
    .onConflictDoUpdate({
      target: siteSettings.settingKey,
      set: {
        settingValue: parsed,
        isPublic: true,
        updatedAt: now,
        updatedBy: context.user.id,
      },
    })
    .returning({ id: siteSettings.id });

  await logAudit(
    context,
    "settings.typography.update",
    "site-settings",
    row?.id ?? null,
    { typography: parsed },
    request,
  );
  revalidatePath("/", "layout");

  return Response.json({ data: parsed });
});

export const POST = updateTypography;
export const PUT = updateTypography;
