import assert from "node:assert/strict";
import { test } from "node:test";
import { resolvePreviewUrl } from "../src/lib/previewUrl.ts";

const preview = { roomUrl: "room", characterUrl: "character" };

test("プレビュー対象がなければ null", () => {
  assert.equal(resolvePreviewUrl(null, "https://example.com/a.css"), null);
});

test("ステータスの CSS はキャラクター、それ以外はルームを表示する", () => {
  assert.equal(
    resolvePreviewUrl(preview, "https://example.com/CSS/status/main.css"),
    "character",
  );
  assert.equal(
    resolvePreviewUrl(preview, "https://example.com/CSS/chat/main.css"),
    "room",
  );
  assert.equal(resolvePreviewUrl(preview, ""), "room");
});
