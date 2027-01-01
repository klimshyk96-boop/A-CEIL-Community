# A·CEIL Community

An open-source, browser-based **room and stretch ceiling measurement toolkit**. Draw room contours, enter exact coordinates, check geometry and calculate ceiling area, perimeter and cutout profile lengths. The project runs locally with no cloud account or backend.

**[Try the live interactive demo](https://klimshyk96-boop.github.io/A-CEIL-Community/)** · [Roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md) · [MIT license](LICENSE)

## Preview

The live demo opens with a fictional L-shaped room, including a column cutout, dimension labels and a suggested diagonal. No sign-up or installation is required.

![A-CEIL Community editor showing a polygon with cutout, diagonal and area and profile totals](docs/images/polygon-editor.jpg)

A circular ceiling can also be calculated directly from its diameter.

![A-CEIL Community editor showing a circular room with a diameter of four metres](docs/images/circle-editor.jpg)

These screenshots show the running Community editor with synthetic geometry, not customer data.

## Try it

1. Open the [live demo](https://klimshyk96-boop.github.io/A-CEIL-Community/).
2. Select **Example** to load the sample contour (21.04 m² net area and 20.80 m total profile).
3. Try **Circle** to calculate a four-metre-diameter ceiling, then **Undo** to restore the polygon.
4. Draw a fresh outline or edit its exact coordinates. Export JSON or print a report when ready.

## Run locally

With Python 3 and a modern browser:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. A static host can also serve the files directly. No npm dependencies are needed for the application. All source, icons and styling are served locally; the application has no outgoing API connections. Data is stored in your browser's local storage, not uploaded anywhere. Export a project as JSON for a portable backup.

### Features

- Draw polygons by clicking the grid or editing exact vertex coordinates in centimetres. Close the outline to calculate area and perimeter.
- Specify circles by diameter.
- Subtract strictly enclosed, non-overlapping polygon cutouts (for example columns) from ceiling area; include their boundary in the profile total.
- See side lengths, independent diagonal suggestions and recorded measurement discrepancies. A suggested diagonal is not a measured length; calculated dimensions are based on the drawn coordinates.
- Manage several rooms in one project, undo changes, import and export the local JSON format, and print a measurement report.
- Original camera framing math is included as a developer library under `3d-lab/`. A full 3D renderer is not yet part of Community.

## Run the tests

Node.js 22 or newer is recommended.

```sh
npm test
```

The project includes original regression checks for independent diagonal measurements and camera framing, plus Community tests for geometry, cutout validation, circle measurements, and import rules.

## Origin and scope

Community is a new, independently maintained edition extracted from the existing A·CEIL project, whose private original has been in active development. This initial edition reuses the original geometry engine and camera mathematics and adds a self-contained local editor. It is **not** the full private A·CEIL PRO system and does not have its commercial catalogs, pricing, live database, authentication, CRM, cloud reporting or account services. The original application's private Git history and production configuration are deliberately not included.

The project is designed to support ceiling installers, room measurement workflows and developers building spatial planning tools. It accepts issues and improvements; anyone can use the source under the MIT license.

## Development roadmap

See [ROADMAP.md](ROADMAP.md) for the planned releases, validation priorities and contribution opportunities. The Community edition is at an early stage; planned features are not implemented yet.

## Contributing

1. Open an issue describing the problem, expected behaviour and a synthetic geometry example. Never share a real customer's location, drawings or private credentials.
2. Fork the project, make a focused change and add regression tests.
3. Run `npm test` and open a pull request.

## Limitations

Measurements are planning aids, not certified surveying or manufacturing output. The current editor does not solve a room outline from measured side lengths, reconstruct curves or perform full 3D rendering. Diagonal checks are based on local rigidity and do not establish global uniqueness. Cutouts may not touch the outer boundary or one another. Manual field verification is required before ordering materials. Reports show geometric profile length without commercial norms, waste or installation allowance.

## License

MIT — see [LICENSE](LICENSE).
