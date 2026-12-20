// Copyright The ORAS Authors.
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import test from 'node:test';
import assert from 'node:assert/strict';
import { getReleaseInfo, mapArch, mapPlatform } from './release';
import releaseJson from './data/releases.json';

type Releases = Record<string, Record<string, Record<string, { checksum: string, url: string }>>>;
const releases = releaseJson as Releases;
const newest = Object.keys(releases).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1)!;

// Node.js values of os.platform() and os.arch(), from
// https://nodejs.org/api/os.html#osplatform and https://nodejs.org/api/os.html#osarch
const nodePlatforms = ['aix', 'android', 'darwin', 'freebsd', 'linux', 'openbsd', 'sunos', 'win32', 'cygwin', 'netbsd'];
const nodeArches = ['arm', 'arm64', 'ia32', 'loong64', 'mips', 'mipsel', 'ppc', 'ppc64', 'riscv64', 's390', 's390x', 'x64'];

// mapped calls fn with each Node.js value and returns the ORAS names it produces.
function mapped(fn: (value: string) => string, values: string[]): Set<string> {
    const out = new Set<string>();
    for (const value of values) {
        try {
            out.add(fn(value));
        } catch {
            // unsupported by setup-oras
        }
    }
    return out;
}

test('mapPlatform maps Node.js platforms to ORAS platforms', () => {
    assert.equal(mapPlatform('linux'), 'linux');
    assert.equal(mapPlatform('darwin'), 'darwin');
    assert.equal(mapPlatform('win32'), 'windows');
    assert.equal(mapPlatform('freebsd'), 'freebsd');
    assert.throws(() => mapPlatform('aix'), /unsupported platform: aix/);
});

test('mapArch maps Node.js architectures to ORAS architectures', () => {
    assert.equal(mapArch('x64'), 'amd64');
    assert.equal(mapArch('arm64'), 'arm64');
    assert.equal(mapArch('arm'), 'armv7');
    assert.equal(mapArch('loong64'), 'loong64');
    assert.equal(mapArch('ppc64'), 'ppc64le');
    assert.equal(mapArch('riscv64'), 'riscv64');
    assert.equal(mapArch('s390x'), 's390x');
    assert.throws(() => mapArch('ia32'), /unsupported architecture: ia32/);
});

test('every platform/arch in releases.json can be produced from a Node.js value', () => {
    const platforms = mapped(mapPlatform, nodePlatforms);
    const arches = mapped(mapArch, nodeArches);

    const missing: string[] = [];
    for (const [version, byPlatform] of Object.entries(releases)) {
        for (const [platform, byArch] of Object.entries(byPlatform)) {
            for (const arch of Object.keys(byArch)) {
                if (!platforms.has(platform) || !arches.has(arch)) {
                    missing.push(`${platform}/${arch} (${version})`);
                }
            }
        }
    }
    assert.deepEqual(missing, [], 'releases.json has downloads that mapPlatform/mapArch cannot select');
});

test('getReleaseInfo returns a custom url and checksum as-is', () => {
    const info = getReleaseInfo('', 'https://example.com/oras.tar.gz', 'abc123');
    assert.deepEqual(info, { url: 'https://example.com/oras.tar.gz', checksum: 'abc123' });
});

test('getReleaseInfo rejects a url without a checksum', () => {
    assert.throws(() => getReleaseInfo('', 'https://example.com/oras.tar.gz', ''), /without SHA256 checksum/);
});

test('getReleaseInfo rejects a checksum without a url', () => {
    assert.throws(() => getReleaseInfo('', '', 'abc123'), /checksum but without url/);
});

test('getReleaseInfo rejects an unknown version', () => {
    assert.throws(() => getReleaseInfo('0.0.1', '', '', 'linux', 'x64'), /does not contain version 0.0.1/);
});

test('getReleaseInfo returns the entry for a known version, platform and arch', () => {
    assert.deepEqual(getReleaseInfo(newest, '', '', 'linux', 'x64'), releases[newest].linux.amd64);
    assert.deepEqual(getReleaseInfo(newest, '', '', 'win32', 'arm64'), releases[newest].windows.arm64);
});

test('getReleaseInfo rejects a platform/arch with no download', () => {
    assert.throws(() => getReleaseInfo(newest, '', '', 'freebsd', 'arm64'), /arch arm64 is not supported/);
});
