export const programKey = 'strength-hq-toolkit-program-v1';
export const legacyKeys = {
  block1Records: 'strength-hq-block1-v1', block1Settings: 'strength-hq-block1-settings-v2',
  previousBlock1Settings: 'strength-hq-block1-settings-v1', hybridRecords: 'strength-hq-hybrid-v1',
  records: 'strength-hq-v1', v2Records: 'strength-hq-v2',
};

export function backup(storage, program) {
  const raw = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key.startsWith('strength-hq-')) raw[key] = storage.getItem(key);
  }
  const archive = { app: 'Strength HQ', version: 7, exportedAt: new Date().toISOString(), program, raw };
  for (const [field, key] of Object.entries(legacyKeys)) {
    try { archive[field] = JSON.parse(raw[key] ?? 'null') ?? (field.endsWith('Settings') ? {} : []); }
    catch { /* The original bytes remain in raw, including invalid or older formats. */ }
  }
  return archive;
}

export function download(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 7000);
}
