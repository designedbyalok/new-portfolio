// The iPhone app draws the question timer around the Dynamic Island, whose place it has to know for each model.
import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const source = readFileSync(join(import.meta.dir, "../ios/Quizdash/Views/Island.swift"), "utf8");
const places = new Map([...source.matchAll(/"(iPhone\d+,\d+)": \(([\d.]+), ([\d.]+)\)/g)].map(m => [m[1], { top: +m[2], width: +m[3] }]));

test("island places match what was measured on each screen size", () => {
  const measured = { "iPhone15,2": [11.33, 125.33], "iPhone15,3": [11.33, 125.33], "iPhone17,2": [14, 125.33],
    "iPhone18,3": [14, 125.33], "iPhone18,4": [20, 125.33], "iPhone19,2": [14, 94], "iPhone19,3": [14, 94] };
  for (const [model, [top, width]] of Object.entries(measured)) expect(places.get(model)).toEqual({ top, width });
});

// Apple's own list of iPhones, on Macs that have it. A new iPhone fails here until its island has been measured.
const types = "/Library/Developer/CoreSimulator/Profiles/DeviceTypes";
test.skipIf(!existsSync(types))("every iPhone with an island is listed, and no other", () => {
  const unmeasured = ["iPhone Duo"]; // It gets the regular timer until its island can be measured.
  const files = readdirSync(types).filter(name => name.startsWith("iPhone")).map(name => ({ name: name.replace(".simdevicetype", ""), dir: join(types, name, "Contents/Resources") }))
    .filter(({ dir }) => existsSync(join(dir, "capabilities.plist")));
  const read = (file: string) => Bun.spawnSync(["plutil", "-convert", "xml1", "-o", "-", file]).stdout.toString();
  for (const { name, dir } of files) {
    const model = read(join(dir, "profile.plist")).match(/<key>modelIdentifier<\/key>\s*<string>([^<]+)/)![1];
    const has = /<key>DeviceSupportsDynamicIsland<\/key>\s*<true\/>/.test(read(join(dir, "capabilities.plist")));
    expect([name, places.has(model)]).toEqual([name, has && !unmeasured.includes(name)]);
  }
}, 30_000);
