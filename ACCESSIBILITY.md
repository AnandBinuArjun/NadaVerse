# Accessibility

NadaVerse aims to meet WCAG 2.1 Level AA. This is a design goal. The project has no published conformance audit.

## Using the app

- Select English or Malayalam in the navigation bar. In NadaScript, the script selector changes the swara labels independently of the interface language.
- Use the phrase field and **Insert phrase** to enter notes without the on-screen keyboard. Select a cell and use **Move** to reposition it without dragging.
- Use the displayed cycle count, note durations and current note highlight alongside playback.
- Microphone access is optional for notation editing. You can use the editor, reference playback and print preview without granting it.

## Known limits

Real-time plots, changing highlights and listening exercises can be difficult to use with a screen reader. Some interface labels remain in English. Indic font coverage varies by browser and device. Check the print preview for missing glyphs and misplaced octave marks.

## Testing an interface change

Test with the keyboard alone, a touch screen and a screen reader where available. Check focus after opening and closing dialogs, long Malayalam labels, page zoom at 200%, reduced motion, phone widths and text alternatives for audio-only feedback. Verify that a learner can stop playback and microphone capture.

## Report a barrier

[Open an accessibility issue](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=bug_report.md) or [email the maintainer](mailto:anandbinuarjun@zohomail.eu). Include the page, task, device, browser, input method and any assistive technology used. No medical details are needed.
