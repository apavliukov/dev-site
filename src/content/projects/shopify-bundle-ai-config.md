---
title: AI config modes for a Shopify bundle app
seoTitle: 'Building AI Setup for a Shopify App: Form, Wizard and Chat'
summary: A Shopify app where merchants set up a bundle by form, wizard or AI chat. All three fill one schema, and nothing is saved before it passes validation.
stack:
    - Shopify apps
    - Shopify Functions
    - React Router
    - zod
    - Prisma
    - PostgreSQL
    - Anthropic API
    - Vitest
role: Senior developer
period: '2026'
order: 5
published: 2026-12-10
updated: 2026-12-26
cover: ../../assets/diagrams/shopify-config-modes.svg
coverAlt: 'A form, a step-by-step wizard and an AI chat all write one bundle schema. Every change passes validation, a schema check and a dry run of the checkout function, then a review of the changes before it is saved to the Shopify store.'
ogImage:
    src: /og/shopify-bundle-ai-config.png
    alt: 'The title "AI config modes for a Shopify bundle app" beside a diagram of a form, a wizard and an AI chat writing one bundle schema.'
---

## Context

A Shopify app for product bundles, built for a client. A merchant puts products together, sets discount tiers, layout and texts, and the app shows the bundle on the product page and applies the discount at checkout.

## Problem

The client wanted a chat that sets up a bundle. A bundle is a large document with rules that span fields. A full form is too much for a new merchant; a wizard is slow for someone who knows what they want; a chat is fast but a language model can write a configuration that breaks the checkout.

I proposed to build a step-by-step wizard first, with AI generation at its end, and to fix the exact schema on it. The chat would then fill the same schema. That made three modes on one schema: the manual form, the wizard and the chat.

## What I did

- **One versioned schema** for every producer and consumer: the wizard, the chat, the form editor and JSON import write it; the storefront block and the checkout functions read it.
- **The wizard and the chat are two views of one run.** A merchant can switch at any moment and nothing is copied or lost. An unfinished run is saved as a draft and offered back. The generated plan is marked stale only when an answer actually changes.
- **The model returns patches, not documents.** Structured output is checked against a schema built for each request, so the model can only refer to products and fields that exist. Whatever it leaves out stays untouched. Decisions with checkout consequences, such as which kind of bundle to build, are made in code, never by the model.
- **A validation loop with the real checkout code.** Every result passes the schema, then the checkout function configuration is derived from it and the compiled function runs a dry run against test input. Errors go back to the model, up to three attempts; after that the merchant sees a notice.
- **The merchant approves every change.** A new bundle starts with a plan to confirm. Changes to an existing one arrive as a field-by-field list where each line can be dropped before Save all.
- **Tests without live model calls.** Model answers are recorded once and replayed by a hash of the request, so a changed prompt fails the test instead of calling the API.

## Result

All three modes work end to end, with Claude Opus on the Anthropic API. Because the wizard had already fixed the schema, the chat was much easier to build, and the three modes behave the same way wherever a merchant starts.

I took a similar approach to [AI features in two SaaS products](/projects/ai-features-saas/).
