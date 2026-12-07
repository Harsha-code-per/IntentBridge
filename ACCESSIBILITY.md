# Accessibility

Target: WCAG 2.2 AA. Checked by axe in every e2e test, on desktop and on a Pixel 7 viewport.

## Structure

- Skip link, one `<h1>` per page, a labelled landmark for each section, `lang` set on `<html>` and on any text in another script (examples, steps, the handoff).
- The 3D hero is one `role="img"` with a full text description in all three languages; the scene’s text is not read out piece by piece.

## Forms

- Every field has a visible `<label>`; hints and errors are linked with `aria-describedby`; invalid fields get `aria-invalid`.
- A failed submit shows an error summary that takes focus, and each message links to its field.
- Choices are real radio buttons in `<fieldset>`/`<legend>` groups, styled as large chips, so arrow keys work.
- Status messages (recording time left, file problems, location, copy) use polite live regions.

## Results

- When a plan arrives, focus moves to its headline, so screen-reader and keyboard users land on it.
- Severity is shown in words, by colour and by a `<meter>` with a label; colour is never the only signal.
- Call buttons are real `tel:` links whose accessible name matches their visible text.
- The countdown is a labelled `<progress>` plus text; the CPR counter does not flood the screen reader (`aria-live="off"`).
- Each step’s reason and source sit in a `<details>`, one tap away.

## Visual

- Text contrast is AA or better throughout; axe checks every page state.
- Touch targets are at least 44 × 44 px.
- Visible focus rings (blue on light, yellow on dark), never removed.
- The page reflows to 320 px with no horizontal scrolling (checked in e2e, including mid-scroll on the 3D hero).

## Motion

- `prefers-reduced-motion: reduce` turns every animation off, including the scroll-driven 3D story and the result tag’s entrance; the hero becomes a still 3D composition.
- Pointer tilt is off for coarse pointers and reduced motion.
- No content depends on motion: the hero’s story is also told in “How it decides”.

## Languages

English, Hindi and Bengali for every label, error and status. The language buttons show each language in its own script.
