---
title: Lead-generation platform
seoTitle: 'Laravel Lead Platform: Pipedrive and Meta Conversions API'
summary: A Laravel platform that sends landing-page orders to Pipedrive, Meta and TikTok and retries failed deliveries. About 40,000 orders since August 2024.
stack:
    - Laravel
    - PHP
    - MariaDB
    - Redis
    - Horizon
    - Filament
    - Pipedrive API
    - Meta Conversions API
    - Meta Marketing API
    - TikTok Events API
    - SendGrid
    - Sentry
role: Sole developer
period: 2024 — present
order: 2
published: 2026-12-10
updated: 2026-12-26
cover: ../../assets/diagrams/lead-generation.svg
coverAlt: 'Order flow: landing pages post to one intake with duplicate rules, then a delivery queue sends each order to Pipedrive, Meta Conversions API, TikTok Events API and SendGrid, recording a receipt for each delivery. An hourly reconciler puts orders with a missing receipt back into the queue.'
ogImage:
    src: /og/lead-generation-platform.png
    alt: 'The title "Lead-generation platform" beside a diagram of orders going from landing pages through one intake to the CRM, ad platforms and email.'
---

## Context

A marketing agency builds landing pages for telecom resellers and runs the ad campaigns that bring visitors to them. Every order has to reach the same places: the sales team's CRM, the ad platforms that paid for the visit, and the email list.

## Problem

Each landing page sent its orders on its own. New pages were copies of existing ones with a new design, so the delivery code was copied with them: one change to the logic meant editing ten projects in a row. Nothing stored an order before sending it, so a network failure at the wrong moment could lose it. On top of that, the same person often orders twice, and a duplicate wastes the sales team's time.

## What I did

I built one intake that every landing page posts to, designed so that a failing service can delay a delivery but never lose it.

- **One intake for every site.** Each page posts to the same endpoint with its own site token, and a per-site field map turns its form into an order. The order is saved first and delivered afterwards; a repeated request does not create a second one.
- **Duplicate rules before the sales team.** Each site chooses where duplicates are looked up: in the platform's own orders, in the CRM, or both, across sites that sell the same product. A customer with a deal younger than 180 days is not sent again; an older one goes to a separate stage. Rule-based blocking stops known junk.
- **Optional confirmation.** A site can hold an order until the customer confirms it through a signed link in an email.
- **Isolated delivery steps.** A queued job delivers the order to Pipedrive (contact, deal, the signed offer as a PDF), the Meta Conversions API and the TikTok Events API (hashed data, only for orders their ads brought), and SendGrid. One broken service does not hold back the others.
- **A receipt for every delivery.** Each successful delivery is recorded, and an hourly job re-queues orders that miss a receipt, skipping the steps that already succeeded.
- **CRM stages flow back** from Pipedrive hourly, only while enough of the daily API budget is left, so new orders always come first.
- **A Filament admin** shows every order with its deliveries and joins ad spend from the Meta and TikTok marketing APIs to orders by campaign and ad. I planned the ad analytics with the agency's marketers: they owned the business side, I owned the technical side.

## Result

The platform has been in production since August 2024 and has processed about 40,000 orders. I designed and built it, and I keep it running; over 300 automated tests cover it.

A new landing page is now connected with a site token and a field map instead of a copy of the delivery code, so new pages go live faster. Every order carries the Meta or TikTok campaign and ad that brought it, so the team sees which ads bring orders, how many of them are duplicates, and what each lead costs.

I later ported the core of this flow to [n8n](/projects/n8n-lead-pipeline/), with the code public on GitHub.
