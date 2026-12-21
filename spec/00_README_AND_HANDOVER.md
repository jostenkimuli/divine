# Anointed Divine Word Ministries International

## Development specification package

**Project:** Complete ministry website foundation and extensible
church-management platform\
**Primary operating country:** Uganda\
**Primary currency:** UGX\
**Timezone:** Africa/Kampala\
**Hosting constraint:** Single 4GB RAM VPS for initial production
deployment\
**Status:** Development handover specification

## 1. Purpose

This package defines the product, technical architecture, database,
public website, administration foundation, security requirements,
deployment approach and acceptance criteria for the development team.

The first release is the complete public-facing website foundation,
built so that member accounts, giving, ministry administration and other
modules can be added without replacing the core application.

## 2. Brand and source-of-truth content

Use the ministry name supplied by the client: **Annointed Divine Word
Ministries International**. Preserve this spelling in initial
implementation and make the display name configurable in site settings.
Do not silently normalize the spelling. Obtain final confirmation of the
registered/approved spelling before launch.

Brand direction: - Royal gold, navy blue and maroon/burgundy, with
ivory/white as supporting backgrounds. - Reference palette: gold
`#C69B37`, navy `#092D50`, burgundy `#641B16`, ivory `#F7F4ED`. - Treat
these as initial design tokens; validate against the original logo
artwork and adjust for accessibility. - Use the supplied ministry emblem
as the primary logo asset. Obtain a clean, high-resolution transparent
PNG or SVG from the ministry; do not recreate or distort the emblem from
a compressed flyer.

Vision (transcribed from supplied flyer): \> Restoring lives, Equipping
leaders & Transforming generations.

Mission (transcribed from supplied flyer): \> To demonstrate God's
divine power through healing, deliverance, and prophetic worship while
discipling and supporting people of all ages to fulfill their destiny.

Location: \> Kawempe -- Nakamilo, behind Europet petrol station,
opposite NIRA, Kampala, Uganda.

Contact details shown: - 0702021438 - 0701204710 - 0755821097 -
0785441246 - adwminternationalkampala@gmail.com

Sunday services shown: - Morning service: 7:00 AM--10:00 AM - Second
service: 10:00 AM--2:00 PM - Evening service: 5:00 PM--8:30 PM

Midweek programmes shown: - Monday, 5:00 PM: Youth & Married(s)
Fellowship (wording on flyer; confirm exact audience/title) - Tuesday
service: 5:00 PM--8:00 PM - Wednesday Bible study: 6:00 PM--9:00 PM -
Friday prayer altar: 5:00 PM--9:00 PM

Other activities shown: - Youth Games - Children hub

Languages shown: - English - Luganda - Kiswahili - Others

**Content verification required:** The second Sunday service begins at
10:00 AM, which overlaps the end of the morning service. Preserve the
supplied times in content configuration but flag this for ministry
confirmation before publishing. Confirm capitalization, programme names,
service times, contact numbers, location wording, social accounts and
official organization spelling.

## 3. Package contents

  --------------------------------------------------------------------------------
  File                                         Purpose
  -------------------------------------------- -----------------------------------
  `01_PRODUCT_REQUIREMENTS.md`                 Scope, users, page map and
                                               functional requirements

  `02_TECHNICAL_ARCHITECTURE.md`               Application architecture and VPS
                                               resource strategy

  `03_DATABASE_SPECIFICATION.md`               PostgreSQL schema, relationships,
                                               indexes and data rules

  `04_UI_UX_AND_CONTENT_SPEC.md`               Visual system, page layouts,
                                               responsive and accessibility
                                               requirements

  `05_API_AND_INTEGRATION_SPEC.md`             API conventions and integration
                                               boundaries

  `06_SECURITY_DEPLOYMENT_AND_OPERATIONS.md`   Security, deployment, backups,
                                               monitoring and operational controls

  `07_DELIVERY_PLAN_AND_ACCEPTANCE.md`         Milestones, testing and definition
                                               of done
  --------------------------------------------------------------------------------

## 4. Core architectural decision

Use a **modular monolith**: - One Next.js application. - One PostgreSQL
database. - One deployment unit for the web application. - A small
number of external managed services where appropriate (email delivery,
payment gateway, object storage). - No microservices for the initial
release.

This is intentionally simpler to deploy, debug, secure and maintain on a
4GB RAM VPS.

## 5. Non-goals for initial foundation release

The first public website release does not need to activate every future
ministry-management workflow. It must, however, establish navigation,
design patterns, data structures and access boundaries that allow those
modules to be added in later increments.

Do not accept real payments until a payment provider has been selected,
merchant account approved, callback verification implemented,
reconciliation tested and finance team sign-off obtained.
