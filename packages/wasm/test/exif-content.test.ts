/// <reference lib="dom" />

import { getFixture } from "@libexif-wasm/test-fixtures";
import init from "@libexif-wasm/wasm/libexif.js";
import { describe, it, expect, assert } from "vitest";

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

  it("getEntry", async () => {
    const exifDataBytes = new Uint8Array([
      ...EXIF_HEADER,
      ...(await getFixture("base.exif")),
    ]);
    using exifData = libexifModule.ExifData.newFromData(exifDataBytes);
    const exifContent = exifData.ifd[0];
    const exifEntry = exifContent.getEntry(libexifModule.ExifTag.X_RESOLUTION);
    assert.isDefined(exifEntry);
    expect(exifEntry).toHaveProperty("tag", libexifModule.ExifTag.X_RESOLUTION);
  });

  it("addEntry", async () => {
    const exifDataBytes = new Uint8Array([
      ...EXIF_HEADER,
      ...(await getFixture("base.exif")),
    ]);
    using exifData = libexifModule.ExifData.newFromData(exifDataBytes);
    const exifContent = exifData.ifd[0];
    expect(
      exifContent.getEntry(libexifModule.ExifTag.IMAGE_DESCRIPTION),
    ).toBeUndefined();
    const exifEntry = new libexifModule.ExifEntry();
    const exifEntryData = new TextEncoder().encode("Hello world!\0");

    exifEntry.tag = libexifModule.ExifTag.IMAGE_DESCRIPTION;
    exifEntry.format = libexifModule.ExifFormat.ASCII;
    exifEntry.data = exifEntryData;
    exifContent.addEntry(exifEntry);
    exifContent.getEntry(libexifModule.ExifTag.IMAGE_DESCRIPTION);

    // const currExifEntry = exifContent.getEntry(
    //   libexifModule.ExifTag.IMAGE_DESCRIPTION,
    // );
    // assert.isDefined(currExifEntry);
    // expect(currExifEntry).toHaveProperty(
    //   "tag",
    //   libexifModule.ExifTag.IMAGE_DESCRIPTION,
    // );
    // expect(currExifEntry).toHaveProperty("ifd", libexifModule.ExifIfd[0]);
    // expect(currExifEntry).toHaveProperty("size", exifEntryData.length);
    // expect(currExifEntry).toHaveProperty("components", exifEntryData.length);
    // expect(currExifEntry).toHaveProperty("data", exifEntryData);
  });
});
