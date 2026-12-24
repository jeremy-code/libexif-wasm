#pragma once

#include <string>

#include "../common.h"
#include "../enum.h"
#include <emscripten/val.h>
#include <libexif/exif-entry.h>
#include <libexif/exif-format.h>
#include <libexif/exif-tag.h>

class JsExifEntry {
public:
  JsExifEntry();
  explicit JsExifEntry(ExifEntry *entry, bool owns = true);
  JsExifEntry(const JsExifEntry &other);
  ~JsExifEntry();

  // ExifEntry* members
  ExifTagUnified getTag() const;
  void setTag(ExifTagUnified tag);
  ExifFormat getFormat() const;
  void setFormat(ExifFormat format);
  unsigned long getComponents() const;
  void setComponents(unsigned long components);
  unsigned int getSize() const;
  Uint8Array getData() const;
  void setData(Uint8Array data);
  ExifTypedArray getTypedData() const;

  void initialize(ExifTagUnified tag);
  void fix();
  std::string getValue(unsigned int maxlen = 1024) const;
  void dump(unsigned int indent = 2);
  ExifIfd getIfd() const;

  ExifEntry *_getRaw() const;

private:
  ExifEntry *exif_entry;
  bool owns_memory;
};
