import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import scssSyntax from "postcss-scss";
import { omenaPostcss } from "@omena/postcss-plugin";

const root = process.cwd();
const sourcePath = path.join(root, "src", "Button.module.scss");
const outputDir = path.join(root, "dist");
const outputPath = path.join(outputDir, "button.css");
const mapPath = `${outputPath}.map`;

fs.mkdirSync(outputDir, { recursive: true });

const result = await postcss([
  omenaPostcss({
    passes: ["scss-module-evaluate", "comment-strip", "whitespace-strip"],
    minify: true,
    cwd: root,
    configFile: false,
    sourceMap: true,
  }),
]).process(fs.readFileSync(sourcePath, "utf8"), {
  from: sourcePath,
  to: outputPath,
  syntax: scssSyntax,
  map: { inline: false, annotation: false },
});

fs.writeFileSync(outputPath, result.css);
fs.writeFileSync(mapPath, result.map.toString());

const outputMap = JSON.parse(result.map.toString());

assertBuild(
  !result.css.includes("$brand"),
  "Omena should evaluate the Sass variable before writing production CSS.",
);
assertBuild(
  !result.css.includes("remove before publish"),
  "Omena should strip comments from production CSS.",
);
assertBuild(
  result.css.includes(".button"),
  "The CSS Module selector should remain present in the build output.",
);
assertBuild(
  outputMap.sources.some((source) => source.endsWith("Button.module.scss")),
  `The source map should retain Button.module.scss provenance, got ${JSON.stringify(
    outputMap.sources,
  )}.`,
);
assertBuild(
  result.messages.some((message) => message.type === "omena-css"),
  "The PostCSS result should include an Omena CSS transform message.",
);

console.log(
  JSON.stringify(
    {
      package: "css-modules-postcss-adopter",
      css: result.css,
      sourceMapSources: outputMap.sources,
      messageTypes: result.messages.map((message) => message.type),
    },
    null,
    2,
  ),
);

function assertBuild(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
