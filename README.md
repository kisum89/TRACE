# TRACE · Digital Forensics Lab

A browser-based lab for practicing digital investigations with fictional evidence. Each case rewards two skills separately — reaching a conclusion and identifying the records that support it.

## Run locally

Download and extract the project. Open index.html in a modern browser, or run the following command in the project folder and visit [localhost](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

No dependencies or API keys are required. Use localhost or HTTPS for browser-based SHA-256 calculations.

## Investigations

| Case | Skills |
| --- | --- |
| The Missing Trailer | Follow file IDs across folder snapshots, connect sign-in and audit records, and assess the limits of attribution on a shared workstation. |
| The Midnight Revision | Compare SHA-256 digests and reconcile timestamps across time zones. |

Select the center of the map to read the brief. Inspect the surrounding records, pin events to the UTC timeline and write notes. In **Findings**, choose an answer and check the evidence boxes for each question. Timeline pins and citations are separate.

## Design decision

During testing, a missing citation made the scoring button appear unresponsive. The revised workflow displays partial scores, counts selected records and links to unfinished questions. Each case is worth six points. A correct answer and a complete set of citations each earn one point per question.

## How it works

- **index.html** and **trace.css** define the responsive interface.
- **map.js** displays relationships, search and the evidence inspector.
- **lab.js** handles notes, timeline sorting, hashing, scoring and text reports.
- **cases.js** contains the fictional records and answer keys. Expect spoilers.

Progress is stored in the current browser when local storage is available. Export a report before clearing browser data. The lab is for training only. It uses synthetic records and does not examine a user's device.

## Credits

Kiara Summers · [Kiara in Tech](https://github.com/kisum89/Kiara-In-Tech) · AI-assisted design and development.
