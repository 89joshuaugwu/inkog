# Inkognito UI upgrade

## Product and constraints
Inkognito is a social anonymous messaging platform, not email. Preserve the original hooded violet-and-cyan logo, favicon, name, ten format configurations, existing routes, authentication, user data, social sharing, notifications and moderation. Keep Firebase configuration, rules, database schema, and message APIs unchanged. Keep the playful Naija voice. Emojis identify the existing message formats, while core controls use readable labels. Mobile interaction must not depend on hover or motion.

## Visual identity
Canvas #090713, surface #151224, raised #1E1930, line #322A48, text #F7F5FF, secondary #B9B3CA, action #7035D6, violet #A78BFA, cyan #38D9F5. Space Grotesk for display and Plus Jakarta Sans for text. Use restrained glow, legible controls and real prompts. Reserve red and green for semantic actions; retain recognizable social-platform colors.

## Implementation plan
1. Keep the original mascot and tagline; replace decorative noise with a coherent social-first composition.
2. Expose all ten real formats with interactive previews and accurate copy.
3. Improve the link/share workflow, selected-link preview, clipboard feedback, message cards, keyboard navigation, reactions and existing sharing.
4. Unify public composer, login, onboarding, settings, admin, legal, error/loading pages and notifications.
5. Reflow on narrow phones, tablets and desktop, with visible focus, accessible names and reduced-motion alternatives.
6. Verify source differences and deployment, then inspect the actual running app at 320, 375, 390, 768 and wide desktop widths, including authenticated send, share, receive and moderation flows.

## Acceptance
Original assets, all ten format keys and routes, data operations and access control must be preserved. A deployment success is a build/deployment check, not proof of visual or authenticated functional quality. Browser verification requires a running site and authenticated test access.
