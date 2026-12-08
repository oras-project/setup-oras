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

import * as core from '@actions/core';
import * as tc from '@actions/tool-cache';
import * as os from 'os';
import { getReleaseInfo } from './lib/release';
import { hash } from './lib/checksum';

const TOOL_NAME = 'oras';

// setup sets up the ORAS CLI
async function setup(): Promise<void> {
  try {
    // inputs from user
    const version: string = core.getInput('version');
    const url: string = core.getInput('url');
    const checksum = core.getInput('checksum').toLowerCase();
    const token: string = core.getInput('token');
    if (token) {
      core.setSecret(token);
    }

    const info = getReleaseInfo(version, url, checksum);

    // skip the tool cache for custom builds, and when the runner has no tool cache directory
    const useToolCache = !(url && checksum) && !!process.env.RUNNER_TOOL_CACHE;

    const cacheArch = os.arch();
    if (useToolCache) {
      const cached = tc.find(TOOL_NAME, version, cacheArch);
      if (cached) {
        console.log(`found ORAS CLI ${version} in the tool cache at ${cached}`);
        core.addPath(cached);
        return;
      }
      console.log(`ORAS CLI ${version} not found in the tool cache`);
    }

    // download ORAS CLI and validate checksum
    const download_url = info.url;
    console.log(`downloading ORAS CLI from ${download_url}`);
    const auth = token && new URL(download_url).hostname === 'github.com' ? `token ${token}` : undefined;
    const pathToTarball: string = await tc.downloadTool(download_url, undefined, auth);
    console.log("downloading ORAS CLI completed");
    const actual_checksum = await hash(pathToTarball);
    if (actual_checksum !== info.checksum) {
      throw new Error(`checksum of downloaded ORAS CLI ${actual_checksum} does not match expected checksum ${info.checksum}`);
    }
    console.log("successfully verified downloaded release checksum");

    // extract the tarball/zipball onto host runner
    const extract = download_url.endsWith('.zip') ? tc.extractZip : tc.extractTar;
    const pathToCLI: string = await extract(pathToTarball);

    // add oras to PATH, caching official releases for later jobs
    if (useToolCache) {
      try {
        const cachedPath = await tc.cacheDir(pathToCLI, TOOL_NAME, version, cacheArch);
        core.addPath(cachedPath);
      } catch (e) {
        core.warning(`failed to cache ORAS CLI, using the extracted copy: ${e}`);
        core.addPath(pathToCLI);
      }
    } else {
      core.addPath(pathToCLI);
    }
  } catch (e) {
    if (e instanceof Error) {
      core.setFailed(e);
    } else {
      core.setFailed('unknown error during ORAS setup');
    }
  }
}

export = setup;

if (require.main === module) {
  setup();
}