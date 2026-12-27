import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { expandCssImports } from "../src/lib/expandCssImports.ts";

afterEach(() => {
  delete globalThis.window;
});

test("空白だけなら空文字を返す", async () => {
  assert.equal(await expandCssImports(" \n "), "");
});

test("@import がなければ fetchText なしで前後の空白だけ落とす", async () => {
  globalThis.window = {};
  assert.equal(await expandCssImports("\n.a {}\n"), ".a {}");
});

test("@import を取得した内容に置き換え、残りを後ろに付ける", async () => {
  const fetched = [];
  globalThis.window = {
    electronAPI: {
      fetchText: async (url) => {
        fetched.push(url);
        return `/* ${url} */`;
      },
    },
  };

  const actual = await expandCssImports(
    [
      '@import url("https://example.com/a.css");',
      ".local {}",
      "@import url('https://example.com/b.css') ;",
    ].join("\n"),
  );

  assert.deepEqual(fetched, [
    "https://example.com/a.css",
    "https://example.com/b.css",
  ]);
  assert.equal(
    actual,
    "/* https://example.com/a.css */\n/* https://example.com/b.css */\n.local {}",
  );
});

test("@import があるのに fetchText がなければ失敗する", async () => {
  globalThis.window = {};
  await assert.rejects(
    expandCssImports('@import url("https://example.com/a.css");'),
    /fetchText/,
  );
});
