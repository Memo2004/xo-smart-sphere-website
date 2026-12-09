# FAQ drafts for owner review

Status: **draft. Launch blocker until reviewed.**

These answers were written by Claude from the facts in `CLAUDE.md`. They don't state prices, timelines,
warranty terms, brands or compatibility promises; where those matter, the answer says "we'll confirm after
the consultation". Please check every answer, and the Arabic version, against how XO Smart Sphere really works.

Where the text lives:

- Home (6 questions): `messages/en.json` and `messages/ar.json` → `faq.home`
- Each service (3 questions): `messages/*.json` → `services.items.<slug>.faq`
- After review, change `"_status": "draft"` (in `faq`) and `"_faqStatus": "draft"` (in `services`) to `"approved"`.

Questions to answer for the owner while reviewing:

1. The FAQ now says you work across Egypt “in every region”. Is that accurate, or are there areas you don’t cover?
2. Do you give a written quote after the consultation? Is the consultation free?
3. What support do you offer after installation (visits, phone, remote help)?

---

## Home

1. **What does XO Smart Sphere do?**
2. **Where do you work?**
3. **Can you make an existing home smart, or only new buildings?**
4. **How much does a smart home system cost?**
5. **How do I control the systems?**
6. **What happens after installation?**

## Lighting Control

1. Can I keep my current light switches?
2. Can lights turn on automatically?
3. Does lighting control work in offices and shops?

## AC Control

1. Will smart control work with my current AC units?
2. Can I set different temperatures for different rooms?
3. Can I turn off the AC when I’m away?

## Shading Control

1. Can you motorize my existing curtains?
2. Can shades open and close automatically?
3. What happens if the power goes out?

## Home Theater

1. Do I need a dedicated room for a home theater?
2. Can the home theater work with my lights and shades?
3. Which equipment do you use?

## Sound System

1. Can I play different music in different rooms?
2. Will the speakers be visible?
3. Is a sound system suitable for a shop or café?

## Surveillance Camera

1. Can I watch the cameras from my phone?
2. How long is footage kept?
3. Do you install cameras outdoors?

## Intrusion Alarm

1. Will I get an alert on my phone?
2. Can I arm only part of the house at night?
3. Can the alarm work with cameras?

## Smart Lock

1. Will a smart lock fit my door?
2. What if the battery runs out?
3. Can I give temporary access to guests?

The full answers are in the message files and on each page of the site (`/en/...` and `/ar/...`).

## Other copy to review before launch

- All Arabic text (`messages/ar.json`), formal Modern Standard Arabic.
- Privacy notice (`/en/privacy`, `/ar/privacy`).
- About page story (`about.story`). It was written without a founding date; add one only if you want it public.
