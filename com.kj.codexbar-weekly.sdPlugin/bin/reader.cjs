'use strict';

const WEEK_MINUTES = 7 * 24 * 60;
const STALE_MS = 20 * 60 * 1000;
const KNOWN_WEEKLY = new Set(['codex', 'claude', 'cursor', 'antigravity']);
const LABELS = {
  codex: 'CODEX', claude: 'CLAUDE', cursor: 'CURSOR', antigravity: 'ANTIGRAVITY',
};

// CodexBar's opt-in CLI cache contains only rate windows and update times.
function snapshotFromCache(cache) {
  if (!cache || !Array.isArray(cache.entries)) return null;
  const entries = [];
  for (const item of cache.entries) {
    if (!item || typeof item.provider !== 'string' || !item.usage) continue;
    const usage = item.usage;
    const usageRows = ['primary', 'secondary', 'tertiary'].filter(k => usage[k]).map(id => ({id, title: 'Weekly'}));
    for (const extra of usage.extraRateWindows || []) {
      if (extra && extra.window) usageRows.push({id: extra.id, title: extra.title, window: extra.window});
    }
    entries.push({provider:item.provider, updatedAt:usage.updatedAt, primary:usage.primary, secondary:usage.secondary, tertiary:usage.tertiary, usageRows});
  }
  return {enabledProviders: entries.map(x => x.provider), usageBarsShowUsed: false, entries};
}

function nameFor(provider, row, hasMultiple) {
  const prefix = LABELS[provider] || String(provider).replace(/[^a-z0-9 -]/gi, '').toUpperCase().slice(0, 15);
  if (provider === 'antigravity') {
    if (/gemini/i.test(row.title || row.id || '')) return 'AG GEMINI';
    if (/claude|gpt|3p/i.test(row.title || row.id || '')) return 'AG CLAUDE/GPT';
  }
  if (!hasMultiple) return prefix;
  const detail = String(row.title || row.id || '')
    .replace(/weekly|7[ -]?day|주간/gi, '').trim().replace(/\s+/g, ' ').slice(0, 12);
  return detail ? `${prefix} ${detail}` : prefix;
}

function weeklyRows(snapshot, now = Date.now()) {
  if (!snapshot || !Array.isArray(snapshot.enabledProviders) || !Array.isArray(snapshot.entries)) return [];
  const entries = new Map(snapshot.entries.map(entry => [entry.provider, entry]));
  const showUsed = snapshot.usageBarsShowUsed === true;
  const rows = [];
  for (const provider of snapshot.enabledProviders) {
    if (typeof provider !== 'string' || !KNOWN_WEEKLY.has(provider)) continue;
    const entry = entries.get(provider);
    if (!entry) {
      if (KNOWN_WEEKLY.has(provider)) rows.push({provider, label: LABELS[provider], value: null, mode: 'NO DATA', stale: false});
      continue;
    }
    const visibleRows = Array.isArray(entry.usageRows) ? entry.usageRows : [];
    const candidates = visibleRows.length ? visibleRows : ['primary', 'secondary', 'tertiary'].map(id => ({id}));
    const weekly = [];
    const seen = new Set();
    for (const row of candidates) {
      if (!row || typeof row !== 'object') continue;
      const window = row.window || (['primary', 'secondary', 'tertiary'].includes(row.id) ? entry[row.id] : null);
      if (!window || typeof window.usedPercent !== 'number' || !Number.isFinite(window.usedPercent)) continue;
      const weeklyWindow = window.windowMinutes === WEEK_MINUTES ||
        (window.windowMinutes == null && /weekly|7[ -]?day|주간/i.test(String(row.title || row.id || '')));
      if (!weeklyWindow) continue;
      // Gemini is represented once: the weekly Gemini window from Antigravity.
      if (provider === 'antigravity' && !/gemini/i.test(`${row.id || ''} ${row.title || ''}`)) continue;
      // Show Claude's overall weekly quota once, without model-specific duplicates.
      if (provider === 'claude' && weekly.length > 0) continue;
      const fingerprint = [window.windowMinutes, window.usedPercent, window.resetsAt].join('|');
      if (seen.has(fingerprint)) continue;
      seen.add(fingerprint);
      weekly.push({row, window});
    }
    const timestamp = Date.parse(entry.updatedAt || snapshot.generatedAt || '');
    const stale = !Number.isFinite(timestamp) || now - timestamp > STALE_MS || timestamp - now > 5 * 60 * 1000;
    for (const {row, window} of weekly) {
      const used = Math.min(100, Math.max(0, window.usedPercent));
      rows.push({provider, label: nameFor(provider, row, weekly.length > 1), value: Math.round(showUsed ? used : 100 - used), mode: showUsed ? 'USED' : 'LEFT', stale});
    }
    if (!weekly.length && KNOWN_WEEKLY.has(provider)) rows.push({provider, label: LABELS[provider], value: null, mode: 'NO DATA', stale});
  }
  return rows;
}

function activeRow(rows, now, periodMs = 8000) {
  return rows.length ? rows[Math.floor(now / periodMs) % rows.length] : {provider: 'codex', label: 'CODEXBAR', value: null, mode: 'NO DATA', stale: false};
}

function rotationSeconds(value) {
  const n = Number(value);
  if (value == null || value === '' || !Number.isFinite(n)) return 8;
  return Math.max(2, Math.min(300, Math.round(n)));
}

function xml(text) {
  return String(text).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[c]));
}

function renderSvg(item, logo) {
  const value = item.value == null ? '—' : `${item.value}%`;
  const raster = typeof logo === 'string' && logo.startsWith('data:image/png;base64,');
  const logoBody = logo && !raster ? logo.replace(/^\s*<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '') : '';
  const icon = raster ? `<image x="26" y="2" width="92" height="92" xlink:href="${logo}"/>` :
    (logoBody ? `<g transform="translate(26 2) scale(.92)">${logoBody}</g>` : '');
  const stale = item.stale ? '<circle cx="126" cy="17" r="5" fill="#ffa55b"/>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="16" fill="#10151e"/>${icon}${stale}<text x="72" y="132" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="39" fill="#ffffff">${xml(value)}</text></svg>`;
}

module.exports = {snapshotFromCache, weeklyRows, activeRow, rotationSeconds, renderSvg, WEEK_MINUTES, STALE_MS};
