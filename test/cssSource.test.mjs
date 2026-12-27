import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCssSource } from "../src/lib/cssSource.ts";

test("何も選ばれていなければ空文字になる", () => {
  assert.equal(buildCssSource("", undefined, [], ""), "");
  assert.equal(buildCssSource("", "  ", [""], " \n "), "");
});

test("公開CSS、アセットCSS、追加CSS、カスタムCSSの順に並ぶ", () => {
  const actual = buildCssSource(
    "https://example.com/main.css",
    "  .extra {}  ",
    ["https://example.com/a.css", "", "https://example.com/b.css"],
    "\n.custom {}\n",
  );

  assert.equal(
    actual,
    [
      "/* 公開CSS */",
      '@import url("https://example.com/main.css");',
      "/* アセットCSS */",
      '@import url("https://example.com/a.css");',
      '@import url("https://example.com/b.css");',
      ".extra {}",
      "/* カスタムCSS */",
      ".custom {}",
    ].join("\n"),
  );
});
