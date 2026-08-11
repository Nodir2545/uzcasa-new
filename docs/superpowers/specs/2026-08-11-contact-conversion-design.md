# UZCASA Contact and Conversion Design

Date: 2026-08-11  
Status: Approved interaction and visual direction; awaiting written-spec review

## Objective

Turn the root homepage's final contact area into a confident, low-pressure conversion section that lets a homeowner request a free quote by email or call UZCASA immediately. Replace every invented root contact value with the verified details supplied by UZCASA, make phone contact especially clear on mobile, and present Instagram, Facebook, and TikTok as recognizable direct channels.

## Scope

This change refines the root homepage contact section and central contact data. It also updates every existing consumer of the shared contact data, including the hero, footer, and alternate concept routes, so no route continues to expose invented phone, email, or social values.

It preserves:

- the current UZCASA visual language, typography, spacing scale, colors, borders, radii, and restrained interaction style;
- the current dark-and-cream split contact composition;
- the current quote-form fields and their general order;
- every homepage section above the contact area;
- the existing footer structure and social icon family;
- the existing `/warm` and `/bold` page layouts.

No backend, form service, analytics integration, or new dependency will be added.

## Verified Contact Data

The shared `contact` export in `lib/content.ts` becomes the single source of truth for:

- Phone display: `(617) 571-1114`
- Phone link: `tel:+16175711114`
- Email display and recipient: `uzcasa8@gmail.com`
- Email link: `mailto:uzcasa8@gmail.com`
- Instagram: `https://www.instagram.com/uzcasa8/`
- Facebook: `https://www.facebook.com/uzcasa8`
- TikTok: `https://www.tiktok.com/@uzcasa`
- Instagram handle: `@uzcasa8`

The Facebook and TikTok links intentionally use their stable canonical profile URLs. Tracking parameters and the Instagram redirect wrapper are not stored.

The legacy `gmail` and `gmailHref` fields remain temporarily available to the existing alternate route components but use the same verified Gmail value. No fake `(555)` number, invented email, or unverified social profile remains in rendered shared contact data.

## Approved Contact Composition

Keep one rounded dark contact container with a cream form panel, but make the left side a clearer conversion hub.

### Left conversion panel

Use:

- Eyebrow: `Ready when you are`
- Heading: `Tell us what your home needs next.`
- Supporting copy: `Share a few details and we’ll prepare the conversation with clear next steps and a free estimate.`

The primary contact row contains:

1. A terracotta `Call Now` link with the phone icon and visible `(617) 571-1114` number.
2. A quieter direct email link showing `uzcasa8@gmail.com`.

The social row contains labeled icon links for Instagram, Facebook, and TikTok. Each icon uses the existing recognizable project-local social icon component, a minimum 44-by-44-pixel hit area, a visible label on the main contact panel, and a specific accessible name.

On mobile, `Call Now` is the first action after the introductory copy, spans the available width, and uses stronger contrast than the email and social actions. The visible number stays attached to the button label so the visitor knows what will be dialed. The form follows the contact actions.

On desktop, phone and email remain visually prominent without competing with the form submit button. The treatment stays inviting and informative rather than urgent or aggressive.

### Quote form panel

Preserve these fields:

- Name: required, text, `autocomplete="name"`, placeholder `Your name`
- Phone: required, telephone, `autocomplete="tel"`, placeholder `Your phone number`
- Email: optional, email, `autocomplete="email"`, placeholder `Your email address`
- How can we help?: required, multiline project description, placeholder `Tell us about your project`

These prompts describe the expected input without displaying an invented example phone number or email address.

Change the submit label to the exact required copy: `Get a Free Quote`.

Below the submit button, display:

`Opens a ready-to-send email in your mail app. Nothing is sent until you review and send it.`

This message makes the behavior explicit and avoids implying that the website has a connected form backend.

## Email Draft Behavior

The form becomes a small Client Component. Native HTML validation runs first. When valid submission occurs:

1. Prevent the browser's default form navigation.
2. Read and trim the four named form fields.
3. Create a mail draft addressed to `uzcasa8@gmail.com`.
4. Use the subject `Free Quote Request — {Name}`.
5. Construct this body with the visitor's entered values:

