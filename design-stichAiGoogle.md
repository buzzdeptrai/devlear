# Design System Document: The Editorial Scholar

## 1. Overview & Creative North Star

**Creative North Star: "The Enlightened Path"**
This design system moves away from the "learning management system" aesthetic and toward a high-end, editorial experience. For Vietnamese learners, the digital environment must feel both authoritative and incredibly welcoming. We achieve this through **Soft Minimalism**: a philosophy that prioritizes breathing room, organic shapes, and a departure from rigid, boxed-in grids.

Instead of traditional layouts, we utilize **Intentional Asymmetry**. Images should bleed off-grid, and typography should vary in scale to guide the eye through a narrative rather than a list. We replace structural lines with tonal shifts, creating a UI that feels less like a software interface and more like a premium digital publication.

---

## 2. Colors

Our palette is anchored in a sophisticated teal-blue that evokes trust, paired with warm, organic tertiary tones to prevent the interface from feeling "clinical."

### Primary & Secondary Tones
* **Primary (`#006872`):** Used for primary actions and brand presence.
* **Primary Container (`#00838f`):** Used for large surface areas like the Hero background to create a deep, immersive start.
* **Secondary (`#006a63`):** Reserved for success states and secondary navigational cues.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to define sections. Boundaries must be defined solely through background shifts.
* Use `surface` (`#f6fafa`) for the main page body.
* Use `surface_container_low` (`#f0f4f5`) to define a section (e.g., Course Categories).
* Use `surface_container_highest` (`#dfe3e4`) for interactive elements like cards.

### Glass & Gradient Rule
To add "soul," use a subtle linear gradient on primary CTAs transitioning from `primary` to `primary_container`. For floating navigation or over-image labels, apply **Glassmorphism**: use `surface_container_lowest` at 70% opacity with a `20px` backdrop-blur.

---

## 3. Typography

**Font Family:** *Be Vietnam Pro* (Selected for its exceptional Vietnamese diacritic handling and modern geometric skeleton).

* **Display Large (`3.5rem`):** The "Hook." Use this for hero headlines with tight letter-spacing (-0.02em).
* **Headline Medium (`1.75rem`):** Editorial sub-headers. This should feel like a magazine title.
* **Title Medium (`1.125rem`):** Course names and teacher names. Bold weight.
* **Body Large (`1rem`):** The workhorse for course descriptions. Optimized for readability.
* **Label Medium (`0.75rem`):** Metadata, such as "Duration" or "Level." Use all-caps with 0.05em tracking for a premium feel.

**Tonal Hierarchy:** Headlines use `on_surface` (`#181c1d`), while secondary body text uses `on_surface_variant` (`#3e494a`) to create a natural visual ebb and flow.

---

## 4. Elevation & Depth

We reject the "drop shadow" of the early 2000s. Depth is earned through **Tonal Layering** and **Ambient Light**.

* **The Layering Principle:** Place a `surface_container_lowest` (`#ffffff`) card on a `surface_container_low` (`#f0f4f5`) background. The subtle shift in hex code creates a "lift" that feels physical and high-end.
* **Ambient Shadows:** For floating elements (e.g., Featured Teacher cards), use an extra-diffused shadow: `0px 20px 40px rgba(0, 104, 114, 0.06)`. Note the use of the `primary` color in the shadow tint—this mimics real-world light bounce.
* **The Ghost Border:** If a form input requires a boundary, use `outline_variant` (`#bdc9ca`) at 20% opacity. It should be felt, not seen.

---

## 5. Components

### Buttons
* **Primary:** `primary` background, `on_primary` text. Roundedness: `full`. Include a subtle `primary_container` glow on hover.
* **Secondary:** `surface_container_highest` background. No border.
* **Tertiary:** Text-only using `primary` color, accompanied by a small animated arrow.

### Course Cards
* **Architecture:** No borders. Background: `surface_container_lowest`.
* **Corner Radius:** `xl` (`1.5rem`).
* **Separation:** Use `spacing-8` (`2.75rem`) as the vertical margin between cards rather than a divider line.

### Featured Teachers (The "Curated" Component)
Instead of a standard square, use an organic, hand-drawn mask shape or the `xl` (`1.5rem`) roundedness scale for teacher portraits. Overlay the teacher's name on a Glassmorphic pill (`surface_container_lowest` @ 80% opacity).

### Testimonials
* Use `tertiary_container` (`#aa662f`) for decorative quotation marks to add warmth.
* Layout: Asymmetrical. Quote on the left, author image overlapping the bottom-right edge of the container to break the "box" feel.

---

## 6. Do's and Don'ts

### Do:
* **Do** use `spacing-16` or `spacing-20` for section margins. White space is a luxury signal.
* **Do** use the `primary_fixed` color (`#92f1fe`) for decorative background blobs to create a sense of movement behind images.
* **Do** ensure all diacritics in *Be Vietnam Pro* have enough leading (line-height) to breathe—use 1.5x for body text.

### Don't:
* **Don't** use 100% black (`#000000`) for text. It is too harsh against the soft teal palette; always use `on_surface`.
* **Don't** use hard corners. Even the smallest component (like a checkbox) must use at least the `sm` (`0.25rem`) radius.
* **Don't** use standard "Grey" for shadows. Use a tinted shadow to maintain the vibrant, clean feel of the website.
* **Don't** use dividers (`
`). Use a background color shift between the "Course Categories" and "Featured Teachers" sections.
