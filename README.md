# ServiceNow Service Desk Lab

A level 1 IT service desk set up and run on a real ServiceNow instance (Personal Developer Instance, Brazil release). I configured the queues and routing, worked 20 incidents from first contact to resolution, took a laptop request through approvals and fulfillment, wrote and published 5 knowledge articles, and built reports on the queue.

The tickets are lab scenarios, modeled on the requests I handled as first point of contact for 70+ member companies at Innovate Springfield: lockouts, MFA, Outlook, printers, VPN, Wi-Fi, A/V before meetings, joiners and leavers.

![Incident queue](screenshots/01-incident-queue.jpg)

## What I built

| Area | What is in the instance |
|---|---|
| **Queues** | 3 assignment groups: Service Desk L1, Desktop Support L2, Network & Access L2 |
| **Routing** | 8 assignment rules: access, collaboration tools, security, software, inquiry and service requests go to L1; hardware to Desktop L2; network to Network & Access L2. All 20 tickets were routed automatically, none by hand |
| **Priority** | Impact × urgency sets the priority: 1 P1, 4 P2, 3 P3, 12 P4 |
| **SLAs** | Response and resolution SLA timers on every ticket (40 timers), e.g. P1 response 15 min / resolution 1 hour |
| **Incidents** | 20 worked tickets: triage note, assignment, work notes, resolution code and notes. 17 resolved, 3 still open the way a real queue looks (1 in progress, 1 on hold for a vendor part, 1 on hold for manager approval) |
| **Service catalog** | Standard Laptop request for a new starter: request → manager approval → department head approval → Procurement task → Field Services setup task → closed complete |
| **Knowledge** | 5 articles written from common L1 fixes, submitted for review, approved and published; tickets reference the article used |
| **Reports** | Incidents by category, by queue, by priority, by state and by resolution code |

## The P1: member portal down for everyone

Impact 1 + urgency 1 made it a **P1 – Critical**. The response SLA (15 minutes) completed in 25 seconds; resolution was logged with a root cause (a plugin update) and the fix (rollback).

![P1 incident](screenshots/02-p1-incident-form.jpg)

![Work notes and resolution](screenshots/03-p1-activity-work-notes.jpg)

![SLA timers](screenshots/04-p1-sla-timers.jpg)

## Reports

![By category](screenshots/05-report-by-category.jpg)

Service Desk L1 took 55% of the volume and the L2 teams took the rest, which is the split you want: most tickets should be closed at first level.

![By queue](screenshots/06-report-by-queue.jpg)

## Laptop request (service catalog)

![Laptop request tasks](screenshots/07-laptop-request-tasks.jpg)

## Knowledge article

![Knowledge article](screenshots/08-knowledge-article.jpg)

| Article | Used on |
|---|---|
| Reset a locked or expired account password | account lockout |
| Move multi-factor authentication to a new phone | MFA on new phone |
| Fix Outlook stuck on Trying to connect | Outlook not connecting |
| Printer prints blank or faded pages | 2 printer tickets |
| VPN keeps disconnecting | VPN drops |

## How it was built

Everything was configured through the ServiceNow Table API and the Service Catalog API from a logged-in admin session, then checked in the UI. The seed data (tickets, resolutions, articles) is in [`seed-data.json`](seed-data.json) and the build steps are in [`build-lab.js`](build-lab.js). Knowledge articles were published through the UI so they went through the knowledge base's review step.

## What I would do next

- Close the 3 open tickets when the part, the approval and the Wi-Fi fix come in
- Add a Virtual Agent topic for password resets, the most common L1 request
- Build a dashboard combining the reports with SLA breach counts

Built with AI-assisted coding (Claude Code).
