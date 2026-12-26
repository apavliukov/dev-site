---
title: n8n lead pipeline
seoTitle: 'n8n Lead Pipeline: HubSpot Deduplication and Retries'
summary: 'Lead automation in self-hosted n8n: landing-page orders become HubSpot deals, with duplicate checks, an AI spam check and retries, all tested in CI.'
stack:
    - n8n
    - PostgreSQL
    - HubSpot API
    - TypeSafe Jev
    - Meta Conversions API
    - Telegram Bot API
    - Docker Compose
    - GitHub Actions
role: Own project
period: '2026'
order: 3
published: 2026-12-10
updated: 2026-12-26
cover: ../../assets/diagrams/n8n-pipeline.svg
coverAlt: 'The pipeline as n8n nodes: webhook, validation, duplicate check in HubSpot and an AI spam check with TypeSafe Jev, then the HubSpot deal, the order email, the Meta event and done. Failed steps are retried after 15 minutes, 1, 3, 12 and 24 hours, then a Telegram alert goes out.'
ogImage:
    src: /og/n8n-lead-pipeline.png
    alt: 'The title "n8n lead pipeline" beside a diagram of the pipeline from the webhook through HubSpot and the AI spam check to the Meta event.'
screenshot:
    src: ../../assets/work/n8n-canvas-light.png
    dark: ../../assets/work/n8n-canvas-dark.png
    alt: 'The order processing workflow in the n8n editor: claim the order, check for duplicates, run the AI spam check, create the HubSpot deal, send the order email and the Meta event, then complete the order or report the failed steps.'
    caption: The real order processing workflow in the n8n editor.
links:
    - label: Repository on GitHub
      href: https://github.com/apavliukov/n8n-lead-gen-demo
offer: https://www.fiverr.com/alexpavliukov/connect-your-lead-forms-to-any-crm-with-n8n
---

## Context

My [lead-generation platform](/projects/lead-generation-platform/) runs on Laravel. I ported it to self-hosted n8n and Postgres, reduced to the parts that matter: HubSpot as the CRM, a transactional email, the Meta Conversions API and Telegram alerts.

## Problem

I wanted to learn n8n on a real problem rather than a toy one, and to see whether it can meet the requirements of a production lead flow without a custom backend to write and maintain. Laravel is the better choice when there is a lot of custom logic or an admin panel to build; for moving orders from forms to a CRM, n8n is a sound alternative.

A landing page may send the same order twice, and it must still become one deal. A customer who orders again a week later must be recognized. If HubSpot is down for ten minutes, no order may be lost. A form filled in by a bot must not reach the sales team unnoticed.

## What I did

A landing page posts the order to a webhook. The pipeline validates it, verifies the email address, checks HubSpot for duplicates, asks an AI classifier whether it looks like junk, creates the contact and the deal, emails the customer and reports the purchase to Meta.

- **Idempotent at two levels.** The landing page sends a key per form load, so a repeated request returns the same order. Every provider call is recorded, so a retry skips the steps that already succeeded.
- **Duplicates by HubSpot's rules.** A deal younger than 30 days makes a duplicate that is never processed; an older one goes to a separate stage. A customer's orders are processed one at a time, a minute apart, because HubSpot's search sees a new deal only seconds after it is created.
- **An AI classifier flags junk, a person decides.** TypeSafe Jev rates each form as `ok`, `suspicious` or `spam` with a calibrated probability. It cannot produce free text, so there is nothing to parse. A confident `spam` only moves the deal to a review stage; if the model is down, the order goes through without a verdict.
- **Retries without error handlers.** Claiming an order schedules its next attempt up front: 15 minutes, 1, 3, 12 and 24 hours. A failed run needs no cleanup; the order simply comes due again. After the sixth attempt it is reported to Telegram once.
- **One sub-workflow per provider.** A failing provider does not hold back the others, and adding one means one new workflow and one node in the chain.
- **Tested like code.** Unit tests run the Code nodes straight from the exported workflows. An end-to-end suite starts a fresh n8n with stubbed HubSpot, Meta, TypeSafe and Telegram, and checks full processing, both kinds of duplicates, and a provider failure with its retries. Both run in GitHub Actions on every push.

## Result

The workflows, the database schema, the deploy scripts and the tests are public on GitHub with the design decisions written down.
