/** Big-endian binary reader. Sub-views have their own independent, bounded offset space. */
export class BinaryReader {
  private view: DataView;
  constructor(
    readonly bytes: Uint8Array,
    readonly label = "Binary data"
  ) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  require(offset: number, length: number) {
    if (
      !Number.isSafeInteger(offset) ||
      !Number.isSafeInteger(length) ||
      offset < 0 ||
      length < 0 ||
      offset > this.bytes.length - length
    ) {
      throw new Error(this.label + " exceeds its declared boundary at byte " + offset);
    }
  }
  u8(offset: number) {
    this.require(offset, 1);
    return this.view.getUint8(offset);
  }
  u16(offset: number) {
    this.require(offset, 2);
    return this.view.getUint16(offset);
  }
  i16(offset: number) {
    this.require(offset, 2);
    return this.view.getInt16(offset);
  }
  u32(offset: number) {
    this.require(offset, 4);
    return this.view.getUint32(offset);
  }
  i32(offset: number) {
    this.require(offset, 4);
    return this.view.getInt32(offset);
  }
  fixed(offset: number) {
    return this.i32(offset) / 65536;
  }
  ascii(offset: number, length: number) {
    this.require(offset, length);
    return Buffer.from(this.bytes.buffer, this.bytes.byteOffset + offset, length).toString(
      "latin1"
    );
  }
  signature(offset: number) {
    return this.ascii(offset, 4);
  }
  utf16(offset: number, length: number) {
    if (length % 2) throw new Error(this.label + " contains an odd-length UTF-16 string");
    this.require(offset, length);
    return new TextDecoder("utf-16be", { fatal: true }).decode(
      this.bytes.subarray(offset, offset + length)
    );
  }
  sub(offset: number, length: number, label: string) {
    this.require(offset, length);
    return new BinaryReader(this.bytes.subarray(offset, offset + length), label);
  }
  xyz(offset: number): [number, number, number] {
    return [this.fixed(offset), this.fixed(offset + 4), this.fixed(offset + 8)];
  }
}
