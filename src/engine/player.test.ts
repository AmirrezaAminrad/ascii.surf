import { describe, expect, it } from "vitest";
import { IDX_ALPHABET, packFrames, playerHtml } from "./player";

const decode = (c: string, w: 1 | 2, j: number) =>
  w === 1
    ? IDX_ALPHABET.indexOf(c[j])
    : IDX_ALPHABET.indexOf(c[2 * j]) * 64 + IDX_ALPHABET.indexOf(c[2 * j + 1]);

describe("packFrames", () => {
  it("dedupes colors into a palette and round-trips every cell", () => {
    const rgb = new Uint8ClampedArray([255, 0, 0, 0, 255, 0, 255, 0, 0, 0, 0, 255]);
    const d = packFrames([{ chars: ["ab", "cd"], rgb }], 15, "#101010");
    expect(d.cols).toBe(2);
    expect(d.rows).toBe(2);
    expect(d.pal).toEqual(["ff0000", "00ff00", "0000ff"]);
    expect(d.w).toBe(1);
    expect(d.f[0].t).toBe("ab\ncd");
    expect([0, 1, 2, 3].map((j) => d.pal[decode(d.f[0].c, 1, j)])).toEqual([
      "ff0000",
      "00ff00",
      "ff0000",
      "0000ff",
    ]);
  });

  it("widens indices past 64 colors and quantizes past 4096", () => {
    const n = 100 * 50;
    const rgb = new Uint8ClampedArray(n * 3);
    for (let i = 0; i < n; i++) rgb.set([i & 255, (i >> 8) & 255, (i * 7) & 255], i * 3);
    const d = packFrames([{ chars: Array(50).fill("x".repeat(100)), rgb }], 15, "#000");
    expect(d.w).toBe(2);
    expect(d.pal.length).toBeLessThanOrEqual(4096);
    expect(d.f[0].c.length).toBe(n * 2);
    const k = decode(d.f[0].c, 2, 300);
    expect(d.pal[k]).toBe("200030"); // cell 300 = (44, 1, 52) → masked to 4 bits (0x20, 0x00, 0x30)
  });

  it("sanitizes the page background and title", () => {
    expect(packFrames([{ chars: ["a"], rgb: new Uint8ClampedArray(3) }], 15, "red;x").bg).toBe(
      "#000000",
    );
    const html = playerHtml("QUJD", "</style>", "<b>x</b>");
    expect(html).not.toContain("</style><");
    expect(html).toContain("&lt;b>x&lt;/b>");
    expect(html).toContain('<script id="d" type="application/octet-stream">QUJD</script>');
  });
});
