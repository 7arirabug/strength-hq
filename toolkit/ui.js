export const byId = id => document.getElementById(id);
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function choices(items, value) {
  return items.map(([id, name]) => '<option value="' + escape(id) + '"' + (String(value) === String(id) ? ' selected' : '') + '>' + escape(name) + '</option>').join('');
}
export function field(label, name, value = '', attrs = '') {
  return '<label>' + escape(label) + '<input name="' + escape(name) + '" value="' + escape(value) + '" ' + attrs + '></label>';
}
export function select(label, name, options, value) {
  return '<label>' + escape(label) + '<select name="' + escape(name) + '">' + choices(options, value) + '</select></label>';
}
let timer;
export function message(text) {
  const node = byId('toast');
  node.textContent = text;
  node.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { node.hidden = true; }, 6500);
}
