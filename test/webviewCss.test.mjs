import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INJECTED_STYLE_ID,
  clearInjectedCss,
  injectCssIntoWebview,
} from "../src/lib/webviewCss.ts";

function fakeWebview() {
  const calls = [];
  return {
    calls,
    insertCSS: async (css) => {
      calls.push(["insertCSS", css]);
      return "new-key";
    },
    removeInsertedCSS: async (key) => {
      calls.push(["removeInsertedCSS", key]);
    },
    executeJavaScript: async (code) => {
      calls.push(["executeJavaScript", code]);
      return true;
    },
  };
}

const names = (webview) => webview.calls.map(([name]) => name);

test("前の CSS を消してから挿入し、新しいキーを返す", async () => {
  const webview = fakeWebview();

  assert.equal(
    await injectCssIntoWebview(webview, ".a {}", "old-key"),
    "new-key",
  );
  assert.deepEqual(names(webview), [
    "removeInsertedCSS",
    "executeJavaScript",
    "insertCSS",
    "executeJavaScript",
  ]);
  assert.equal(webview.calls[0][1], "old-key");
  assert.ok(webview.calls[3][1].includes(JSON.stringify(INJECTED_STYLE_ID)));
  assert.ok(webview.calls[3][1].includes(JSON.stringify(".a {}")));
});

test("空の CSS は消すだけで null を返す", async () => {
  const webview = fakeWebview();

  assert.equal(await injectCssIntoWebview(webview, "  ", null), null);
  assert.deepEqual(names(webview), ["executeJavaScript"]);
});

test("削除に失敗しても例外にしない", async () => {
  const fail = async () => {
    throw new Error("navigating");
  };

  await assert.doesNotReject(
    clearInjectedCss(
      { removeInsertedCSS: fail, executeJavaScript: fail },
      "old-key",
    ),
  );
});