```text
Hello UZCASA,

I'd like to request a free quote.

Name: {Name}
Phone: {Phone}
Email: {Email or "Not provided"}

Project details:
{Project description}

Thank you.
```

6. Percent-encode the subject and body with `encodeURIComponent` and navigate to the resulting `mailto:` URL.

The website does not show a success confirmation because it cannot know whether the visitor sent the email. It does not store, transmit, or log the entered values. If a visitor has no configured email application, the visible phone number, direct email address, and social links remain available as fallbacks.

## Component Boundaries

### `lib/content.ts`

Own all verified contact values and the root contact-section copy. The contact component must not duplicate the phone number, email, or social URLs.

### `components/quote-email-form.tsx`

Own only form state transfer into the mail draft. It receives the verified recipient email as a prop and renders the existing four-field form with native validation.

### `components/home-contact.tsx`

Own the root contact section's visual composition and direct contact actions. It consumes the central contact data, the root-specific contact copy, existing Lucide phone/mail/arrow icons, existing social icons, and `QuoteEmailForm`.

### `app/page.tsx`

Replace only the current inline `#contact` section with `HomeContact`. Preserve the footer, while its existing social links resolve through the newly verified shared contact data.

## Calls to Action

- The form submit uses `Get a Free Quote`.
- The direct telephone action uses `Call Now` and includes the visible number.
- Existing hero and header quote links continue targeting `#contact`.
- The hero's existing `Call Now` link automatically becomes real through the verified `contact.phoneHref` value.
- Phone and email links use `tel:` and `mailto:` respectively.
- Social links open in a new tab with `target="_blank"` and `rel="noopener noreferrer"`.

## Accessibility

- Preserve explicit form labels; do not rely on placeholders as labels.
- Give every field a stable `name` so the Client Component can build the draft.
- Connect the mail-app explanation to the submit control with `aria-describedby`.
- Keep native `required`, `type="email"`, and `type="tel"` semantics.
- Use visible focus outlines consistent with the rest of the homepage.
- Keep all primary actions at least 44 pixels high.
- Give social links both recognizable icons and visible text in the contact panel.
- Keep decorative icons `aria-hidden="true"`.

## Responsive Behavior

### Mobile

- Stack the dark conversion panel above the form.
- Render `Call Now` as a full-width, high-contrast action before email and social links.
- Keep the visible phone number readable without wrapping awkwardly at 320 pixels.
- Stack or wrap social links without horizontal overflow.
- Preserve 48-pixel form controls and comfortable thumb spacing.

### Tablet and desktop

- Retain the existing two-column split at the `lg` breakpoint.
- Keep the form panel visually contained inside the dark outer card.
- Balance the conversion panel and form heights without forcing equal-height empty space.

## Performance and Security

- Add no network request or third-party script.
- Add no form or social-media dependency.
- Use the existing SVG icons.
- Keep the section server-rendered except for the small form Client Component.
- Percent-encode all visitor-provided mail draft content.
- Do not use `dangerouslySetInnerHTML`.
- Do not include tracking parameters in stored social profile URLs.

## Verification

The work is complete when all of the following are proven:

1. No `(555)` phone number, `hello@uzcasa.com`, `uzcasa.services@gmail.com`, old Instagram profile, or invented social URL remains in rendered shared contact data.
2. Root contact phone displays `(617) 571-1114` and resolves to `tel:+16175711114`.
3. Root email displays `uzcasa8@gmail.com` and resolves to `mailto:uzcasa8@gmail.com`.
4. Instagram, Facebook, and TikTok links resolve to the approved canonical profiles, open safely in new tabs, and include recognizable icons and visible labels.
5. The final CTA contains the exact labels `Get a Free Quote` and `Call Now`.
6. Invalid required fields prevent draft creation through native validation.
7. Valid form values, including punctuation and line breaks, produce a correctly percent-encoded mail draft with the approved recipient, subject, and body.
8. No success message claims that the quote was submitted.
9. Mobile makes the phone action more visually prominent than email and social links without creating a sticky obstruction.
10. Layouts at 1280 by 900, 768 by 900, 390 by 844, and 320 by 720 have no clipping or horizontal overflow.
11. Hero Call Now, footer socials, `/warm`, and `/bold` use the verified shared contact data and remain visually intact.
12. TypeScript and the production build pass with no new runtime errors.
