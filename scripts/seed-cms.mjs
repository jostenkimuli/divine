// Idempotent CMS content seeding shared by scripts/seed.mjs (production / CLI).
// Inserts only missing rows and never overwrites existing admin edits.
export async function seedCmsContent(sql, bootstrap, cms) {
  for (const block of cms.contentBlocks ?? []) {
    await sql`
      INSERT INTO content_blocks (
        key, page, section, eyebrow, title, summary, body,
        primary_label, primary_href, secondary_label, secondary_href,
        image_key, video_url, sort_order, status
      )
      VALUES (
        ${block.key}, ${block.page ?? null}, ${block.section ?? null},
        ${block.eyebrow ?? null}, ${block.title ?? null}, ${block.summary ?? null},
        ${block.body ?? null}, ${block.primaryLabel ?? null}, ${block.primaryHref ?? null},
        ${block.secondaryLabel ?? null}, ${block.secondaryHref ?? null},
        ${block.imageKey ?? null}, ${block.videoUrl ?? null},
        ${Number(block.sortOrder ?? 0)}, 'published'
      )
      ON CONFLICT (key) DO NOTHING
    `;
  }

  for (const item of cms.contentItems ?? []) {
    const title = item.title ?? null;
    const label = item.label ?? null;
    const sortOrder = Number(item.sortOrder ?? 0);
    const [existing] = await sql`
      SELECT id FROM content_items
      WHERE content_key = ${item.contentKey}
        AND COALESCE(title, '') = ${title ?? ""}
        AND COALESCE(label, '') = ${label ?? ""}
        AND sort_order = ${sortOrder}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO content_items (
        content_key, title, label, value, body, href, icon,
        image_key, image_url, sort_order, status
      )
      VALUES (
        ${item.contentKey}, ${title}, ${label},
        ${item.value ?? null}, ${item.body ?? null}, ${item.href ?? null}, ${item.icon ?? null},
        ${item.imageKey ?? null}, ${item.imageUrl ?? null},
        ${sortOrder}, 'published'
      )
    `;
  }

  for (const page of bootstrap.servicePages ?? []) {
    await sql`
      INSERT INTO service_pages (
        slug, name, day_label, time_label, description,
        next_worship, next_theme, next_preacher, next_scriptures,
        previous_stream_url, previous_stream_title, status, sort_order
      )
      VALUES (
        ${page.slug}, ${page.name}, ${page.dayLabel}, ${page.timeLabel},
        ${page.description ?? null}, ${page.nextWorship ?? null}, ${page.nextTheme ?? null},
        ${page.nextPreacher ?? null}, ${page.nextScriptures ?? null},
        ${page.previousStreamUrl ?? null}, ${page.previousStreamTitle ?? null},
        'published', ${Number(page.sortOrder ?? 0)}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  const servicePages = await sql`SELECT id, slug FROM service_pages`;
  const servicePageIdBySlug = new Map(servicePages.map((row) => [row.slug, row.id]));

  for (const highlight of bootstrap.serviceHighlights ?? []) {
    const servicePageId = servicePageIdBySlug.get(String(highlight.serviceSlug));
    if (!servicePageId) continue;
    const sortOrder = Number(highlight.sortOrder ?? 0);
    const [existing] = await sql`
      SELECT id FROM service_highlights
      WHERE service_page_id = ${servicePageId} AND sort_order = ${sortOrder}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO service_highlights (service_page_id, caption, image_url, image_key, sort_order)
      VALUES (
        ${servicePageId}, ${highlight.caption ?? null},
        ${highlight.imageUrl ?? null}, ${highlight.imageKey ?? null}, ${sortOrder}
      )
    `;
  }

  for (const testimony of bootstrap.serviceTestimonies ?? []) {
    const servicePageId = servicePageIdBySlug.get(String(testimony.serviceSlug));
    if (!servicePageId) continue;
    const [existing] = await sql`
      SELECT id FROM service_testimonies
      WHERE service_page_id = ${servicePageId}
        AND author_name = ${String(testimony.authorName)}
        AND message = ${String(testimony.message)}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO service_testimonies (
        service_page_id, author_name, residence, message, kind, status,
        image_url, image_key
      )
      VALUES (
        ${servicePageId}, ${String(testimony.authorName)}, ${testimony.residence ?? null},
        ${String(testimony.message)}, ${String(testimony.kind ?? "comment")}, 'approved',
        ${testimony.imageUrl ?? null}, ${testimony.imageKey ?? null}
      )
    `;
  }

  for (const page of bootstrap.ministryPages ?? []) {
    await sql`
      INSERT INTO ministry_pages (
        slug, name, description, vision, mission, meeting_details,
        stream_url, stream_title, status, sort_order
      )
      VALUES (
        ${page.slug}, ${page.name}, ${page.description ?? null},
        ${page.vision ?? null}, ${page.mission ?? null}, ${page.meetingDetails ?? null},
        ${page.streamUrl ?? null}, ${page.streamTitle ?? null},
        'published', ${Number(page.sortOrder ?? 0)}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  const ministryPages = await sql`SELECT id, slug FROM ministry_pages`;
  const ministryPageIdBySlug = new Map(ministryPages.map((row) => [row.slug, row.id]));

  for (const highlight of bootstrap.ministryHighlights ?? []) {
    const ministryPageId = ministryPageIdBySlug.get(String(highlight.ministrySlug));
    if (!ministryPageId) continue;
    const sortOrder = Number(highlight.sortOrder ?? 0);
    const [existing] = await sql`
      SELECT id FROM ministry_highlights
      WHERE ministry_page_id = ${ministryPageId} AND sort_order = ${sortOrder}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO ministry_highlights (ministry_page_id, caption, image_url, image_key, sort_order)
      VALUES (
        ${ministryPageId}, ${highlight.caption ?? null},
        ${highlight.imageUrl ?? null}, ${highlight.imageKey ?? null}, ${sortOrder}
      )
    `;
  }

  for (const leader of bootstrap.ministryLeaders ?? []) {
    const ministryPageId = ministryPageIdBySlug.get(String(leader.ministrySlug));
    if (!ministryPageId) continue;
    const [existing] = await sql`
      SELECT id FROM ministry_leaders
      WHERE ministry_page_id = ${ministryPageId}
        AND name = ${String(leader.name)}
        AND role = ${String(leader.role)}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO ministry_leaders (
        ministry_page_id, name, role, bio, image_url, image_key, sort_order
      )
      VALUES (
        ${ministryPageId}, ${String(leader.name)}, ${String(leader.role)},
        ${leader.bio ?? null}, ${leader.imageUrl ?? null}, ${leader.imageKey ?? null},
        ${Number(leader.sortOrder ?? 0)}
      )
    `;
  }

  for (const event of bootstrap.ministryEvents ?? []) {
    const ministryPageId = ministryPageIdBySlug.get(String(event.ministrySlug));
    if (!ministryPageId) continue;
    const [existing] = await sql`
      SELECT id FROM ministry_events
      WHERE ministry_page_id = ${ministryPageId} AND title = ${String(event.title)}
      LIMIT 1
    `;
    if (existing) continue;

    await sql`
      INSERT INTO ministry_events (
        ministry_page_id, title, starts_at, ends_at, location, description, status
      )
      VALUES (
        ${ministryPageId}, ${String(event.title)}, ${new Date(String(event.startsAt)).toISOString()},
        ${event.endsAt ? new Date(String(event.endsAt)).toISOString() : null},
        ${event.location ?? null}, ${event.description ?? null}, 'published'
      )
    `;
  }

  for (const link of cms.mediaLinks ?? []) {
    await sql`
      INSERT INTO media_links (
        key, kind, title, url, image_key, alt, caption, sort_order, status
      )
      VALUES (
        ${link.key}, ${link.kind ?? "image"}, ${link.title ?? null}, ${link.url ?? null},
        ${link.imageKey ?? null}, ${link.alt ?? null}, ${link.caption ?? null},
        ${Number(link.sortOrder ?? 0)}, 'published'
      )
      ON CONFLICT (key) DO NOTHING
    `;
  }

  for (const group of cms.navigationGroups ?? []) {
    await sql`
      INSERT INTO navigation_groups (key, label, scope, sort_order, is_active)
      VALUES (
        ${group.key}, ${group.label}, ${group.scope ?? "footer"},
        ${Number(group.sortOrder ?? 0)}, true
      )
      ON CONFLICT (scope, key) DO NOTHING
    `;
  }

  for (const item of cms.navigationItems ?? []) {
    await sql`
      INSERT INTO navigation_items (
        key, scope, group_key, parent_key, label, href, description, icon,
        is_external, open_in_new_tab, dynamic_children, is_active, status, sort_order
      )
      VALUES (
        ${item.key}, ${item.scope}, ${item.groupKey ?? null}, ${item.parentKey ?? null},
        ${item.label}, ${item.href}, ${item.description ?? null}, ${item.icon ?? null},
        ${Boolean(item.isExternal)}, ${Boolean(item.openInNewTab)}, ${Boolean(item.dynamicChildren)},
        true, 'published', ${Number(item.sortOrder ?? 0)}
      )
      ON CONFLICT (key) DO NOTHING
    `;
  }
}
