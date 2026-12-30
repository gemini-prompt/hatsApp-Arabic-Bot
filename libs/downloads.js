import os from 'node:os';
import path from 'node:path';
import { mkdir, stat, rename, unlink } from 'node:fs/promises';
import { Transform } from 'node:stream';
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { config } from './config.js';

const jobs = new Map();
const allowedHosts = ['apkpure.com', 'apkmirror.com', 'uptodown.com', 'google.com'];
function trustedHost(host) {
  return allowedHosts.some((domain) => host === domain || host.endsWith('.' + domain));
}
function safeName(value) {
  return (value || 'game-download.bin').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}
export function getDownloadDirectory() {
  return config.downloadDir || path.join(os.homedir(), 'storage', 'downloads', 'Games');
}
export function getJob(chat) {
  const job = jobs.get(chat);
  return job ? { name: job.name, downloaded: job.downloaded || 0, total: job.total || 0, status: job.status } : null;
}
export function cancelJob(chat) {
  const job = jobs.get(chat);
  if (!job || job.status !== 'downloading') return false;
  job.cancelled = true;
  job.controller?.abort();
  return true;
}
async function fetchTrusted(url, options) {
  let current = url;
  for (let redirects = 0; redirects <= 5; redirects++) {
    const parsed = new URL(current);
    if (parsed.protocol !== 'https:' || !trustedHost(parsed.hostname.toLowerCase())) {
      throw new Error('تم رفض تحويل الرابط إلى نطاق غير مسموح.');
    }
    const response = await fetch(current, { ...options, redirect: 'manual' });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get('location');
    if (!location) throw new Error('تحويل الرابط بلا عنوان وجهة.');
    current = new URL(location, current).toString();
  }
  throw new Error('عدد تحويلات الرابط تجاوز الحد المسموح.');
}

export async function downloadFile(chat, rawUrl, requestedName = '') {
  if (jobs.get(chat)?.status === 'downloading') throw new Error('كاين تحميل آخر خدام فهاد المحادثة.');
  let url;
  try { url = new URL(rawUrl); } catch { throw new Error('الرابط غير صالح.'); }
  if (url.protocol !== 'https:' || !trustedHost(url.hostname.toLowerCase())) {
    throw new Error('الرابط خاصو يكون HTTPS ومن APKPure أو APKMirror أو Uptodown أو Google.');
  }
  const dir = getDownloadDirectory();
  await mkdir(dir, { recursive: true });
  const name = safeName(requestedName || path.basename(url.pathname) || 'game-download.bin');
  const finalPath = path.join(dir, name);
  const partPath = finalPath + '.part';
  const job = { name, downloaded: 0, total: 0, status: 'downloading', cancelled: false, controller: null };
  jobs.set(chat, job);
  try {
    let existing = 0;
    try { existing = (await stat(partPath)).size; } catch {}
    for (let attempt = 0; attempt < 5; attempt++) {
      if (job.cancelled) throw new Error('تم إلغاء التحميل.');
      const controller = new AbortController();
      job.controller = controller;
      const response = await fetchTrusted(url.toString(), {
        headers: existing ? { Range: 'bytes=' + existing + '-' } : {},
        signal: controller.signal
      });
      if (!response.ok && response.status !== 206) throw new Error('المصدر رفض التحميل: HTTP ' + response.status);
      if (existing && response.status !== 206) {
        existing = 0;
        await unlink(partPath).catch(() => {});
      }
      const range = response.headers.get('content-range') || '';
      if (existing && response.status === 206) {
        const match = range.match(/^bytes\\s+(\\d+)-(\\d+)\\/(\\d+|\\*)$/i);
        if (!match || Number(match[1]) !== existing) {
          await response.body?.cancel().catch(() => {});
          existing = 0;
          await unlink(partPath).catch(() => {});
          continue;
        }
      }
      const length = Number(response.headers.get('content-length') || 0);
      job.total = Number(range.split('/')[1]) || (length ? existing + length : 0);
      if (job.total > config.maxDownloadBytes) throw new Error('حجم الملف أكبر من الحد الحالي (12GB).');
      job.downloaded = existing;
      if (!response.body) throw new Error('المصدر ما رجع حتى بيانات.');
      try {
        await pipeline(
          Readable.fromWeb(response.body),
          new Transform({
            transform(chunk, encoding, callback) {
              job.downloaded += chunk.length;
              if (job.downloaded > config.maxDownloadBytes) {
                callback(new Error('توقف التحميل: تجاوز الحد الأقصى 12GB.'));
                return;
              }
              callback(null, chunk);
            }
          }),
          createWriteStream(partPath, { flags: existing ? 'a' : 'w' })
        );
      } catch (error) {
        if (job.cancelled) throw new Error('تم إلغاء التحميل.');
        if (error.message.includes('تجاوز الحد الأقصى')) throw error;
        existing = (await stat(partPath).catch(() => ({ size: 0 }))).size;
        if (attempt === 4) throw new Error('انقطع الاتصال. الملف الجزئي محفوظ، عاود نفس الأمر للاستكمال.');
        continue;
      }
      const finalSize = (await stat(partPath)).size;
      if (job.total && finalSize < job.total) { existing = finalSize; continue; }
      await rename(partPath, finalPath);
      job.downloaded = finalSize;
      job.status = 'completed';
      return { name, path: finalPath, bytes: finalSize };
    }
    throw new Error('ما قدرش يكمل التحميل.');
  } catch (error) {
    job.status = job.cancelled ? 'cancelled' : 'paused';
    throw error;
  } finally {
    job.controller = null;
  }
}
