# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

IIT Bombay students and recent graduates going through placement season, primarily on their phones between classes. Secondary: other public job seekers evaluating the same postings. Their job is to quickly decide which openings are worth their time and effort before the deadline.

## Product Purpose

Show daily-refreshed IIT Bombay placement postings ranked against the visitor's own resume, with an explainable favourability score, eligibility check, and chance rating. Success means a visitor can find their strongest remaining opportunity in seconds and know why it fits.

## Positioning

A private mirror of the IIT Bombay placement portal that scores each posting against your resume entirely in the browser — explainable match, eligibility, and chance, with no account and no resume ever leaving the device.

## Operating Context

Placement season, phone-first and often on the move. Visitors scan listings, compare CTC/stipend, deadline, location and eligibility, then open a posting. Resumes are uploaded or pasted once and kept in local storage. Data refreshes daily from the public portal and ships as a static snapshot.

## Capabilities and Constraints

Next.js static export to GitHub Pages; daily scraper captures listing rows and advert JDs; scoring and eligibility computed locally from the resume; "Fetch now" / "Refresh all JDs" only exist in the server build. Mobile-first layout with bottom navigation. No credentials are stored. Must keep resume-local scoring and the mobile-first experience.

## Brand Commitments

Product name "JobMatch". Voice: trustworthy, private, calm, decisive. No invented testimonials, pricing, or placement claims.

## Evidence on Hand

Live snapshot of real IIT Bombay postings with full advert text (`public/data/jobs.json`), real scoring outputs, resume editor. No logos or testimonials.

## Product Principles

- Privacy is the product: resume and scores stay on the device.
- Decision-first: rank and surface fit before decoration.
- Explainable always: every score can be traced to skills, role, and eligibility.
- Fast on a phone in a hallway: lightweight, scannable, no sign-in.
- Trustworthy data: label freshness and source plainly.

## Accessibility & Inclusion

Maintain visible keyboard focus, reduced-motion support, 16px mobile inputs, and AA contrast for body and controls.
