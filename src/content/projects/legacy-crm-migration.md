---
title: Legacy CRM → Laravel migration
seoTitle: Legacy PHP to Laravel Migration with Two-Way Sync
summary: A Laravel package for moving a 73-table PHP 7.3 CRM in stages, with two-way sync through RabbitMQ built for 17 tables.
stack:
    - Laravel
    - PHP 8.4
    - RabbitMQ
    - MySQL
    - stancl/tenancy
    - Spatie Media Library
    - JWT
role: Senior developer
period: 2024 — 2025
order: 6
published: 2026-12-10
updated: 2026-12-26
cover: ../../assets/diagrams/legacy-crm-sync.svg
coverAlt: 'The legacy PHP app with its MySQL database and the new Laravel app with its tenant database share one login. The legacy app exchanges events with RabbitMQ in both directions; the sync package handles entity mappings, pivot tables, files and the map of old and new IDs, and writes to the tenant database.'
ogImage:
    src: /og/legacy-crm-migration.png
    alt: 'The title "Legacy CRM → Laravel migration" beside a diagram of two-way sync between the old PHP app and the new Laravel app through RabbitMQ.'
---

## Context

The company's internal CRM runs its whole work cycle: managers lead projects, people log work on tasks, and invoices go out from the same system. It is built on a framework-less PHP 7.3 core with 73 tables.

## Problem

The old core had no Composer, no frontend packages, no tests and routing by included files: it was hard to develop and had security problems. I proposed moving it to Laravel, another developer backed the idea, and the company agreed once there was a budget for it. The new version was also meant to become a multi-tenant platform for sale to other companies.

The whole company works in this CRM daily, so a big-bang rewrite was not an option. Both systems had to run side by side, both writable, while data moved over one part at a time. The old schema had no foreign keys, mixed text encodings and kept language variants as extra columns, so a table could not be copied as is.

## What I did

- **Designed the new schema** on a multi-tenant Laravel base (stancl/tenancy), with the company's data as its first tenant: real foreign keys, a translations table instead of per-language columns, files in a media library, roles and permissions instead of hard-coded admin IDs.
- **Wrote the migration and sync package** for the Laravel side, as a Composer package kept apart from the application:
    - **One registry** connects every legacy table to its new model, its observer and its mapping service. Adding a table means one mapping service and one line in the registry.
    - **One mapping service per entity**, with both directions and hooks before and after each write, so one old row can become several new records: a worker's inline document fields become separate documents.
    - **Shared building blocks for the hard cases**: pivot tables, translations and files, which move into the media library and travel inside the messages.
    - **A map of old and new IDs**, so relations are restored on either side, whichever system created the record.
    - **Events through RabbitMQ.** The package imports the old system's changes and publishes the new system's changes after the database commit, then waits for the old side to confirm with its own ID. Writes that come from the sync do not trigger it again, so nothing loops.
    - **One code path for the first import and for ongoing sync**: existing records are sent as create events in dependency order.
    - **Generators of legacy-format records** for tests, so every mapping is tested without the old database.
      I worked on the Laravel side. A colleague built the counterpart module inside the old core, set up single sign-on between the two apps and ran the infrastructure.

## Result

Users, staff, clients with their documents and files, and the reference data around them — 17 legacy tables — were syncing in both directions. The project stopped there for budget reasons, before projects, tasks and invoices; the package was built so that each of them would be one more mapping.
