/// <reference lib="dom" />

import { getFixture } from "@libexif-wasm/test-fixtures";
import init from "@libexif-wasm/wasm/libexif.js";
import { describe, it, expect } from "vitest";

const libexifModule = await init();

const EXIF_HEADER = new TextEncoder().encode("Exif\0\0");

describe("ExifContent", () => {
  it("create new ExifContent", async () => {
    using exifContent = new libexifModule.ExifContent();
    expect(exifContent.entries).toEqual([]);
    expect(exifContent).toHaveProperty("count", 0);
  });

  it("create ExifContent from ExifData", async () => {
    const exifDataBytes = new Uint8Array([
      ...EXIF_HEADER,
      ...(await getFixture("base.exif")),
    ]);
    using exifData = libexifModule.ExifData.newFromData(exifDataBytes);

    const expectedIfd = [
      { ifd: "0", count: 3 },
      { ifd: "1", count: 0 },
      { ifd: "EXIF", count: 3 },
      { ifd: "GPS", count: 0 },
      { ifd: "INTEROPERABILITY", count: 0 },
    ] as const;

    exifData.ifd.forEach((exifContent, index) => {
      const expectedExifContent = expectedIfd[index]!;

      expect(expectedExifContent).toBeDefined();
      expect(exifContent).toHaveProperty(
        "ifd",
        libexifModule.ExifIfd[expectedExifContent.ifd],
      );
      expect(exifContent).toHaveProperty("count", expectedExifContent.count);
    });
  });
});
