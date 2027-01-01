# Contributing

Please use synthetic coordinates and images in issue reports and tests. Do not open issues containing private project data or credentials.

## Development
- Use modern Node.js and run `npm test`.
- Start a local static server with `python3 -m http.server 8000`.
- Keep geometry deterministic and independent of UI and storage.
- Do not add external tracking, cloud access, production credentials, or private pricing/costing data.
- Include a regression test for every geometry bug fix.

New features should preserve the local-only workflow. All contributions are licensed under the repository's MIT license.
