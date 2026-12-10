---
title: "From days to minutes: a contract application on SPFx"
slug: contract-platform-on-spfx-and-azure
date: 2026-11-29
summary: How a contract process that took several days of manual work became a few minutes, using SPFx and Azure Functions on platforms the company already owned, and three lessons for anyone building something similar.
description: "How an SPFx application with Azure Functions took a contract process from several days of manual work to minutes, plus three lessons for similar builds."
tags: [SPFx, Azure Functions, SharePoint Online, Case study]
---
In one project, preparing a contract took several days of manual work.

The figures each contract needed already existed elsewhere in the business. They just weren't connected to the process.

## What I built

- **An SPFx application (React and TypeScript) inside SharePoint.** People start and track contracts where they already work, with no new app to learn.
- **Azure Functions** that bring in live figures, so a contract is built from current numbers, not a copy from last week.
- **Sign-in through Microsoft Entra ID**, and no credentials held in the browser or in code.
- **E-signature** built into the workflow.

## The part nobody plans for

The code was not the slow part. Getting the cloud components connected to systems inside the company network took longer than writing the integration, and it needed the infrastructure team as much as it needed me.

The lesson I took from it: **when a cloud service has to reach something inside the company network, involve the infrastructure team on day one**, before you build anything on top of it.

## The result

- Contract preparation went from **several days to minutes**.
- Built on **platforms the company already owned**. No new licences.
- Approved and in production.

## What I'd tell anyone building something similar

1. **Start from the data you already have.** The value came from connecting existing data to an existing process.
2. **Keep secrets on the server.** If the browser never holds a credential, a whole class of risk disappears.
3. **Prove connectivity first.** It's the least interesting task and the one most likely to stall the project.

The [case study](/work/contract-management-platform/) has a short summary.

<figure class="noteCard"><img src="/img/notes/contract-platform-on-spfx-and-azure.jpg" width="720" height="900" loading="lazy" alt="Summary card: From days to minutes: a contract platform on SPFx"><figcaption>The one-page summary card for this note.</figcaption></figure>
