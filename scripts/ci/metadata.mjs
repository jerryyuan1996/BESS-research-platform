import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { loadMarkers, scanText } from '../lib/markers.mjs';

const headings = ['What changes on the site', 'Cost or risk', 'Decision needed'];

export function metadataErrors({ branch, message, pull }, markers) {
  const errors = [];
  const fields = { branch, message, title: pull?.title, body: pull?.body, head: pull?.head?.ref };
  for (const [field, value] of Object.entries(fields)) {
    if (value && scanText(value, markers).length) errors.push('Restricted content in ' + field);
  }
  if (pull) {
    const lines = (pull.body ?? '').trim().split(/\r?\n/).filter(line => line.trim());
    headings.forEach((heading, i) => {
      const line = (lines[i] ?? '').replace(/[*_]/g, '').replace(/^\s*[-+>#]*\s*/, '');
      if (!new RegExp('^' + heading + '\\s*[:—–-]\\s*\\S', 'i').test(line) ||
          /\b(?:WP[- ]?\d+|G-\d+|D-\d+|Gate \d+)\b/i.test(line))
        errors.push('Expected a plain-language line for ' + heading);
    });
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const messageFile = process.argv[2];
  const pull = !messageFile && process.env.GITHUB_EVENT_NAME === 'pull_request'
    ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).pull_request : null;
  const { markers } = loadMarkers({ required: true });
  const errors = metadataErrors({
    branch: git('branch', '--show-current') || process.env.GITHUB_REF_NAME,
    message: messageFile ? readFileSync(messageFile, 'utf8') : git('log', '-1', '--format=%B'),
    pull
  }, markers);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}
