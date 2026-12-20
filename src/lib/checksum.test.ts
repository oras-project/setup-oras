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
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { hash } from './checksum';

test('hash returns the SHA256 of a file', async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-oras-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const file = path.join(dir, 'hello.txt');
    fs.writeFileSync(file, 'hello world\n');

    assert.equal(
        await hash(file),
        'a948904f2f0f479b8f8197694b30184b0d2ed1c1cd2a1ec0fb85d299a192a447',
    );
});

test('hash rejects for a missing file', async () => {
    const missing = path.join(os.tmpdir(), 'setup-oras-does-not-exist', 'missing.txt');
    await assert.rejects(hash(missing), { code: 'ENOENT' });
});
