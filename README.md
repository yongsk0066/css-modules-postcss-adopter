# CSS Modules PostCSS Adopter

Minimal non-omena consumer for `@omena/postcss-plugin`.

The project intentionally depends on the published npm package instead of a
workspace link. Its CI runs a production PostCSS build over a Sass CSS Module
and verifies that Omena CSS transforms execute while source-map provenance still
points at the original `.module.scss` file.

## Build

```sh
npm install
npm run build
```
