---
title: AI features in SaaS products
seoTitle: 'AI Features in Laravel SaaS: Model Choice and Cost Control'
summary: LLM features in a hiring platform and a review service. A shared package on the Laravel AI SDK picks a model per task and records the cost of every call.
stack:
    - Laravel
    - PHP
    - Laravel AI SDK
    - OpenAI API
    - TypeSafe Jev
    - PostgreSQL
    - Redis
    - Livewire
role: Senior developer
period: 2025 — 2026
order: 4
published: 2026-12-10
updated: 2026-12-26
cover: ../../assets/diagrams/ai-features.svg
coverAlt: 'SaaS products send requests to a shared layer, laravel-ai-core, which picks the model per task, queues the call and records its cost; it calls OpenAI for generation and TypeSafe Jev for classification. A blind model bench decides which model serves each task, and every result goes through human review before it reaches the product.'
ogImage:
    src: /og/ai-features-saas.png
    alt: 'The title "AI features in SaaS products" beside a diagram of SaaS products calling AI models through one shared layer.'
links:
    - label: laravel-ai-core on GitHub
      href: https://github.com/apavliukov/laravel-ai-core
---

## Context

Two SaaS products on Laravel are built around AI: a hiring platform and a service that helps customers write reviews.

## Problem

In both products AI is the core, not an add-on. A recruiter needs a vacancy text, a clear picture of who fits it, and a way to compare candidates without reading every application from scratch. A restaurant guest is willing to leave a review but not to write one.

Every model call costs money and can return something wrong. In hiring a wrong answer is worse than none: the model must help the recruiter, not decide about a candidate. And two products should share one layer for providers, queues and costs.

## What I did

- **Vacancy setup on the hiring platform.** From the recruiter's description the model writes the vacancy text, an analysis of the position and a profile of the ideal candidate, and from these three a 20-question application form. Every result opens as a preview until the recruiter applies it, and all of it can be translated.
- **Onboarding with chat.** A new company answers a short questionnaire, in a wizard that also accepts free text, and gets the same documents to review. The model that talks decides nothing: a separate check decides when there is enough input.
- **Candidate evaluation.** On my proposal, fit is assessed by TypeSafe Jev, a classification model that returns probabilities instead of free text. With the vacancy analysis behind it (competencies, green and red flags), it gives a detailed breakdown of each candidate. The summary model is told never to recommend inviting or rejecting. The recruiter decides.
- **Review drafts in the review service.** A guest scans a QR code, answers a short form and gets a review drafted strictly from those answers. They edit or regenerate it, then publish it under their own name on Google or Yelp.
- **`laravel-ai-core`**, a shared package on the Laravel AI SDK: a model catalog with prices, a model per request type changed in settings without a deploy, queued execution, and a ledger of every request with its tokens and cost. It is public on [GitHub](https://github.com/apavliukov/laravel-ai-core) under MIT.
- **Models chosen by a blind comparison.** Both products started on GPT-4o mini. When its output fell short, I set up a comparison on real inputs, with anonymized answers for the judge, cost and time next to quality, and a rule set in advance: a more expensive model wins only if it wins on every input. GPT-4o mini lost on every task and was retired; GPT-6.2 Sol now handles the heavy tasks and GPT-6 Luna the simple ones such as translation.
- **Guardrails.** Strict JSON schemas, so an invalid answer is never half-applied. Providers are told not to store data, user text is fenced as untrusted, and anonymous use has budgets per session and per IP.

## Result

Vacancy setup, candidate evaluation and the review drafts are in production. Recruiters have created 20–30 vacancies on the hiring platform, and candidates have sent over 1,000 applications.

The same rule, that the model proposes and a person approves, shapes the [AI setup of a Shopify app](/projects/shopify-bundle-ai-config/).
