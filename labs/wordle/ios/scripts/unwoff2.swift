// Unpacks a WOFF2 font into a plain .ttf, for make-fonts.mjs.
//
// WOFF2 packs the glyph tables in its own way, which is a lot to undo by hand,
// but CoreText on the Mac reads it. So this asks CoreText for every table as
// it would appear in a normal font file and writes them out as one. A variable
// font keeps its axes and named weights.
//
//   xcrun swift unwoff2.swift in.woff2 out.ttf
import CoreText
import Foundation

let args = CommandLine.arguments
let data = try! Data(contentsOf: URL(fileURLWithPath: args[1]))
guard let provider = CGDataProvider(data: data as CFData), let cg = CGFont(provider) else { fatalError("CoreText cannot read it") }
let font = CTFontCreateWithGraphicsFont(cg, 12, nil, nil)
let list = CTFontCopyAvailableTables(font, [])!
var tables: [(UInt32, Data)] = []
for i in 0..<CFArrayGetCount(list) {
    let tag = UInt32(UInt(bitPattern: CFArrayGetValueAtIndex(list, i)))
    if let t = CTFontCopyTable(font, tag, []) { tables.append((tag, t as Data)) }
}
tables.sort { $0.0 < $1.0 }
func tagName(_ t: UInt32) -> String { String(bytes: [UInt8(t >> 24), UInt8((t >> 16) & 255), UInt8((t >> 8) & 255), UInt8(t & 255)], encoding: .ascii)! }
func be32(_ v: UInt32) -> [UInt8] { [UInt8(v >> 24), UInt8((v >> 16) & 255), UInt8((v >> 8) & 255), UInt8(v & 255)] }
func be16(_ v: Int) -> [UInt8] { [UInt8((v >> 8) & 255), UInt8(v & 255)] }
func sum(_ d: [UInt8]) -> UInt32 { var s: UInt32 = 0; var i = 0; while i < d.count { var w: UInt32 = 0; for k in 0..<4 { w = (w << 8) | (i + k < d.count ? UInt32(d[i + k]) : 0) }; s = s &+ w; i += 4 }; return s }
let n = tables.count
var power = 1; var log = 0; while power * 2 <= n { power *= 2; log += 1 }
let isCFF = tables.contains { tagName($0.0) == "CFF " }
var out: [UInt8] = isCFF ? Array("OTTO".utf8) : [0, 1, 0, 0]
out += be16(n) + be16(power * 16) + be16(log) + be16(n * 16 - power * 16)
var offset = 12 + n * 16
var body: [UInt8] = []
var headAt = -1
for (tag, d) in tables {
    var bytes = [UInt8](d)
    if tagName(tag) == "head" { headAt = offset; bytes.replaceSubrange(8..<12, with: [0, 0, 0, 0]) }
    out += be32(tag) + be32(sum(bytes)) + be32(UInt32(offset)) + be32(UInt32(bytes.count))
    while bytes.count % 4 != 0 { bytes.append(0) }
    body += bytes; offset += bytes.count
}
out += body
if headAt >= 0 { out.replaceSubrange(headAt + 8..<headAt + 12, with: be32(0xB1B0AFBA &- sum(out))) }
try! Data(out).write(to: URL(fileURLWithPath: args[2]))
