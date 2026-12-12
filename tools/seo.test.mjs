// node tools/seo.test.mjs: the JSON-LD parses as a free Apache-2.0 SoftwareApplication, and the social description matches the page's.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(ld['@type'], 'SoftwareApplication');
assert.equal(ld.license, 'https://www.apache.org/licenses/LICENSE-2.0');
assert.equal(ld.offers.price, '0');
assert.equal(ld.operatingSystem, 'Windows, macOS, Linux'); // the source CI matrix
assert.match(ld.softwareRequirements, /^Node \d/); // the form check-facts.mjs reads, so a new Node floor is caught
const meta = html.match(/<meta name="description" content="([^"]*)"/)[1];
assert.equal(html.match(/<meta property="og:description" content="([^"]*)"/)[1], meta);
assert.equal(ld.description, meta);
console.log('ok');
