/* =========================================================
   PetCare Pro — Aplicación (SPA sin dependencias)
   ========================================================= */

/* ---------- Utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${db.settings.moneda}${Number(n || 0).toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fdate = s => s ? new Date(s + 'T12:00:00').toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fdateShort = s => s ? new Date(s + 'T12:00:00').toLocaleDateString('es', { day: '2-digit', month: 'short' }) : '—';
const fday = s => new Date(s + 'T12:00:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const initials = n => String(n).replace(/^(Dr|Dra)\.\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const sum = (arr, f) => arr.reduce((s, x) => s + (f ? f(x) : x), 0);
const digits = t => String(t || '').replace(/\D/g, '');
const age = born => { const d = daysBetween(born, today()); const y = Math.floor(d / 365); return y >= 1 ? `${y} año${y > 1 ? 's' : ''}` : `${Math.max(1, Math.floor(d / 30))} meses`; };

const owner = id => db.owners.find(o => o.id === id);
const pet = id => db.pets.find(p => p.id === id);
const staff = id => db.staff.find(s => s.id === id);
const room = id => db.rooms.find(r => r.id === id);
const item = id => db.inventory.find(i => i.id === id);
const petsOf = oid => db.pets.filter(p => p.ownerId === oid);
const petLabel = p => p ? `${p.nombre} (${p.especie}) — ${owner(p.ownerId)?.nombre || ''}` : '—';
const vets = () => db.staff.filter(s => s.rol === 'vet');

/* ---------- Iconos ---------- */
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  package: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
  card: '<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  chevL: '<path d="M15 18l-6-6 6-6"/>',
  chevR: '<path d="M9 18l6-6-6-6"/>',
  mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M22 6l-10 7L2 6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  dollar: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
  stethoscope: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const PAW = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="12" ry="10"/><ellipse cx="16" cy="28" rx="6" ry="7"/><ellipse cx="48" cy="28" rx="6" ry="7"/><ellipse cx="24" cy="15" rx="5.5" ry="7"/><ellipse cx="40" cy="15" rx="5.5" ry="7"/></svg>';

/* ---------- Roles y permisos ---------- */
const ROLES = {
  admin: { label: 'Administrador / Dueño', desc: 'Acceso total a finanzas, reportes e inventarios', icon: 'shield' },
  vet: { label: 'Veterinario', desc: 'Historial clínico, recetas y agenda médica', icon: 'stethoscope' },
  hotel: { label: 'Encargado de Hospedaje / Cuidador', desc: 'Bitácora, check-in/out, alimentación y paseos', icon: 'bed' },
  recep: { label: 'Recepcionista', desc: 'Agendamiento, cobros y atención al cliente', icon: 'phone' },
  cliente: { label: 'Cliente (Portal)', desc: 'Citas, vacunas y novedades de su mascota', icon: 'globe' },
};
const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', group: 'General', roles: ['admin'] },
  { id: 'agenda', label: 'Agenda de citas', icon: 'calendar', group: 'Clínica', roles: ['admin', 'vet', 'recep'] },
  { id: 'clinica', label: 'Historial clínico', icon: 'activity', group: 'Clínica', roles: ['admin', 'vet'] },
  { id: 'recetas', label: 'Recetario digital', icon: 'file', group: 'Clínica', roles: ['admin', 'vet'] },
  { id: 'hospedaje', label: 'Mapa de hospedaje', icon: 'home', group: 'Hotel de mascotas', roles: ['admin', 'hotel', 'recep'] },
  { id: 'bitacora', label: 'Bitácora de estancia', icon: 'clipboard', group: 'Hotel de mascotas', roles: ['admin', 'hotel', 'vet'] },
  { id: 'clientes', label: 'Clientes y mascotas', icon: 'users', group: 'Gestión', roles: ['admin', 'vet', 'hotel', 'recep'] },
  { id: 'inventario', label: 'Inventario y farmacia', icon: 'package', group: 'Gestión', roles: ['admin', 'vet'] },
  { id: 'facturacion', label: 'Facturación / POS', icon: 'card', group: 'Gestión', roles: ['admin', 'recep'] },
  { id: 'comunicacion', label: 'Comunicación', icon: 'message', group: 'Gestión', roles: ['admin', 'recep'] },
  { id: 'config', label: 'Usuarios y permisos', icon: 'shield', group: 'Sistema', roles: ['admin'] },
  { id: 'portal', label: 'Mi portal', icon: 'globe', group: 'Portal del cliente', roles: ['cliente'] },
];
const EDIT = {
  vet: ['agenda', 'clinica', 'recetas', 'bitacora'],
  hotel: ['hospedaje', 'bitacora'],
  recep: ['agenda', 'hospedaje', 'clientes', 'facturacion', 'comunicacion'],
  cliente: ['portal'],
};
const canEdit = mod => session && (session.role === 'admin' || (EDIT[session.role] || []).includes(mod));

let session = null;
const ui = {
  agendaWeek: 0, agendaVet: '', clinPet: null, clinFilter: 'Todos', clinSearch: '',
  roomFilter: 'Todos', bitStay: null, cliSearch: '', invCat: 'Todos', invSearch: '', invTab: 'stock',
  factTab: 'cuentas', factOwner: null, comTab: 'pendientes', rxSearch: '',
};

/* ---------- Lógica de negocio ---------- */
function vaccinesOf(petId) {
  const map = {};
  db.records.filter(r => r.petId === petId && r.tipo === 'Vacuna').sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach(r => { map[r.vacuna] = r; });
  const T = today();
  return Object.values(map).map(r => {
    const d = daysBetween(T, r.proxima);
    return { nombre: r.vacuna, fecha: r.fecha, vence: r.proxima, dias: d, estado: d < 0 ? 'vencida' : d <= 30 ? 'por vencer' : 'vigente' };
  });
}
function vaccineBadge(v) {
  const cls = { vencida: 'danger', 'por vencer': 'warn', vigente: 'ok' }[v.estado];
  return `<span class="badge ${cls}">${v.estado === 'vencida' ? 'Vencida' : v.estado === 'por vencer' ? `Vence en ${v.dias} d` : 'Vigente'}</span>`;
}
function checkRequirements(petId, hasta) {
  const p = pet(petId);
  const req = REQUIRED_VACCINES[p.especie] || ['Rabia'];
  const v = vaccinesOf(petId);
  const faltan = req.filter(n => { const x = v.find(y => y.nombre === n); return !x || x.vence < hasta; });
  const desp = db.records.filter(r => r.petId === petId && r.tipo === 'Desparasitación').sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const despOk = desp && daysBetween(desp.fecha, today()) <= 120;
  return { ok: !faltan.length, faltan, req, despOk };
}
function requirementsCallout(petId, hasta) {
  const r = checkRequirements(petId, hasta);
  if (!r.ok) return `<div class="callout danger">${icon('alert')}<div><b>Alerta sanitaria: no se puede confirmar la estancia.</b><br>Vacunas obligatorias vencidas o faltantes hasta la fecha de salida: <b>${r.faltan.join(', ')}</b>. Programe la vacunación antes de reservar.</div></div>`;
  return `<div class="callout ok">${icon('check')}<div><b>Requisitos sanitarios al día</b> (${r.req.join(', ')}).${r.despOk ? '' : ' <br><span>Aviso: no hay desparasitación registrada en los últimos 4 meses (recomendada).</span>'}</div></div>`;
}
function autoAssignVet(fecha, hora, tipo) {
  let cands = vets();
  if (tipo === 'Cirugía') { const c = cands.filter(v => /cirug/i.test(v.especialidad)); if (c.length) cands = c; }
  cands = cands.filter(v => !db.appointments.some(a => a.vetId === v.id && a.fecha === fecha && a.hora === hora && !['Cancelada'].includes(a.estado)));
  if (!cands.length) return null;
  const load = v => db.appointments.filter(a => a.vetId === v.id && a.fecha === fecha && a.estado !== 'Cancelada').length;
  return cands.sort((a, b) => load(a) - load(b))[0];
}
function addCharge(ownerId, area, descripcion, monto) {
  db.charges.push({ id: uid('c'), ownerId, fecha: today(), area, descripcion, monto: +Number(monto).toFixed(2) });
}
function useItem(itemId, qty, motivo) {
  const it = item(itemId);
  qty = Number(qty);
  if (!it || !qty) return null;
  if (it.stock < qty) { toast(`Stock insuficiente de ${it.nombre} (disponible: ${it.stock})`, 'error'); return false; }
  it.stock -= qty;
  db.movements.push({ id: uid('m'), itemId, fecha: today(), tipo: 'Salida', cantidad: qty, motivo });
  return it;
}
function stockState(it) {
  const T = today();
  const s = [];
  if (it.stock <= it.minimo) s.push('bajo');
  if (it.vence) { const d = daysBetween(T, it.vence); if (d < 0) s.push('vencido'); else if (d <= 30) s.push('por vencer'); }
  return s;
}
function inventoryAlerts() { return db.inventory.filter(i => stockState(i).length); }
function openCharges(oid) { return db.charges.filter(c => c.ownerId === oid); }
function activeStayOf(petId) { return db.stays.find(s => s.petId === petId && s.estado === 'activa'); }
function stayOverlaps(roomId, from, to, exceptId) {
  return db.stays.some(s => s.id !== exceptId && s.roomId === roomId && ['activa', 'reservada'].includes(s.estado) && from < (s.salidaPrevista || s.entrada) && to > s.entrada);
}

function pendingReminders() {
  const T = today();
  const list = [];
  db.pets.forEach(p => {
    const o = owner(p.ownerId);
    vaccinesOf(p.id).forEach(v => {
      if (v.dias <= 15 && v.dias >= -90) list.push({ key: `vac-${p.id}-${v.nombre}-${v.vence}`, tipo: 'Vacuna', petId: p.id, ownerId: o.id, prioridad: v.dias < 0 ? 'alta' : 'media', detalle: `${v.nombre} ${v.dias < 0 ? `vencida hace ${-v.dias} días` : `vence el ${fdate(v.vence)}`}`, mensaje: `Hola ${o.nombre.split(' ')[0]}, le recordamos que la vacuna ${v.nombre} de ${p.nombre} ${v.dias < 0 ? 'está vencida' : `vence el ${fdate(v.vence)}`}. Agende su cita en ${db.settings.clinica}. ¡Gracias!` });
    });
    const desp = db.records.filter(r => r.petId === p.id && r.tipo === 'Desparasitación' && r.proxima).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
    if (desp) { const d = daysBetween(T, desp.proxima); if (d <= 15 && d >= -60) list.push({ key: `desp-${p.id}-${desp.proxima}`, tipo: 'Desparasitación', petId: p.id, ownerId: o.id, prioridad: d < 0 ? 'alta' : 'media', detalle: `Próxima desparasitación: ${fdate(desp.proxima)}`, mensaje: `Hola ${o.nombre.split(' ')[0]}, a ${p.nombre} le corresponde su desparasitación el ${fdate(desp.proxima)}. Le esperamos en ${db.settings.clinica}.` }); }
  });
  db.appointments.filter(a => a.estado === 'Programada' && a.fecha === addDays(1)).forEach(a => {
    const p = pet(a.petId), o = owner(p.ownerId);
    list.push({ key: `cita-${a.id}`, tipo: 'Cita', petId: p.id, ownerId: o.id, prioridad: 'media', detalle: `${a.tipo} mañana a las ${a.hora}`, mensaje: `Hola ${o.nombre.split(' ')[0]}, le confirmamos la cita de ${p.nombre} (${a.tipo}) mañana ${fdate(a.fecha)} a las ${a.hora}. Responda SÍ para confirmar.` });
  });
  db.stays.filter(s => s.estado === 'reservada' && daysBetween(T, s.entrada) <= 3 && daysBetween(T, s.entrada) >= 0).forEach(s => {
    const p = pet(s.petId), o = owner(p.ownerId);
    list.push({ key: `res-${s.id}`, tipo: 'Reserva hospedaje', petId: p.id, ownerId: o.id, prioridad: 'baja', detalle: `Ingreso ${fdate(s.entrada)} · ${room(s.roomId).nombre}`, mensaje: `Hola ${o.nombre.split(' ')[0]}, confirmamos la reserva de hospedaje de ${p.nombre} del ${fdate(s.entrada)} al ${fdate(s.salidaPrevista)} (${room(s.roomId).nombre}). Recuerde traer su cartilla de vacunas.` });
  });
  return list.map(r => ({ ...r, enviado: db.notifications.find(n => n.key === r.key) }));
}

/* ---------- Enlaces de envío ---------- */
const waLink = (tel, msg) => `https://wa.me/${digits(tel)}?text=${encodeURIComponent(msg)}`;
const smsLink = (tel, msg) => `sms:${String(tel).replace(/\s/g, '')}?body=${encodeURIComponent(msg)}`;
const mailLink = (to, subj, msg) => `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
function sendButtons(o, subject, msg, key, tipo) {
  const k = esc(key || ''), t = esc(tipo || subject);
  return `<div class="row">
    <a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(o.telefono, msg)}" data-act="logSend" data-keep="1" data-key="${k}" data-canal="WhatsApp" data-owner="${o.id}" data-tipo="${t}" data-msg="${esc(msg)}">${icon('message')} WhatsApp</a>
    <a class="btn sm" href="${smsLink(o.telefono, msg)}" data-act="logSend" data-keep="1" data-key="${k}" data-canal="SMS" data-owner="${o.id}" data-tipo="${t}" data-msg="${esc(msg)}">${icon('phone')} SMS</a>
    <a class="btn sm" href="${mailLink(o.email, subject, msg)}" data-act="logSend" data-keep="1" data-key="${k}" data-canal="Correo" data-owner="${o.id}" data-tipo="${t}" data-msg="${esc(msg)}">${icon('mail')} Correo</a>
  </div>`;
}

/* ---------- UI: modal, toast, impresión ---------- */
function openModal(title, body, opts = {}) {
  $('#modal-root').innerHTML = `<div class="modal-backdrop" data-act="closeModalBg" data-keep="1"><div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-h"><h2>${title}</h2><button class="btn ghost icon-btn" data-act="closeModal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="modal-b">${body}</div></div></div>`;
  applyConditionals($('#modal-root'));
  const first = $('#modal-root input:not([type=hidden]):not([type=checkbox]), #modal-root select, #modal-root textarea');
  if (first && !opts.noFocus) first.focus();
}
function closeModal() { $('#modal-root').innerHTML = ''; }
function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
  $('#toast-root').appendChild(el);
  setTimeout(() => el.remove(), 3600);
}
function printHTML(html) {
  $('#print-area').innerHTML = html;
  document.body.classList.add('printing');
  setTimeout(() => { window.print(); document.body.classList.remove('printing'); }, 50);
}
function applyConditionals(root) {
  $$('[data-when]', root).forEach(el => {
    const [name, vals] = [el.dataset.when, el.dataset.values.split('|')];
    const ctrl = el.closest('form')?.elements[name];
    if (ctrl) el.classList.toggle('hidden', !vals.includes(ctrl.value));
  });
}

/* ---------- Componentes de formulario ---------- */
const opt = (v, l, sel) => `<option value="${esc(v)}" ${String(sel) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
const petOptions = (sel, filter) => db.pets.filter(filter || (() => true)).map(p => opt(p.id, petLabel(p), sel)).join('');
const vetOptions = (sel, auto) => (auto ? opt('auto', '⚙ Asignación automática', sel) : '') + vets().map(v => opt(v.id, `${v.nombre} — ${v.especialidad}`, sel)).join('');
const itemOptions = (sel, filter) => opt('', '— Ninguno —', sel) + db.inventory.filter(filter || (() => true)).map(i => opt(i.id, `${i.nombre} (stock: ${i.stock})`, sel)).join('');
const field = (label, input, cls = '') => `<div class="field ${cls}"><label>${label}</label>${input}</div>`;
const alertsHTML = p => (p.alertas || []).map(a => `<span class="alert-tag">${icon('alert')}${esc(a)}</span>`).join(' ');

/* =========================================================
   Vistas
   ========================================================= */
const VIEWS = {};
const TITLES = {
  dashboard: ['Dashboard y analítica', 'Indicadores de ocupación, rendimiento financiero y pacientes atendidos'],
  agenda: ['Agenda de citas médicas', 'Consultas, revisiones, urgencias y cirugías con asignación automática de veterinario'],
  clinica: ['Historial clínico digital', 'Vacunas, desparasitaciones, consultas, cirugías, alergias y exámenes'],
  recetas: ['Recetario digital', 'Fórmulas médicas impresas o enviadas por correo / WhatsApp'],
  hospedaje: ['Mapa de disponibilidad', 'Habitaciones, caniles y suites en tiempo real · check-in y check-out'],
  bitacora: ['Bitácora diaria de estancia', 'Alimentación, paseos, medicación y comportamiento'],
  clientes: ['Clientes y mascotas (CRM)', 'Perfil unificado de propietarios y ficha multimascota'],
  inventario: ['Inventario y farmacia', 'Stock unificado, alertas inteligentes y trazabilidad de medicación'],
  facturacion: ['Facturación y punto de venta', 'Cuenta unificada, múltiples formas de pago y comprobantes'],
  comunicacion: ['Comunicación y notificaciones', 'Recordatorios automáticos y reportes de estancia al dueño'],
  config: ['Usuarios, roles y configuración', 'Permisos recomendados por rol y datos del centro'],
  portal: ['Portal del cliente', 'Citas, vacunación y novedades de sus mascotas'],
};

/* ---------- Login ---------- */
function renderLogin(errorMsg = '', okMsg = '') {
  const feats = ['Historial clínico digital', 'Agenda con asignación automática', 'Mapa de hotel en tiempo real', 'Check-in / check-out con inventario', 'Alertas sanitarias de vacunas', 'Inventario con trazabilidad', 'Cuenta unificada y POS', 'Recordatorios por WhatsApp, SMS y correo'];
  $('#app').innerHTML = `<div class="login">
    <section class="login-hero">
      <div>
        <div class="brand" style="padding:0"><div class="brand-logo">${PAW}</div><div><strong>PetCare Pro</strong><span>Gestión veterinaria + hotel de mascotas</span></div></div>
        <h1>Toda la atención médica y el hospedaje de tus pacientes en una sola plataforma.</h1>
        <p class="lead">Sistema web de gestión centralizada para centros veterinarios y hospedaje de mascotas: clínica, hotel, clientes, farmacia, facturación, notificaciones y analítica.</p>
        <div class="feature-list">${feats.map(f => `<div>${icon('check')}<span>${f}</span></div>`).join('')}</div>
      </div>
      <p class="small" style="color:#8fc3bb;margin-top:32px">Grupo No. 1</p>
      <span class="paw-bg">${PAW}</span>
    </section>
    <section class="login-form">${authPanel(errorMsg, okMsg)}</section>
  </div>`;
  applyConditionals($('#app'));
  $('#app .login-form input:not([type=hidden])')?.focus();
}
/* ---------- Inicio: entrar, crear cuenta y recuperar contraseña ---------- */
let authMode = 'login', recoverState = null, lastUsername = '';
const SECURITY_QUESTIONS = ['¿Cuál fue el nombre de tu primera mascota?', '¿En qué ciudad naciste?', '¿Cómo se llamaba tu escuela primaria?', '¿Cuál es tu comida favorita?', '¿Cuál es el segundo nombre de tu madre?'];
const msgBox = (err, ok) => (err ? `<div class="callout danger">${icon('alert')}<div>${esc(err)}</div></div>` : '') + (ok ? `<div class="callout ok">${icon('check')}<div>${esc(ok)}</div></div>` : '');
const authLink = (m, t) => `<button type="button" class="btn ghost sm" style="padding-left:0;color:var(--primary)" data-act="authMode" data-m="${m}">${t}</button>`;
const questionSelect = () => `<select name="pregunta" required>${opt('', '— Elija una pregunta —', '')}${SECURITY_QUESTIONS.map(q => opt(q, q, '')).join('')}</select>`;
/* Muestra un error en el registro sin borrar lo que el usuario ya escribió */
function renderRegisterError(msg, f) {
  const box = $('.full', f);
  if (box) box.innerHTML = msgBox(msg, '');
  const btn = $('button[type=submit]', f);
  if (btn) { btn.disabled = false; btn.textContent = 'Crear cuenta'; }
  f.closest('.login-form')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function authPanel(err, ok) {
  if (authMode === 'register') {
    return `<h1>Crear una cuenta</h1>
      <p class="muted mt-s">Complete sus datos y elija el rol con el que usará el sistema.</p>
      <form data-form="register" class="form-grid mt" autocomplete="off">
        <div class="full">${msgBox(err, ok)}</div>
        ${field('Rol', `<select name="rol" required>${Object.entries(ROLES).map(([k, r]) => opt(k, r.label, 'cliente')).join('')}</select>`, 'full')}
        <div class="full callout warn" data-when="rol" data-values="admin|vet|hotel|recep">${icon('shield')}<div>Las cuentas del personal quedan <b>pendientes de aprobación</b>: un administrador debe activarlas antes de que pueda ingresar.</div></div>
        ${field('Nombre completo', `<input type="text" name="nombre" required placeholder="Ej. Ana María Pérez">`, 'full')}
        <div class="field" data-when="rol" data-values="cliente"><label>Teléfono / WhatsApp</label><input type="tel" name="telefono" placeholder="+58 412 000 0000"></div>
        <div class="field" data-when="rol" data-values="cliente"><label>Correo electrónico (opcional)</label><input type="email" name="email"></div>
        <div class="field full" data-when="rol" data-values="vet"><label>Especialidad (opcional)</label><input type="text" name="especialidad" placeholder="Ej. Medicina general"></div>
        ${field('Usuario', `<input type="text" name="username" required pattern="[a-z0-9._\\-]{3,40}" placeholder="minúsculas, sin espacios" autocapitalize="none" spellcheck="false">`, 'full')}
        ${field('Contraseña', `<input type="password" name="password" required minlength="6" autocomplete="new-password">`)}
        ${field('Repetir contraseña', `<input type="password" name="repetir" required minlength="6" autocomplete="new-password">`)}
        ${field('Pregunta de seguridad (para recuperar la contraseña)', questionSelect(), 'full')}
        ${field('Respuesta', `<input type="text" name="respuesta" required autocomplete="off">`, 'full')}
        <button class="btn primary full" style="padding:11px" type="submit">Crear cuenta</button>
        <div class="full">${authLink('login', '← Ya tengo una cuenta')}</div>
      </form>`;
  }
  if (authMode === 'recover') {
    if (!recoverState) {
      return `<h1>Recuperar contraseña</h1>
        <p class="muted mt-s">Escriba su usuario. Le mostraremos la pregunta de seguridad que eligió al crear la cuenta.</p>
        <form data-form="recoverUser" class="stack mt">
          ${msgBox(err, ok)}
          ${field('Usuario', `<input type="text" name="username" required autocapitalize="none" spellcheck="false" value="${esc(lastUsername)}">`)}
          <button class="btn primary" style="width:100%;padding:11px" type="submit">Continuar</button>
          ${authLink('login', '← Volver a iniciar sesión')}
        </form>`;
    }
    return `<h1>Recuperar contraseña</h1>
      <p class="muted mt-s">Usuario: <b>${esc(recoverState.username)}</b></p>
      <form data-form="recoverReset" class="stack mt" autocomplete="off">
        ${msgBox(err, ok)}
        ${field(esc(recoverState.pregunta), `<input type="text" name="respuesta" required autocomplete="off">`)}
        ${field('Nueva contraseña (mínimo 6 caracteres)', `<input type="password" name="nueva" required minlength="6" autocomplete="new-password">`)}
        ${field('Repetir nueva contraseña', `<input type="password" name="repetir" required minlength="6" autocomplete="new-password">`)}
        <button class="btn primary" style="width:100%;padding:11px" type="submit">Cambiar contraseña</button>
        ${authLink('recover', '← Usar otro usuario')}
      </form>`;
  }
  return `<h1>Iniciar sesión</h1>
    <p class="muted mt-s">Ingrese con su usuario y contraseña.</p>
    <form data-form="login" class="stack mt" autocomplete="on">
      ${msgBox(err, ok)}
      ${field('Usuario', `<input type="text" name="username" required autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(lastUsername)}">`)}
      ${field('Contraseña', `<input type="password" name="password" required autocomplete="current-password">`)}
      <button class="btn primary" style="width:100%;padding:11px" type="submit">Ingresar al sistema</button>
      <div class="row between">${authLink('recover', '¿Olvidó su contraseña?')}${authLink('register', 'Crear una cuenta')}</div>
    </form>
    <div class="roles mt">${Object.values(ROLES).map(r => `<div class="role" style="cursor:default;padding:8px 12px"><span class="ico" style="width:30px;height:30px">${icon(r.icon)}</span><span><b style="font-size:13px">${r.label}</b><span>${r.desc}</span></span></div>`).join('')}</div>`;
}
function renderFatal(msg) {
  $('#app').innerHTML = `<div style="max-width:560px;margin:80px auto;padding:0 16px"><div class="card"><div class="card-b stack">
    <div class="row"><div class="brand-logo" style="width:40px;height:40px;border-radius:10px;background:var(--primary);display:grid;place-items:center">${PAW.replace('<svg', '<svg style="width:24px;fill:#fff"')}</div><h1>PetCare Pro</h1></div>
    <div class="callout danger">${icon('alert')}<div>${esc(msg)}</div></div>
    <ol class="muted" style="margin:0;padding-left:18px"><li>Abra el panel de XAMPP y encienda <b>Apache</b> y <b>MySQL</b>.</li><li>Copie la carpeta del sistema dentro de <code>C:\\xampp\\htdocs\\</code>.</li><li>Si es la primera vez, abra <code>http://localhost/petcare/install.php</code>.</li><li>Entre al sistema desde <code>http://localhost/petcare/</code>.</li></ol>
    <button class="btn primary" onclick="location.reload()">Reintentar</button></div></div></div>`;
}
function setSyncState(state) {
  const el = $('#sync-state');
  if (!el) return;
  el.className = `badge ${state === 'ok' ? 'ok' : state === 'error' ? 'danger' : 'warn'}`;
  el.textContent = state === 'ok' ? 'Guardado' : state === 'error' ? 'Error al guardar' : 'Guardando…';
}
function sessionExpired() {
  session = null; db = null; closeModal();
  renderLogin('Su sesión expiró. Inicie sesión de nuevo.');
}
function promptSampleData() {
  if (session?.role !== 'admin' || db.owners.length || db.pets.length || db.rooms.length || db.inventory.length) return;
  openModal('Bienvenido a PetCare Pro', `<p>La base de datos está vacía. Puede empezar a registrar su propia información o cargar los <b>datos de ejemplo</b> (clientes, mascotas, citas, hospedaje, inventario y facturas de los últimos meses).</p>
    <div class="form-actions mt"><button class="btn" data-act="closeModal">Empezar sin datos</button><button class="btn primary" data-act="loadSample">Cargar datos de ejemplo</button></div>`, { noFocus: true });
}

/* ---------- Layout ---------- */
function allowedNav() { return NAV.filter(n => n.roles.includes(session.role)); }
function currentUser() { return (session.role === 'cliente' ? owner(session.userId) : staff(session.userId)) || { nombre: session.nombre || session.username }; }
function navCount(id) {
  if (id === 'inventario') return inventoryAlerts().length;
  if (id === 'comunicacion') return pendingReminders().filter(r => !r.enviado).length;
  if (id === 'agenda') return db.appointments.filter(a => a.estado === 'Solicitada').length;
  if (id === 'facturacion') return new Set(db.charges.map(c => c.ownerId)).size;
  return 0;
}
function render() {
  if (!session) return renderLogin();
  const nav = allowedNav();
  let route = (location.hash || '').replace(/^#\/?/, '');
  if (!nav.find(n => n.id === route)) { route = nav[0].id; history.replaceState(null, '', `#/${route}`); }
  const u = currentUser();
  let groups = '', lastGroup = '';
  nav.forEach(n => {
    if (n.group !== lastGroup) { groups += `<div class="nav-group">${n.group}</div>`; lastGroup = n.group; }
    const c = navCount(n.id);
    groups += `<a href="#/${n.id}" class="${n.id === route ? 'active' : ''}">${icon(n.icon)}<span>${n.label}</span>${c ? `<span class="count">${c}</span>` : ''}</a>`;
  });
  const [title, subtitle] = TITLES[route];
  $('#app').innerHTML = `<div class="layout">
    <aside class="sidebar">
      <a class="brand" href="#/${nav[0].id}"><div class="brand-logo">${PAW}</div><div><strong>PetCare Pro</strong><span>Veterinaria + Hotel</span></div></a>
      <nav class="nav">${groups}</nav>
      <div class="sidebar-foot"><div class="who">${esc(u.nombre)}</div><div>${ROLES[session.role].label} · ${esc(session.username || '')}</div>
        <button class="btn ghost sm" style="color:#cfe2df;padding-left:0;margin-top:6px" data-act="changePwd">${icon('shield')} Cambiar contraseña</button></div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="btn ghost icon-btn menu-btn" data-act="toggleNav" aria-label="Menú">${icon('menu')}</button>
        <div class="title"><h1>${title}</h1><p>${subtitle}</p></div>
        <span class="muted small nowrap topdate" style="text-transform:capitalize">${fday(today())}</span>
        <span id="sync-state" class="badge ${pendingSync ? 'warn' : 'ok'}" title="Estado de guardado en la base de datos">${pendingSync ? 'Guardando…' : 'Guardado'}</span>
        <button class="user-chip" data-act="logout" title="Cerrar sesión / cambiar de rol"><span class="avatar">${initials(u.nombre)}</span><span class="meta"><b>${esc(u.nombre)}</b><span>${ROLES[session.role].label}</span></span>${icon('logout')}</button>
      </header>
      <main class="content" id="view">${VIEWS[route]()}</main>
    </div>
  </div>`;
  document.body.classList.remove('nav-open');
}

/* ---------- Gráficos ---------- */
const AREA_COLORS = { Veterinaria: 'var(--c1)', Hospedaje: 'var(--c2)', Productos: 'var(--c3)', Servicios: 'var(--c4)' };
function hbars(data, fmt = v => v, color) {
  const max = Math.max(1, ...data.map(d => d.value));
  return data.map(d => `<div class="hbar"><span>${esc(d.label)}</span><div class="track"><div class="fill" style="width:${(d.value / max * 100).toFixed(1)}%;background:${d.color || color || 'var(--primary)'}"></div></div><b class="right">${fmt(d.value)}</b></div>`).join('');
}
function stackedColumns(cols, keys, colors) {
  const W = 640, H = 240, pl = 44, pb = 28, pt = 12;
  const max = Math.max(1, ...cols.map(c => sum(keys, k => c.values[k] || 0)));
  const nice = Math.ceil(max / 500) * 500 || 500;
  const bw = (W - pl - 10) / cols.length;
  let svg = '';
  for (let i = 0; i <= 4; i++) {
    const y = pt + (H - pt - pb) * (1 - i / 4);
    svg += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="#e3e9e8"/><text x="${pl - 6}" y="${y + 4}" font-size="10" text-anchor="end" fill="#5d6f6d">${Math.round(nice * i / 4).toLocaleString('es')}</text>`;
  }
  cols.forEach((c, i) => {
    let y = H - pb;
    const x = pl + i * bw + bw * 0.2;
    keys.forEach(k => {
      const h = (c.values[k] || 0) / nice * (H - pt - pb);
      y -= h;
      svg += `<rect x="${x}" y="${y}" width="${bw * 0.6}" height="${Math.max(0, h)}" fill="${colors[k]}"><title>${c.label} · ${k}: ${money(c.values[k] || 0)}</title></rect>`;
    });
    svg += `<text x="${x + bw * 0.3}" y="${H - 10}" font-size="11" text-anchor="middle" fill="#5d6f6d">${c.label}</text>`;
  });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${svg}</svg></div>`;
}
function columns(data, opts = {}) {
  const W = 640, H = 220, pl = 34, pb = 28, pt = 18;
  const max = opts.max || Math.max(1, ...data.map(d => d.value));
  const bw = (W - pl - 10) / data.length;
  let svg = '';
  [0, 50, 100].forEach(p => { const y = pt + (H - pt - pb) * (1 - p / 100); svg += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="#e3e9e8"/><text x="${pl - 6}" y="${y + 4}" font-size="10" text-anchor="end" fill="#5d6f6d">${Math.round(max * p / 100)}${opts.suffix || ''}</text>`; });
  data.forEach((d, i) => {
    const h = d.value / max * (H - pt - pb), x = pl + i * bw + bw * 0.18, y = H - pb - h;
    const col = d.highlight ? 'var(--accent)' : (d.value >= 75 ? 'var(--c2)' : '#8b86f0');
    svg += `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${h}" rx="3" fill="${col}"><title>${d.label}: ${d.value}${opts.suffix || ''}</title></rect>`;
    svg += `<text x="${x + bw * 0.32}" y="${y - 4}" font-size="10" text-anchor="middle" fill="#344341">${d.value}${opts.suffix || ''}</text>`;
    svg += `<text x="${x + bw * 0.32}" y="${H - 10}" font-size="10.5" text-anchor="middle" fill="#5d6f6d">${d.label}</text>`;
  });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${svg}</svg></div>`;
}
const monthLabel = ym => new Date(ym + '-15T12:00:00').toLocaleDateString('es', { month: 'short' }).replace('.', '');

/* ---------- Dashboard ---------- */
VIEWS.dashboard = () => {
  const T = today(), ym = T.slice(0, 7);
  const occ = db.rooms.filter(r => r.estado === 'ocupada').length;
  const occPct = db.rooms.length ? Math.round(occ / db.rooms.length * 100) : 0;
  const monthInv = db.invoices.filter(f => f.fecha.startsWith(ym));
  const prevYm = addDays(-new Date().getDate() - 1).slice(0, 7);
  const prevInv = db.invoices.filter(f => f.fecha.startsWith(prevYm));
  const rev = sum(monthInv, f => f.subtotal), prevRev = sum(prevInv, f => f.subtotal);
  const todayAppts = db.appointments.filter(a => a.fecha === T && a.estado !== 'Cancelada');
  const alerts = inventoryAlerts();

  // Ingresos por área — últimos 6 meses
  const months = [];
  for (let m = 5; m >= 0; m--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - m); months.push(iso(d).slice(0, 7)); }
  const cols = months.map(mm => {
    const values = {};
    db.invoices.filter(f => f.fecha.startsWith(mm)).forEach(f => f.items.forEach(i => { values[i.area] = (values[i.area] || 0) + i.monto; }));
    return { label: monthLabel(mm), values };
  });
  const byArea = {};
  db.invoices.filter(f => months.includes(f.fecha.slice(0, 7))).forEach(f => f.items.forEach(i => { byArea[i.area] = (byArea[i.area] || 0) + i.monto; }));
  const totalArea = sum(Object.values(byArea));

  // Ocupación por temporada
  const occData = db.occupancyHistory.map(o => ({ label: monthLabel(o.mes), value: o.pct }));
  occData.push({ label: 'Hoy', value: occPct, highlight: true });

  // Servicios más frecuentes
  const freq = {};
  db.records.forEach(r => { freq[r.tipo] = (freq[r.tipo] || 0) + 1; });
  db.invoices.forEach(f => f.items.forEach(i => { const k = i.area === 'Hospedaje' ? 'Hospedaje' : i.descripcion.includes('Baño') ? 'Baño y peluquería' : null; if (k) freq[k] = (freq[k] || 0) + 1; }));
  const freqData = Object.entries(freq).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  const attended = db.appointments.filter(a => a.estado === 'Atendida').length + db.records.filter(r => r.tipo !== 'Vacuna').length;

  const kpi = (lbl, val, foot, ic) => `<div class="card kpi"><div class="row between"><span class="lbl">${lbl}</span><span class="ico">${icon(ic)}</span></div><div class="val">${val}</div><div class="foot">${foot}</div></div>`;
  const delta = prevRev ? Math.round((rev - prevRev) / prevRev * 100) : 0;
  return `<div class="grid g4">
      ${kpi('Ocupación del hotel', `${occPct}%`, `${occ} de ${db.rooms.length} espacios ocupados`, 'bed')}
      ${kpi('Ingresos del mes', money(rev), `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% vs. mes anterior (${money(prevRev)})`, 'dollar')}
      ${kpi('Citas de hoy', todayAppts.length, `${todayAppts.filter(a => a.estado === 'Atendida').length} atendidas · ${db.appointments.filter(a => a.estado === 'Solicitada').length} solicitudes nuevas`, 'calendar')}
      ${kpi('Alertas de inventario', alerts.length, 'Bajo stock o vencimiento próximo', 'alert')}
    </div>
    <div class="grid g-21 mt">
      <div class="card"><div class="card-h"><div><h2>Rendimiento financiero por área</h2><p class="muted small">Ingresos (sin impuestos) de los últimos 6 meses</p></div>
        <div class="legend">${AREAS.map(a => `<span><i style="background:${AREA_COLORS[a]}"></i>${a}</span>`).join('')}</div></div>
        <div class="card-b">${stackedColumns(cols, AREAS, AREA_COLORS)}</div></div>
      <div class="card"><div class="card-h"><h2>Distribución de ingresos</h2><span class="muted small">${money(totalArea)}</span></div>
        <div class="card-b">${hbars(AREAS.map(a => ({ label: a, value: byArea[a] || 0, color: AREA_COLORS[a] })), v => `${Math.round(v / (totalArea || 1) * 100)}%`)}
        <div class="mt small muted">Veterinaria vs. Hospedaje vs. Productos y servicios adicionales.</div></div></div>
    </div>
    <div class="grid g-21 mt">
      <div class="card"><div class="card-h"><div><h2>Indicadores de ocupación por temporada</h2><p class="muted small">Porcentaje de ocupación mensual del hotel (últimos 12 meses y hoy)</p></div></div>
        <div class="card-b">${columns(occData, { max: 100, suffix: '%' })}</div></div>
      <div class="card"><div class="card-h"><div><h2>Pacientes atendidos</h2><p class="muted small">${attended} atenciones registradas</p></div></div>
        <div class="card-b">${hbars(freqData, v => v, 'var(--c1)')}</div></div>
    </div>
    <div class="grid g2 mt">
      <div class="card"><div class="card-h"><h2>Citas de hoy</h2><a class="btn sm" href="#/agenda">Ver agenda</a></div>
        <div class="card-b flush">${todayAppts.length ? `<table><tbody>${todayAppts.sort((a, b) => a.hora.localeCompare(b.hora)).map(a => `<tr><td class="nowrap"><b>${a.hora}</b></td><td>${esc(pet(a.petId).nombre)}<span class="sub">${esc(a.motivo)}</span></td><td>${esc(staff(a.vetId)?.nombre || 'Sin asignar')}</td><td>${statusBadge(a.estado)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sin citas para hoy</div>'}</div></div>
      <div class="card"><div class="card-h"><h2>Alertas inteligentes</h2><a class="btn sm" href="#/inventario">Inventario</a></div>
        <div class="card-b flush">${alerts.length ? `<table><tbody>${alerts.slice(0, 6).map(i => `<tr><td>${esc(i.nombre)}<span class="sub">Stock ${i.stock} ${i.unidad} · mín. ${i.minimo}</span></td><td class="right">${stockBadges(i)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Todo en orden</div>'}</div></div>
    </div>`;
};
function statusBadge(e) {
  const c = { Programada: 'info', Atendida: 'ok', Cancelada: 'danger', Solicitada: 'warn', 'No asistió': 'danger' }[e] || '';
  return `<span class="badge ${c}">${e}</span>`;
}
function stockBadges(i) {
  return stockState(i).map(s => `<span class="badge ${s === 'por vencer' ? 'warn' : 'danger'}">${s === 'bajo' ? 'Bajo stock' : s === 'vencido' ? 'Vencido' : `Vence ${fdateShort(i.vence)}`}</span>`).join(' ') || '<span class="badge ok">OK</span>';
}

/* ---------- Agenda ---------- */
VIEWS.agenda = () => {
  const base = new Date(); base.setDate(base.getDate() - ((base.getDay() + 6) % 7) + ui.agendaWeek * 7);
  const days = [...Array(7)].map((_, i) => { const d = new Date(base); d.setDate(d.getDate() + i); return iso(d); });
  const T = today();
  const vetF = ui.agendaVet || (session.role === 'vet' ? session.userId : '');
  const appts = db.appointments.filter(a => a.estado !== 'Solicitada' && (!vetF || a.vetId === vetF));
  const requests = db.appointments.filter(a => a.estado === 'Solicitada');
  const edit = canEdit('agenda');
  return `<div class="page-head">
      <div class="row">
        <button class="btn icon-btn" data-act="weekNav" data-d="-1" aria-label="Semana anterior">${icon('chevL')}</button>
        <button class="btn" data-act="weekNav" data-d="0">Esta semana</button>
        <button class="btn icon-btn" data-act="weekNav" data-d="1" aria-label="Semana siguiente">${icon('chevR')}</button>
        <b style="margin-left:6px">${fdateShort(days[0])} – ${fdate(days[6])}</b>
      </div>
      <div class="row">
        <select data-filter="agendaVet" style="width:auto">${opt('', 'Todos los veterinarios', vetF)}${vets().map(v => opt(v.id, v.nombre, vetF)).join('')}</select>
        ${edit ? `<button class="btn primary" data-act="newAppt">${icon('plus')} Nueva cita</button>` : ''}
      </div>
    </div>
    ${requests.length ? `<div class="card" style="margin-bottom:16px"><div class="card-h"><h2>Solicitudes desde el portal del cliente</h2><span class="badge warn">${requests.length} pendiente(s)</span></div><div class="card-b flush"><table><tbody>
      ${requests.map(a => `<tr><td>${fdate(a.fecha)} · ${a.hora}</td><td>${esc(petLabel(pet(a.petId)))}<span class="sub">${esc(a.motivo)}</span></td><td>${a.tipo}</td><td class="right">${edit ? `<button class="btn sm primary" data-act="confirmRequest" data-id="${a.id}">Confirmar y asignar</button> <button class="btn sm danger" data-act="apptStatus" data-id="${a.id}" data-s="Cancelada">Rechazar</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div></div>` : ''}
    <div class="legend" style="margin-bottom:10px"><span><i style="background:var(--c1)"></i>Consulta</span><span><i style="background:var(--c2)"></i>Revisión</span><span><i style="background:var(--danger)"></i>Urgencia</span><span><i style="background:var(--c4)"></i>Cirugía</span></div>
    <div class="week">${days.map(d => {
      const list = appts.filter(a => a.fecha === d).sort((a, b) => a.hora.localeCompare(b.hora));
      return `<div class="day ${d === T ? 'today' : ''}"><div class="day-h"><span style="text-transform:capitalize">${new Date(d + 'T12:00:00').toLocaleDateString('es', { weekday: 'short' })}</span><b>${+d.slice(8)}</b></div>
        <div class="day-b">${list.map(a => { const p = pet(a.petId); return `<div class="appt t-${a.tipo} s-${a.estado.replace(/\s/g, '')}" data-act="viewAppt" data-id="${a.id}"><b>${a.hora} · ${esc(p.nombre)}</b>${a.tipo}<br><span class="muted">${esc((staff(a.vetId)?.nombre || 'Sin asignar').replace(/^Dra?\.\s/, ''))}</span></div>`; }).join('') || '<span class="muted small" style="padding:4px">—</span>'}
        ${edit && d >= T ? `<button class="btn ghost sm" data-act="newAppt" data-fecha="${d}">${icon('plus')}</button>` : ''}</div></div>`;
    }).join('')}</div>`;
};
function apptForm(a = {}) {
  return `<form data-form="appt" class="form-grid">
    <input type="hidden" name="id" value="${a.id || ''}">
    ${field('Mascota', `<select name="petId" required>${petOptions(a.petId)}</select>`, 'full')}
    ${field('Tipo de cita', `<select name="tipo">${['Consulta', 'Revisión', 'Urgencia', 'Cirugía'].map(t => opt(t, t, a.tipo)).join('')}</select>`)}
    ${field('Veterinario responsable', `<select name="vetId">${vetOptions(a.vetId || 'auto', true)}</select>`)}
    ${field('Fecha', `<input type="date" name="fecha" required min="${today()}" value="${a.fecha || today()}">`)}
    ${field('Hora', `<input type="time" name="hora" required value="${a.hora || '09:00'}" step="900">`)}
    ${field('Motivo', `<input type="text" name="motivo" value="${esc(a.motivo || '')}" placeholder="Ej. control anual, cojera…">`, 'full')}
    <div class="full callout info">${icon('stethoscope')}<div>Con <b>asignación automática</b> se elige el veterinario disponible con menos citas ese día (las cirugías se asignan a especialistas).</div></div>
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar cita</button></div>
  </form>`;
}
function viewAppt(id) {
  const a = db.appointments.find(x => x.id === id), p = pet(a.petId), o = owner(p.ownerId);
  const edit = canEdit('agenda');
  const canAttend = (session.role === 'vet' || session.role === 'admin') && a.estado === 'Programada';
  openModal(`Cita · ${esc(p.nombre)}`, `
    <dl class="kv">
      <dt>Fecha y hora</dt><dd>${fdate(a.fecha)} · ${a.hora}</dd>
      <dt>Tipo</dt><dd>${a.tipo}</dd>
      <dt>Estado</dt><dd>${statusBadge(a.estado)}</dd>
      <dt>Veterinario</dt><dd>${esc(staff(a.vetId)?.nombre || 'Sin asignar')}</dd>
      <dt>Mascota</dt><dd>${esc(p.nombre)} · ${p.especie} ${esc(p.raza)} · ${age(p.nacimiento)}</dd>
      <dt>Propietario</dt><dd>${esc(o.nombre)} · ${esc(o.telefono)}</dd>
      <dt>Motivo</dt><dd>${esc(a.motivo || '—')}</dd>
    </dl>
    ${p.alertas.length ? `<div class="mt">${alertsHTML(p)}</div>` : ''}
    <div class="form-actions mt">
      ${edit && a.estado === 'Programada' ? `<button class="btn danger" data-act="apptStatus" data-id="${a.id}" data-s="Cancelada">Cancelar cita</button><button class="btn" data-act="apptStatus" data-id="${a.id}" data-s="No asistió">No asistió</button><button class="btn" data-act="editAppt" data-id="${a.id}">${icon('edit')} Reprogramar</button>` : ''}
      ${canAttend ? `<button class="btn primary" data-act="attendAppt" data-id="${a.id}">${icon('stethoscope')} Atender</button>` : ''}
      <button class="btn" data-act="goClinic" data-pet="${p.id}">Ver historial</button>
    </div>`);
}
function attendForm(a) {
  const p = pet(a.petId);
  const tipo = a.tipo === 'Cirugía' ? 'Cirugía' : 'Consulta';
  openModal(`Atender cita · ${esc(p.nombre)}`, `${p.alertas.length ? `<div style="margin-bottom:12px">${alertsHTML(p)}</div>` : ''}
    <form data-form="attend" class="form-grid">
      <input type="hidden" name="apptId" value="${a.id}">
      ${field('Tipo de registro', `<select name="tipo">${['Consulta', 'Cirugía', 'Laboratorio'].map(t => opt(t, t, tipo)).join('')}</select>`)}
      ${field('Peso actual (kg)', `<input type="number" step="0.1" name="peso" value="${p.peso}">`)}
      ${field('Diagnóstico y tratamiento', `<textarea name="descripcion" required placeholder="Hallazgos, diagnóstico, procedimiento realizado…"></textarea>`, 'full')}
      ${field('Insumo / medicamento utilizado (se descuenta del inventario)', `<select name="itemId">${itemOptions('', i => i.categoria !== 'Accesorio')}</select>`)}
      ${field('Cantidad', `<input type="number" name="qty" min="0" value="1">`)}
      ${field('Costo del servicio', `<input type="number" step="0.01" name="costo" value="${PRICES[a.tipo] || 35}">`)}
      <label class="check" style="align-self:end"><input type="checkbox" name="receta" value="1"> Generar receta al guardar</label>
      <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Finalizar atención</button></div>
    </form>`);
}

/* ---------- Historial clínico ---------- */
VIEWS.clinica = () => {
  const q = ui.clinSearch.toLowerCase();
  const list = db.pets.filter(p => !q || `${p.nombre} ${owner(p.ownerId).nombre} ${p.raza}`.toLowerCase().includes(q));
  if (!db.pets.length) return `<div class="card"><div class="empty">Aún no hay mascotas registradas. Regístrelas en <a href="#/clientes">Clientes y mascotas</a>.</div></div>`;
  if (!ui.clinPet || !pet(ui.clinPet)) ui.clinPet = db.pets[0]?.id;
  const p = pet(ui.clinPet), o = owner(p.ownerId);
  const types = ['Todos', 'Consulta', 'Vacuna', 'Desparasitación', 'Cirugía', 'Laboratorio'];
  const recs = db.records.filter(r => r.petId === p.id && (ui.clinFilter === 'Todos' || r.tipo === ui.clinFilter)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const vacs = vaccinesOf(p.id);
  const rx = db.prescriptions.filter(r => r.petId === p.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const edit = canEdit('clinica');
  return `<div class="grid g-side">
    <div class="card"><div class="card-b" style="padding:12px"><div class="search">${icon('search')}<input type="search" placeholder="Buscar mascota o dueño…" data-filter="clinSearch" value="${esc(ui.clinSearch)}"></div></div>
      <div class="list" style="max-height:640px;overflow-y:auto;border-top:1px solid var(--border)">${list.map(x => `<button class="list-item ${x.id === p.id ? 'active' : ''}" data-act="selPet" data-id="${x.id}"><span class="avatar">${x.nombre[0]}</span><span class="meta"><b>${esc(x.nombre)}</b><span>${x.especie} · ${esc(owner(x.ownerId).nombre)}</span></span>${x.alertas.length ? `<span style="color:var(--danger)">${icon('alert')}</span>` : ''}</button>`).join('') || '<div class="empty">Sin resultados</div>'}</div></div>
    <div class="stack">
      <div class="card"><div class="card-b">
        <div class="row between"><div class="row"><span class="avatar lg">${p.nombre[0]}</span><div><h2 style="font-size:20px">${esc(p.nombre)}</h2><p class="muted">${p.especie} · ${esc(p.raza)} · ${p.sexo} · ${age(p.nacimiento)} · ${p.peso} kg</p></div></div>
        ${edit ? `<div class="row"><button class="btn" data-act="newRx" data-pet="${p.id}">${icon('file')} Receta</button><button class="btn primary" data-act="newRecord" data-pet="${p.id}">${icon('plus')} Nuevo registro</button></div>` : ''}</div>
        <div class="grid g2 mt">
          <dl class="kv"><dt>Propietario</dt><dd>${esc(o.nombre)}</dd><dt>Teléfono</dt><dd>${esc(o.telefono)}</dd><dt>Alergias</dt><dd>${esc(p.alergias || '—')}</dd><dt>Nacimiento</dt><dd>${fdate(p.nacimiento)}</dd></dl>
          <div>${p.alertas.length ? `<div class="lbl" style="margin-bottom:6px">Condiciones especiales</div><div class="row">${alertsHTML(p)}</div>` : '<span class="muted">Sin condiciones especiales registradas.</span>'}
          ${activeStayOf(p.id) ? `<div class="callout info mt">${icon('bed')}<div>Actualmente hospedado en <b>${room(activeStayOf(p.id).roomId).nombre}</b>.</div></div>` : ''}</div>
        </div>
      </div></div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h2>Estado de vacunación</h2></div><div class="card-b flush">${vacs.length ? `<table><thead><tr><th>Vacuna</th><th>Aplicada</th><th>Próxima</th><th></th></tr></thead><tbody>${vacs.map(v => `<tr><td><b>${v.nombre}</b></td><td>${fdateShort(v.fecha)}</td><td>${fdate(v.vence)}</td><td>${vaccineBadge(v)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sin vacunas registradas</div>'}</div></div>
        <div class="card"><div class="card-h"><h2>Recetas emitidas</h2></div><div class="card-b flush">${rx.length ? `<table><tbody>${rx.map(r => `<tr class="click" data-act="viewRx" data-id="${r.id}"><td>Rx #${r.numero}<span class="sub">${fdate(r.fecha)} · ${esc(staff(r.vetId)?.nombre)}</span></td><td>${r.items.map(i => esc(i.medicamento)).join(', ')}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sin recetas</div>'}</div></div>
      </div>
      <div class="card"><div class="card-h"><h2>Historial clínico</h2><div class="chips">${types.map(t => `<button class="chip ${ui.clinFilter === t ? 'active' : ''}" data-act="clinFilter" data-v="${t}">${t}</button>`).join('')}</div></div>
        <div class="card-b">${recs.length ? `<div class="timeline">${recs.map(r => `<div class="tl-item ${r.tipo}"><div class="row between"><b>${r.tipo}${r.vacuna ? ` · ${r.vacuna}` : ''}</b><span class="tl-date">${fdate(r.fecha)} · ${esc(staff(r.vetId)?.nombre || '')}</span></div><p>${esc(r.descripcion)}</p>${r.proxima ? `<p class="small muted">Próxima dosis: ${fdate(r.proxima)}</p>` : ''}${r.peso ? `<p class="small muted">Peso: ${r.peso} kg</p>` : ''}</div>`).join('')}</div>` : '<div class="empty">Sin registros de este tipo</div>'}</div></div>
    </div>
  </div>`;
};
function recordForm(petId) {
  const p = pet(petId);
  const vacNames = db.inventory.filter(i => i.categoria === 'Vacuna').map(i => i.vacuna);
  openModal(`Nuevo registro clínico · ${esc(p.nombre)}`, `<form data-form="record" class="form-grid">
    <input type="hidden" name="petId" value="${p.id}">
    ${field('Tipo', `<select name="tipo">${['Consulta', 'Vacuna', 'Desparasitación', 'Cirugía', 'Laboratorio'].map(t => opt(t, t)).join('')}</select>`)}
    ${field('Fecha', `<input type="date" name="fecha" value="${today()}" max="${today()}">`)}
    <div class="field" data-when="tipo" data-values="Vacuna"><label>Vacuna aplicada</label><select name="vacuna">${vacNames.map(v => opt(v, v)).join('')}</select></div>
    <div class="field" data-when="tipo" data-values="Vacuna|Desparasitación"><label>Próxima dosis</label><input type="date" name="proxima" value="${addDays(365)}"></div>
    ${field('Descripción / resultados', `<textarea name="descripcion" required placeholder="Detalle del procedimiento, hallazgos o resultados"></textarea>`, 'full')}
    ${field('Veterinario', `<select name="vetId">${vetOptions(session.role === 'vet' ? session.userId : '')}</select>`)}
    ${field('Costo', `<input type="number" step="0.01" name="costo" placeholder="Automático según tipo">`)}
    <div class="field full" data-when="tipo" data-values="Consulta|Cirugía|Laboratorio|Desparasitación"><label>Insumo / medicamento utilizado (descuento automático de inventario)</label><div class="row"><select name="itemId" class="grow" style="flex:1">${itemOptions('', i => i.categoria !== 'Vacuna' && i.categoria !== 'Accesorio')}</select><input type="number" name="qty" value="1" min="0" style="width:90px"></div></div>
    <div class="full callout info" data-when="tipo" data-values="Vacuna">${icon('package')}<div>La dosis se descuenta automáticamente del inventario de vacunas y se carga a la cuenta del cliente.</div></div>
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar registro</button></div>
  </form>`);
}

/* ---------- Recetario ---------- */
VIEWS.recetas = () => {
  const q = ui.rxSearch.toLowerCase();
  const list = db.prescriptions.filter(r => { const p = pet(r.petId); return !q || `${p.nombre} ${owner(p.ownerId).nombre} ${r.items.map(i => i.medicamento).join(' ')}`.toLowerCase().includes(q); }).sort((a, b) => b.numero - a.numero);
  return `<div class="page-head"><div class="search" style="width:320px;max-width:100%">${icon('search')}<input type="search" placeholder="Buscar por mascota, dueño o medicamento…" data-filter="rxSearch" value="${esc(ui.rxSearch)}"></div>
    ${canEdit('recetas') ? `<button class="btn primary" data-act="newRx">${icon('plus')} Nueva receta</button>` : ''}</div>
    <div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>N.º</th><th>Fecha</th><th>Mascota</th><th>Propietario</th><th>Medicamentos</th><th>Veterinario</th><th></th></tr></thead><tbody>
    ${list.map(r => { const p = pet(r.petId), o = owner(p.ownerId); return `<tr class="click" data-act="viewRx" data-id="${r.id}"><td><b>#${r.numero}</b></td><td class="nowrap">${fdate(r.fecha)}</td><td>${esc(p.nombre)}</td><td>${esc(o.nombre)}</td><td>${r.items.map(i => esc(i.medicamento)).join('<br>')}</td><td>${esc(staff(r.vetId)?.nombre)}</td><td class="right">${icon('eye')}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Sin recetas</td></tr>'}
    </tbody></table></div></div>`;
};
const rxRow = () => `<div class="rx-row form-grid" style="grid-template-columns:2fr 1fr 1fr 1fr auto;align-items:end;margin-bottom:8px">
  <div class="field"><label>Medicamento</label><input type="text" name="med" list="med-list" required placeholder="Nombre y concentración"></div>
  <div class="field"><label>Dosis</label><input type="text" name="dosis" placeholder="1 tableta"></div>
  <div class="field"><label>Frecuencia</label><input type="text" name="frec" placeholder="Cada 12 h"></div>
  <div class="field"><label>Duración</label><input type="text" name="dur" placeholder="7 días"></div>
  <button type="button" class="btn ghost icon-btn" data-act="rmRxRow" aria-label="Quitar">${icon('trash')}</button></div>`;
function rxForm(petId) {
  openModal('Nueva receta médica', `<form data-form="rx">
    <div class="form-grid">
      ${field('Mascota', `<select name="petId" required>${petOptions(petId)}</select>`)}
      ${field('Veterinario', `<select name="vetId">${vetOptions(session.role === 'vet' ? session.userId : '')}</select>`)}
    </div>
    <datalist id="med-list">${db.inventory.filter(i => i.categoria === 'Medicamento').map(i => `<option value="${esc(i.nombre)}">`).join('')}</datalist>
    <div class="lbl mt">Medicamentos</div>
    <div id="rx-rows" class="mt-s">${rxRow()}</div>
    <button type="button" class="btn sm" data-act="addRxRow">${icon('plus')} Agregar medicamento</button>
    <div class="field mt"><label>Indicaciones generales</label><textarea name="indicaciones" placeholder="Cuidados, dieta, fecha de control…"></textarea></div>
    <div class="form-actions mt"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Emitir receta</button></div>
  </form>`, { wide: true });
}
function rxDoc(r) {
  const p = pet(r.petId), o = owner(p.ownerId), v = staff(r.vetId), s = db.settings;
  return `<div class="doc"><div class="doc-head"><div><h2>${esc(s.clinica)}</h2><p class="small muted">${esc(s.direccion)} · ${esc(s.telefono)}</p></div><div class="right"><b>RECETA MÉDICA</b><p class="small">N.º ${r.numero}<br>${fdate(r.fecha)}</p></div></div>
    <div class="grid g2" style="gap:6px 16px"><div><span class="muted small">Paciente</span><br><b>${esc(p.nombre)}</b> · ${p.especie} ${esc(p.raza)} · ${p.peso} kg</div><div><span class="muted small">Propietario</span><br><b>${esc(o.nombre)}</b> · ${esc(o.telefono)}</div></div>
    <table class="mt"><thead><tr><th>Medicamento</th><th>Dosis</th><th>Frecuencia</th><th>Duración</th></tr></thead><tbody>${r.items.map(i => `<tr><td><b>${esc(i.medicamento)}</b></td><td>${esc(i.dosis)}</td><td>${esc(i.frecuencia)}</td><td>${esc(i.duracion)}</td></tr>`).join('')}</tbody></table>
    ${r.indicaciones ? `<p class="mt"><b>Indicaciones:</b> ${esc(r.indicaciones)}</p>` : ''}
    <div class="sign">${esc(v?.nombre)}<br>${esc(v?.especialidad || '')}</div></div>`;
}
function rxText(r) {
  const p = pet(r.petId), v = staff(r.vetId);
  return `RECETA N.º ${r.numero} — ${db.settings.clinica}\nPaciente: ${p.nombre}\nFecha: ${fdate(r.fecha)}\n\n${r.items.map(i => `• ${i.medicamento}: ${i.dosis}, ${i.frecuencia}, por ${i.duracion}`).join('\n')}\n\n${r.indicaciones ? `Indicaciones: ${r.indicaciones}\n` : ''}${v?.nombre}`;
}
function viewRx(id) {
  const r = db.prescriptions.find(x => x.id === id), o = owner(pet(r.petId).ownerId);
  openModal(`Receta #${r.numero}`, `${rxDoc(r)}<div class="form-actions mt"><span class="muted small grow">Enviar al cliente:</span>${sendButtons(o, `Receta médica #${r.numero}`, rxText(r), `rx-${r.id}`, 'Receta')}<button class="btn primary" data-act="printRx" data-id="${r.id}">${icon('printer')} Imprimir</button></div>`, { wide: true, noFocus: true });
}

/* ---------- Hospedaje ---------- */
VIEWS.hospedaje = () => {
  const T = today();
  const types = ['Todos', 'Canil', 'Habitación', 'Suite', 'Gatera'];
  const rooms = db.rooms.filter(r => ui.roomFilter === 'Todos' || r.tipo === ui.roomFilter);
  const count = e => db.rooms.filter(r => r.estado === e).length;
  const reservas = db.stays.filter(s => s.estado === 'reservada').sort((a, b) => a.entrada.localeCompare(b.entrada));
  const salidasHoy = db.stays.filter(s => s.estado === 'activa' && s.salidaPrevista <= T);
  const edit = canEdit('hospedaje');
  return `<div class="grid g4">
      ${[['libre', 'Libres'], ['ocupada', 'Ocupadas'], ['limpieza', 'En limpieza'], ['mantenimiento', 'Mantenimiento']].map(([e, l]) => `<div class="card kpi"><span class="lbl"><span class="dot ${e}"></span>${l}</span><div class="val">${count(e)}</div></div>`).join('')}
    </div>
    <div class="page-head mt"><div class="chips">${types.map(t => `<button class="chip ${ui.roomFilter === t ? 'active' : ''}" data-act="roomFilter" data-v="${t}">${t}</button>`).join('')}</div>
      ${edit ? `<div class="row"><button class="btn" data-act="newReservation">${icon('calendar')} Nueva reserva</button><button class="btn primary" data-act="checkin">${icon('plus')} Check-in</button></div>` : ''}</div>
    ${salidasHoy.length ? `<div class="callout warn" style="margin-bottom:14px">${icon('alert')}<div><b>Salidas programadas para hoy o atrasadas:</b> ${salidasHoy.map(s => `${esc(pet(s.petId).nombre)} (${room(s.roomId).nombre})`).join(', ')}</div></div>` : ''}
    <div class="rooms">${rooms.map(r => {
      const s = db.stays.find(x => x.roomId === r.id && x.estado === 'activa');
      const res = db.stays.find(x => x.roomId === r.id && x.estado === 'reservada' && x.entrada === T);
      const p = s && pet(s.petId);
      return `<button class="room ${r.estado} ${res ? 'reservada-hoy' : ''}" data-act="roomClick" data-id="${r.id}">
        <div class="row between"><span class="rid">${r.id}</span><span class="badge">${money(r.precio)}/noche</span></div>
        <div class="rtype">${r.nombre} · ${r.tipo}</div>
        ${p ? `<div class="pet">${esc(p.nombre)} ${p.alertas.length ? `<span style="color:var(--danger)" title="${esc(p.alertas.join(', '))}">${icon('alert')}</span>` : ''}</div><div class="small muted">${esc(owner(p.ownerId).nombre)}<br>${fdateShort(s.entrada)} → ${fdateShort(s.salidaPrevista)}</div>`
          : `<div class="pet" style="text-transform:capitalize;color:var(--muted);font-weight:500">${r.estado === 'libre' ? 'Disponible' : r.estado}</div>${res ? `<div class="small" style="color:var(--info)">Reserva hoy: ${esc(pet(res.petId).nombre)}</div>` : ''}`}
      </button>`;
    }).join('')}</div>
    <div class="status-legend mt"><span><span class="dot libre"></span>Libre</span><span><span class="dot ocupada"></span>Ocupada</span><span><span class="dot limpieza"></span>En limpieza</span><span><span class="dot mantenimiento"></span>Mantenimiento</span></div>
    <div class="card mt"><div class="card-h"><h2>Reservas próximas</h2><span class="muted small">Verificación automática de requisitos sanitarios</span></div>
      <div class="card-b flush table-wrap"><table><thead><tr><th>Mascota</th><th>Espacio</th><th>Ingreso</th><th>Salida</th><th>Requisitos</th><th></th></tr></thead><tbody>
      ${reservas.map(s => { const p = pet(s.petId), chk = checkRequirements(p.id, s.salidaPrevista); return `<tr><td><b>${esc(p.nombre)}</b><span class="sub">${esc(owner(p.ownerId).nombre)}</span></td><td>${room(s.roomId).nombre}</td><td>${fdate(s.entrada)}</td><td>${fdate(s.salidaPrevista)}</td><td>${chk.ok ? '<span class="badge ok">Al día</span>' : `<span class="badge danger">Falta: ${chk.faltan.join(', ')}</span>`}</td><td class="right nowrap">${edit ? `<button class="btn sm primary" data-act="checkin" data-stay="${s.id}">Check-in</button> <button class="btn sm danger" data-act="cancelReservation" data-id="${s.id}">Cancelar</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Sin reservas</td></tr>'}
      </tbody></table></div></div>`;
};
function reservationForm() {
  openModal('Nueva reserva de hospedaje', `<form data-form="reservation" class="form-grid">
    ${field('Mascota', `<select name="petId" required data-live="req">${petOptions()}</select>`, 'full')}
    ${field('Espacio', `<select name="roomId">${db.rooms.filter(r => r.estado !== 'mantenimiento').map(r => opt(r.id, `${r.id} · ${r.tipo} (${money(r.precio)}/noche)`)).join('')}</select>`, 'full')}
    ${field('Fecha de ingreso', `<input type="date" name="entrada" required min="${today()}" value="${addDays(1)}" data-live="req">`)}
    ${field('Fecha de salida', `<input type="date" name="salida" required min="${today()}" value="${addDays(4)}" data-live="req">`)}
    <div class="full" id="req-box"></div>
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Confirmar reserva</button></div>
  </form>`);
  liveReq($('#modal-root form'));
}
function liveReq(form) {
  const box = $('#req-box', form);
  if (!box) return;
  const petId = form.querySelector('[name=petId]:not([disabled])')?.value, hasta = (form.elements.salida || form.elements.salidaPrevista).value;
  box.innerHTML = petId && hasta ? requirementsCallout(petId, hasta) : '';
}
function checkinForm(stayId, roomId) {
  const s = stayId ? db.stays.find(x => x.id === stayId) : null;
  const libres = db.rooms.filter(r => r.estado === 'libre');
  const selRoom = s ? (room(s.roomId).estado === 'libre' ? s.roomId : libres[0]?.id) : (roomId || libres[0]?.id);
  if (!libres.length) return toast('No hay espacios libres disponibles', 'error');
  openModal(s ? `Check-in de reserva · ${esc(pet(s.petId).nombre)}` : 'Check-in de mascota', `<form data-form="checkin" class="form-grid">
    <input type="hidden" name="stayId" value="${s?.id || ''}">
    ${field('Mascota', `<select name="petId" required data-live="req" ${s ? 'disabled' : ''}>${petOptions(s?.petId, p => !activeStayOf(p.id))}</select>${s ? `<input type="hidden" name="petId" value="${s.petId}">` : ''}`, 'full')}
    ${field('Espacio asignado', `<select name="roomId">${libres.map(r => opt(r.id, `${r.id} · ${r.tipo} (${money(r.precio)}/noche)`, selRoom)).join('')}</select>`)}
    ${field('Salida prevista', `<input type="date" name="salidaPrevista" required min="${today()}" value="${s?.salidaPrevista || addDays(3)}" data-live="req">`)}
    <div class="full" id="req-box"></div>
    <div class="field full"><label>Inventario de pertenencias</label><div class="checks">${PERTENENCIAS.map(x => `<label class="check"><input type="checkbox" name="pertenencias" value="${x}">${x}</label>`).join('')}</div></div>
    ${field('Otras pertenencias', `<input type="text" name="otras" placeholder="Ej. pelota roja, suéter azul">`, 'full')}
    ${field('Estado de salud al ingresar', `<select name="salud">${['Bueno', 'Regular', 'Requiere observación'].map(x => opt(x, x)).join('')}</select>`)}
    ${field('Peso al ingreso (kg)', `<input type="number" step="0.1" name="peso" value="${s ? pet(s.petId).peso : ''}">`)}
    ${field('Observaciones de ingreso', `<textarea name="obs" placeholder="Heridas, comportamiento, indicaciones del dueño, horarios de comida…"></textarea>`, 'full')}
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Registrar ingreso</button></div>
  </form>`);
  liveReq($('#modal-root form'));
}
function roomClick(id) {
  const r = room(id);
  const edit = canEdit('hospedaje');
  if (r.estado === 'ocupada') {
    const s = db.stays.find(x => x.roomId === id && x.estado === 'activa'), p = pet(s.petId), o = owner(p.ownerId);
    const nights = Math.max(1, daysBetween(s.entrada, today()));
    openModal(`${r.nombre} · ${esc(p.nombre)}`, `${p.alertas.length ? `<div class="row" style="margin-bottom:12px">${alertsHTML(p)}</div>` : ''}
      <dl class="kv"><dt>Mascota</dt><dd>${esc(p.nombre)} · ${p.especie} ${esc(p.raza)}</dd><dt>Propietario</dt><dd>${esc(o.nombre)} · ${esc(o.telefono)}</dd><dt>Contacto de emergencia</dt><dd>${esc(o.emergenciaNombre)} · ${esc(o.emergenciaTel)}</dd>
      <dt>Estancia</dt><dd>${fdate(s.entrada)} → ${fdate(s.salidaPrevista)} (${nights} noche${nights > 1 ? 's' : ''} hasta hoy)</dd><dt>Salud al ingreso</dt><dd>${esc(s.saludIngreso)} · ${s.pesoIngreso || '—'} kg</dd>
      <dt>Pertenencias</dt><dd>${[...s.pertenencias, s.otrasPertenencias].filter(Boolean).map(esc).join(', ') || '—'}</dd><dt>Observaciones</dt><dd>${esc(s.obsIngreso || '—')}</dd></dl>
      <div class="lbl mt">Últimos registros de bitácora</div>
      <div class="mt-s">${s.bitacora.slice(-3).reverse().map(b => `<div class="small"><b>${fdateShort(b.fecha)} ${b.hora}</b> · ${b.tipo}: ${esc(b.nota)}</div>`).join('') || '<span class="muted small">Sin registros</span>'}</div>
      <div class="form-actions mt"><button class="btn" data-act="goBitacora" data-id="${s.id}">${icon('clipboard')} Bitácora</button>${edit ? `<button class="btn primary" data-act="checkout" data-id="${s.id}">Check-out</button>` : ''}</div>`);
  } else {
    const actions = {
      libre: `${edit ? `<button class="btn" data-act="roomState" data-id="${id}" data-s="mantenimiento">Enviar a mantenimiento</button><button class="btn primary" data-act="checkin" data-room="${id}">Check-in en este espacio</button>` : ''}`,
      limpieza: `<button class="btn" data-act="roomState" data-id="${id}" data-s="mantenimiento">Enviar a mantenimiento</button><button class="btn primary" data-act="roomState" data-id="${id}" data-s="libre">${icon('check')} Limpieza terminada</button>`,
      mantenimiento: `<button class="btn primary" data-act="roomState" data-id="${id}" data-s="libre">${icon('check')} Finalizar mantenimiento</button>`,
    }[r.estado];
    const next = db.stays.filter(x => x.roomId === id && x.estado === 'reservada').sort((a, b) => a.entrada.localeCompare(b.entrada))[0];
    openModal(`${r.nombre} (${r.id})`, `<dl class="kv"><dt>Tipo</dt><dd>${r.tipo}</dd><dt>Tarifa</dt><dd>${money(r.precio)} por noche</dd><dt>Estado</dt><dd style="text-transform:capitalize"><span class="dot ${r.estado}"></span>${r.estado}</dd><dt>Próxima reserva</dt><dd>${next ? `${esc(pet(next.petId).nombre)} · ${fdate(next.entrada)}` : '—'}</dd></dl>
      <div class="form-actions mt">${(session.role === 'hotel' || edit) ? actions : ''}</div>`);
  }
}
function checkoutForm(stayId) {
  const s = db.stays.find(x => x.id === stayId), p = pet(s.petId), r = room(s.roomId);
  const nights = Math.max(1, daysBetween(s.entrada, today()));
  const items = [...s.pertenencias, s.otrasPertenencias].filter(Boolean);
  openModal(`Check-out · ${esc(p.nombre)}`, `<form data-form="checkout">
    <input type="hidden" name="stayId" value="${s.id}">
    <dl class="kv"><dt>Espacio</dt><dd>${r.nombre} · ${money(r.precio)}/noche</dd><dt>Estancia</dt><dd>${fdate(s.entrada)} → ${fdate(today())}</dd><dt>Noches</dt><dd>${nights}</dd><dt>Total hospedaje</dt><dd><b>${money(nights * r.precio)}</b></dd></dl>
    <div class="lbl mt">Servicios adicionales antes de la entrega</div>
    <div class="checks mt-s">${SERVICES.filter(x => x.area === 'Servicios').map((x, i) => `<label class="check"><input type="checkbox" name="extra" value="${i}">${x.nombre} (${money(x.precio)})</label>`).join('')}</div>
    <div class="lbl mt">Devolución de pertenencias</div>
    <div class="checks mt-s">${items.map(x => `<label class="check"><input type="checkbox" name="devuelto" value="${esc(x)}">${esc(x)}</label>`).join('') || '<span class="muted small">Sin pertenencias registradas</span>'}</div>
    <div class="form-grid mt">${field('Estado de salud a la salida', `<select name="salud">${['Bueno', 'Regular', 'Requiere atención veterinaria'].map(x => opt(x, x)).join('')}</select>`)}${field('Notas de entrega', `<input type="text" name="notas" placeholder="Opcional">`)}</div>
    <div class="callout info mt">${icon('card')}<div>Los cargos se agregan a la <b>cuenta unificada</b> de ${esc(owner(p.ownerId).nombre)} para cobrarse en Facturación. El espacio pasará a <b>limpieza</b>.</div></div>
    <div class="form-actions mt"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Confirmar salida</button></div>
  </form>`);
}

/* ---------- Bitácora ---------- */
VIEWS.bitacora = () => {
  const active = db.stays.filter(s => s.estado === 'activa');
  if (!active.length) return '<div class="card"><div class="empty">No hay mascotas hospedadas actualmente.</div></div>';
  if (!active.find(s => s.id === ui.bitStay)) ui.bitStay = active[0].id;
  const s = active.find(x => x.id === ui.bitStay), p = pet(s.petId), o = owner(p.ownerId);
  const T = today();
  const todayEntries = s.bitacora.filter(b => b.fecha === T);
  const cnt = t => todayEntries.filter(b => b.tipo === t).length;
  const byDay = {};
  s.bitacora.slice().sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).forEach(b => { (byDay[b.fecha] = byDay[b.fecha] || []).push(b); });
  const edit = canEdit('bitacora');
  return `<div class="chips" style="margin-bottom:16px">${active.map(x => `<button class="chip ${x.id === s.id ? 'active' : ''}" data-act="selStay" data-id="${x.id}">${esc(pet(x.petId).nombre)} · ${x.roomId}</button>`).join('')}</div>
    <div class="grid g-21">
      <div class="stack">
        <div class="card"><div class="card-b"><div class="row between"><div class="row"><span class="avatar lg">${p.nombre[0]}</span><div><h2 style="font-size:19px">${esc(p.nombre)}</h2><p class="muted">${room(s.roomId).nombre} · ${fdate(s.entrada)} → ${fdate(s.salidaPrevista)} · Dueño: ${esc(o.nombre)}</p></div></div>
          <button class="btn" data-act="stayReport" data-id="${s.id}">${icon('send')} Reporte al dueño</button></div>
          ${p.alertas.length ? `<div class="row mt">${alertsHTML(p)}</div>` : ''}
          ${s.obsIngreso ? `<div class="callout warn mt">${icon('alert')}<div><b>Indicaciones de ingreso:</b> ${esc(s.obsIngreso)}</div></div>` : ''}
        </div></div>
        <div class="card"><div class="card-h"><h2>Registro de la estancia</h2><span class="muted small">${s.bitacora.length} entradas</span></div><div class="card-b">
          ${Object.keys(byDay).length ? `<div class="timeline">${Object.entries(byDay).map(([d, list]) => `<div class="day-sep">${d === T ? 'Hoy' : fday(d)}</div>${list.map(b => `<div class="tl-item ${b.tipo}"><div class="row between"><b>${b.hora} · ${b.tipo}</b><span class="tl-date">${esc(staff(b.usuario)?.nombre || '')}</span></div><p>${esc(b.nota)}</p>${b.foto ? `<img class="tl-photo" src="${b.foto}" alt="Foto de ${esc(p.nombre)}">` : ''}</div>`).join('')}`).join('')}</div>` : '<div class="empty">Aún no hay registros</div>'}
        </div></div>
      </div>
      <div class="stack">
        <div class="card"><div class="card-h"><h2>Resumen de hoy</h2></div><div class="card-b">
          ${[['Alimentación', 'Comidas'], ['Paseo', 'Paseos'], ['Medicación', 'Medicaciones'], ['Comportamiento', 'Notas de conducta']].map(([t, l]) => `<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border)"><span>${l}</span><b>${cnt(t)}</b></div>`).join('')}
        </div></div>
        ${edit ? `<div class="card"><div class="card-h"><h2>Nuevo registro</h2></div><div class="card-b"><form data-form="bitacora" class="stack" style="--g:10px">
          <input type="hidden" name="stayId" value="${s.id}">
          <div class="form-grid">${field('Tipo', `<select name="tipo">${['Alimentación', 'Paseo', 'Medicación', 'Comportamiento', 'Higiene', 'Observación'].map(t => opt(t, t)).join('')}</select>`)}${field('Hora', `<input type="time" name="hora" value="${nowTime()}">`)}</div>
          <div class="field" data-when="tipo" data-values="Medicación"><label>Medicamento administrado (descuento de inventario)</label><div class="row"><select name="itemId" style="flex:1">${itemOptions('', i => i.categoria === 'Medicamento')}</select><input type="number" name="qty" value="1" min="0" style="width:80px"></div><label class="check mt-s"><input type="checkbox" name="propio" value="1"> Medicamento propio del dueño (no descontar)</label></div>
          ${field('Nota', `<textarea name="nota" required placeholder="¿Qué comió? ¿Cuánto duró el paseo? ¿Cómo se comportó?"></textarea>`)}
          ${field(`${icon('camera')} Foto (opcional)`, `<input type="file" name="foto" accept="image/*">`)}
          <button class="btn primary">Guardar en bitácora</button>
        </form></div></div>` : ''}
      </div>
    </div>`;
};
function stayReport(stayId) {
  const s = db.stays.find(x => x.id === stayId), p = pet(s.petId), o = owner(p.ownerId), T = today();
  const entries = s.bitacora.filter(b => b.fecha === T);
  const photos = entries.filter(b => b.foto);
  const msg = `Hola ${o.nombre.split(' ')[0]} 🐾 Reporte del día de ${p.nombre} (${fdate(T)}):\n${entries.map(b => `• ${b.hora} ${b.tipo}: ${b.nota}`).join('\n') || '• Día tranquilo, sin novedades.'}\n\n¡${p.nombre} la está pasando muy bien! — ${db.settings.clinica}`;
  openModal(`Reporte de estancia · ${esc(p.nombre)}`, `<p class="muted small">Vista previa del resumen diario que recibirá el dueño${photos.length ? ` (incluye ${photos.length} foto${photos.length > 1 ? 's' : ''} visibles en su portal)` : ''}.</p>
    <pre style="white-space:pre-wrap;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:12px;font-family:inherit;margin:12px 0">${esc(msg)}</pre>
    ${photos.length ? `<div class="row">${photos.map(b => `<img src="${b.foto}" alt="" style="width:90px;border-radius:8px">`).join('')}</div>` : ''}
    <div class="form-actions mt">${sendButtons(o, `Reporte de estancia de ${p.nombre}`, msg, `rep-${s.id}-${T}`, 'Reporte de estancia')}</div>`, { noFocus: true });
}
function resizeImage(file) {
  return new Promise(res => {
    if (!file || !file.size) return res('');
    const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onload = () => { const max = 360, k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.6)); }; img.onerror = () => res(''); img.src = rd.result; };
    rd.readAsDataURL(file);
  });
}

/* ---------- Clientes ---------- */
VIEWS.clientes = () => {
  const q = ui.cliSearch.toLowerCase();
  const list = db.owners.filter(o => !q || `${o.nombre} ${o.telefono} ${o.email} ${petsOf(o.id).map(p => p.nombre).join(' ')}`.toLowerCase().includes(q));
  const edit = canEdit('clientes');
  return `<div class="page-head"><div class="search" style="width:340px;max-width:100%">${icon('search')}<input type="search" placeholder="Buscar propietario, teléfono o mascota…" data-filter="cliSearch" value="${esc(ui.cliSearch)}"></div>
    ${edit ? `<div class="row"><button class="btn" data-act="newPet">${icon('plus')} Mascota</button><button class="btn primary" data-act="newOwner">${icon('plus')} Propietario</button></div>` : '<span class="badge">Solo lectura</span>'}</div>
    <div class="grid g4" style="margin-bottom:16px">
      <div class="card kpi"><span class="lbl">Propietarios</span><div class="val">${db.owners.length}</div></div>
      <div class="card kpi"><span class="lbl">Mascotas</span><div class="val">${db.pets.length}</div><div class="foot">${db.pets.filter(p => p.especie === 'Perro').length} perros · ${db.pets.filter(p => p.especie === 'Gato').length} gatos</div></div>
      <div class="card kpi"><span class="lbl">Con condiciones especiales</span><div class="val">${db.pets.filter(p => p.alertas.length).length}</div></div>
      <div class="card kpi"><span class="lbl">Saldo pendiente total</span><div class="val">${money(sum(db.charges, c => c.monto))}</div></div>
    </div>
    <div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>Propietario</th><th>Contacto</th><th>Mascotas</th><th>Saldo pendiente</th><th></th></tr></thead><tbody>
    ${list.map(o => { const ps = petsOf(o.id), bal = sum(openCharges(o.id), c => c.monto); return `<tr class="click" data-act="viewOwner" data-id="${o.id}"><td><div class="row"><span class="avatar">${initials(o.nombre)}</span><div><b>${esc(o.nombre)}</b><span class="sub">Cliente desde ${fdate(o.alta)}</span></div></div></td><td>${esc(o.telefono)}<span class="sub">${esc(o.email)}</span></td><td>${ps.map(p => `<span class="badge ${p.alertas.length ? 'danger' : 'primary'}" title="${esc(p.alertas.join(', '))}">${p.especie === 'Gato' ? '🐱' : '🐶'} ${esc(p.nombre)}</span>`).join(' ')}</td><td>${bal ? `<b>${money(bal)}</b>` : '<span class="muted">—</span>'}</td><td class="right">${icon('chevR')}</td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">Sin resultados</td></tr>'}
    </tbody></table></div></div>`;
};
function viewOwner(id) {
  const o = owner(id), ps = petsOf(id), inv = db.invoices.filter(f => f.ownerId === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const edit = canEdit('clientes');
  openModal(`${esc(o.nombre)}`, `<div class="grid g2">
      <div><div class="lbl" style="margin-bottom:6px">Datos de contacto</div><dl class="kv"><dt>Teléfono</dt><dd>${esc(o.telefono)}</dd><dt>Correo</dt><dd>${esc(o.email)}</dd><dt>Dirección</dt><dd>${esc(o.direccion)}</dd><dt>Documento</dt><dd>${esc(o.documento || '—')}</dd></dl></div>
      <div><div class="lbl" style="margin-bottom:6px">Emergencia y preferencias</div><dl class="kv"><dt>Contacto emerg.</dt><dd>${esc(o.emergenciaNombre)}</dd><dt>Tel. emergencia</dt><dd>${esc(o.emergenciaTel)}</dd><dt>Preferencias</dt><dd>${esc(o.preferencias || '—')}</dd></dl></div>
    </div>
    <div class="row between mt"><h3>Mascotas (${ps.length})</h3>${edit ? `<button class="btn sm" data-act="newPet" data-owner="${o.id}">${icon('plus')} Agregar mascota</button>` : ''}</div>
    <div class="grid g2 mt-s">${ps.map(p => { const v = vaccinesOf(p.id); const st = activeStayOf(p.id); return `<div class="pet-card"><div class="row between"><div class="row"><span class="avatar">${p.nombre[0]}</span><div><b>${esc(p.nombre)}</b><div class="small muted">${p.especie} · ${esc(p.raza)} · ${age(p.nacimiento)} · ${p.peso} kg</div></div></div>${edit ? `<button class="btn ghost icon-btn" data-act="editPet" data-id="${p.id}" aria-label="Editar">${icon('edit')}</button>` : ''}</div>
      ${p.alertas.length ? `<div class="row mt-s">${alertsHTML(p)}</div>` : ''}
      <div class="row mt-s">${v.map(x => `<span class="badge ${({ vencida: 'danger', 'por vencer': 'warn', vigente: 'ok' })[x.estado]}">${x.nombre}</span>`).join('')}${st ? `<span class="badge info">Hospedado · ${st.roomId}</span>` : ''}</div></div>`; }).join('') || '<div class="muted">Sin mascotas</div>'}</div>
    <h3 class="mt">Historial de pagos</h3>
    <div class="table-wrap mt-s"><table><thead><tr><th>Factura</th><th>Fecha</th><th>Método</th><th class="right">Total</th></tr></thead><tbody>${inv.slice(0, 8).map(f => `<tr class="click" data-act="viewInvoice" data-id="${f.id}"><td>#${f.numero}</td><td>${fdate(f.fecha)}</td><td>${f.pagos.map(x => x.metodo).join(', ')}</td><td class="right">${money(f.total)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sin pagos registrados</td></tr>'}</tbody></table></div>
    ${sum(openCharges(id), c => c.monto) ? `<div class="callout warn mt">${icon('card')}<div>Cuenta abierta con saldo pendiente de <b>${money(sum(openCharges(id), c => c.monto))}</b>.</div></div>` : ''}
    <div class="form-actions mt">${edit ? `<button class="btn" data-act="editOwner" data-id="${o.id}">${icon('edit')} Editar datos</button>` : ''}</div>`, { wide: true, noFocus: true });
}
function ownerForm(o = {}) {
  openModal(o.id ? 'Editar propietario' : 'Nuevo propietario', `<form data-form="owner" class="form-grid">
    <input type="hidden" name="id" value="${o.id || ''}">
    ${field('Nombre completo', `<input type="text" name="nombre" required value="${esc(o.nombre || '')}">`, 'full')}
    ${field('Teléfono / WhatsApp', `<input type="tel" name="telefono" required value="${esc(o.telefono || '')}" placeholder="+1 555 000 0000">`)}
    ${field('Correo electrónico', `<input type="email" name="email" value="${esc(o.email || '')}">`)}
    ${field('Dirección', `<input type="text" name="direccion" value="${esc(o.direccion || '')}">`)}
    ${field('Documento / RNC', `<input type="text" name="documento" value="${esc(o.documento || '')}">`)}
    ${field('Contacto de emergencia', `<input type="text" name="emergenciaNombre" value="${esc(o.emergenciaNombre || '')}">`)}
    ${field('Teléfono de emergencia', `<input type="tel" name="emergenciaTel" value="${esc(o.emergenciaTel || '')}">`)}
    ${field('Preferencias', `<input type="text" name="preferencias" value="${esc(o.preferencias || '')}" placeholder="Canal de contacto, horarios, facturación…">`, 'full')}
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar</button></div>
  </form>`);
}
const ALERT_PRESETS = ['Mascota agresiva con otros perros', 'Dieta especial sin gluten', 'Muerde al manipularlo', 'Ansiedad por separación', 'Escapista', 'Diabético', 'Epiléptico'];
function petForm(p = {}, ownerId) {
  openModal(p.id ? `Editar ficha · ${esc(p.nombre)}` : 'Nueva mascota', `<form data-form="pet" class="form-grid">
    <input type="hidden" name="id" value="${p.id || ''}">
    ${session.role === 'cliente'
      ? `<input type="hidden" name="ownerId" value="${esc(session.userId)}">`
      : field('Propietario', `<select name="ownerId">${db.owners.map(o => opt(o.id, o.nombre, p.ownerId || ownerId)).join('')}</select>`, 'full')}
    ${field('Nombre', `<input type="text" name="nombre" required value="${esc(p.nombre || '')}">`)}
    ${field('Especie', `<select name="especie">${['Perro', 'Gato', 'Otro'].map(x => opt(x, x, p.especie)).join('')}</select>`)}
    ${field('Raza', `<input type="text" name="raza" value="${esc(p.raza || '')}">`)}
    ${field('Sexo', `<select name="sexo">${['Macho', 'Hembra'].map(x => opt(x, x, p.sexo)).join('')}</select>`)}
    ${field('Fecha de nacimiento', `<input type="date" name="nacimiento" max="${today()}" value="${p.nacimiento || ''}" required>`)}
    ${field('Peso (kg)', `<input type="number" step="0.1" name="peso" value="${p.peso || ''}">`)}
    ${field('Alergias', `<input type="text" name="alergias" value="${esc(p.alergias || '')}">`, 'full')}
    <div class="field full"><label>Alertas de condiciones especiales</label><div class="checks">${ALERT_PRESETS.map(a => `<label class="check"><input type="checkbox" name="alertas" value="${esc(a)}" ${(p.alertas || []).includes(a) ? 'checked' : ''}>${a}</label>`).join('')}</div></div>
    ${field('Otras alertas (separadas por coma)', `<input type="text" name="otrasAlertas" value="${esc((p.alertas || []).filter(a => !ALERT_PRESETS.includes(a)).join(', '))}">`, 'full')}
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar ficha</button></div>
  </form>`);
}

/* ---------- Inventario ---------- */
VIEWS.inventario = () => {
  const cats = ['Todos', 'Medicamento', 'Vacuna', 'Alimento', 'Insumo', 'Accesorio'];
  const q = ui.invSearch.toLowerCase();
  const list = db.inventory.filter(i => (ui.invCat === 'Todos' || i.categoria === ui.invCat) && (!q || i.nombre.toLowerCase().includes(q)));
  const low = db.inventory.filter(i => i.stock <= i.minimo);
  const exp = db.inventory.filter(i => i.vence && daysBetween(today(), i.vence) <= 30);
  const edit = session.role === 'admin';
  const value = sum(db.inventory, i => i.stock * i.precio);
  return `<div class="grid g4">
      <div class="card kpi"><span class="lbl">Productos</span><div class="val">${db.inventory.length}</div><div class="foot">Valor en stock: ${money(value)}</div></div>
      <div class="card kpi"><span class="lbl">${icon('alert')} Bajo stock</span><div class="val" style="color:var(--danger)">${low.length}</div><div class="foot">${low.map(i => esc(i.nombre.split(' ').slice(0, 2).join(' '))).join(', ') || '—'}</div></div>
      <div class="card kpi"><span class="lbl">Vencidos / por vencer (30 d)</span><div class="val" style="color:var(--warn)">${exp.length}</div><div class="foot">${exp.map(i => esc(i.nombre.split(' ').slice(0, 2).join(' '))).join(', ') || '—'}</div></div>
      <div class="card kpi"><span class="lbl">Movimientos registrados</span><div class="val">${db.movements.length}</div><div class="foot">Trazabilidad de medicación</div></div>
    </div>
    <div class="tabs mt"><button class="tab ${ui.invTab === 'stock' ? 'active' : ''}" data-act="invTab" data-v="stock">Control de stock</button><button class="tab ${ui.invTab === 'mov' ? 'active' : ''}" data-act="invTab" data-v="mov">Trazabilidad / movimientos</button></div>
    ${ui.invTab === 'stock' ? `<div class="page-head"><div class="row"><div class="search" style="width:260px;max-width:100%">${icon('search')}<input type="search" placeholder="Buscar producto…" data-filter="invSearch" value="${esc(ui.invSearch)}"></div><div class="chips">${cats.map(c => `<button class="chip ${ui.invCat === c ? 'active' : ''}" data-act="invCat" data-v="${c}">${c}</button>`).join('')}</div></div>
      ${edit ? `<button class="btn primary" data-act="newItem">${icon('plus')} Nuevo producto</button>` : '<span class="badge">Solo lectura</span>'}</div>
      <div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Lote</th><th>Stock</th><th>Vencimiento</th><th>Precio</th><th>Estado</th><th></th></tr></thead><tbody>
      ${list.map(i => `<tr><td><b>${esc(i.nombre)}</b></td><td>${i.categoria}</td><td class="muted">${esc(i.lote)}</td><td class="nowrap">${i.stock} ${i.unidad}<div class="stockbar"><span class="${i.stock <= i.minimo ? 'low' : ''}" style="width:${Math.min(100, i.stock / (i.minimo * 3) * 100)}%"></span></div><span class="sub">mín. ${i.minimo}</span></td><td class="nowrap">${i.vence ? fdate(i.vence) : '—'}</td><td>${money(i.precio)}</td><td>${stockBadges(i)}</td><td class="right nowrap">${edit ? `<button class="btn sm" data-act="stockIn" data-id="${i.id}">+ Entrada</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Sin productos</td></tr>'}
      </tbody></table></div></div>`
    : `<div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Motivo / destino</th></tr></thead><tbody>
      ${db.movements.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).map(m => `<tr><td class="nowrap">${fdate(m.fecha)}</td><td>${esc(item(m.itemId)?.nombre || '—')}</td><td><span class="badge ${m.tipo === 'Entrada' ? 'ok' : 'warn'}">${m.tipo}</span></td><td>${m.tipo === 'Entrada' ? '+' : '−'}${m.cantidad}</td><td>${esc(m.motivo)}</td></tr>`).join('')}
      </tbody></table></div></div>`}`;
};
function itemForm() {
  openModal('Nuevo producto', `<form data-form="item" class="form-grid">
    ${field('Nombre', `<input type="text" name="nombre" required>`, 'full')}
    ${field('Categoría', `<select name="categoria">${['Medicamento', 'Vacuna', 'Alimento', 'Insumo', 'Accesorio'].map(c => opt(c, c)).join('')}</select>`)}
    <div class="field" data-when="categoria" data-values="Vacuna"><label>Vacuna (nombre para el historial)</label><input type="text" name="vacuna" placeholder="Ej. Leucemia Felina"></div>
    ${field('Unidad', `<input type="text" name="unidad" value="unidades">`)}
    ${field('Stock inicial', `<input type="number" name="stock" min="0" value="0" required>`)}
    ${field('Stock mínimo', `<input type="number" name="minimo" min="0" value="5" required>`)}
    ${field('Precio de venta', `<input type="number" step="0.01" name="precio" min="0" value="0">`)}
    ${field('Lote', `<input type="text" name="lote">`)}
    ${field('Fecha de vencimiento', `<input type="date" name="vence">`)}
    <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar producto</button></div>
  </form>`);
}

/* ---------- Facturación ---------- */
VIEWS.facturacion = () => {
  const tabs = `<div class="tabs"><button class="tab ${ui.factTab === 'cuentas' ? 'active' : ''}" data-act="factTab" data-v="cuentas">Cuentas abiertas / POS</button><button class="tab ${ui.factTab === 'facturas' ? 'active' : ''}" data-act="factTab" data-v="facturas">Comprobantes emitidos</button></div>`;
  if (ui.factTab === 'facturas') {
    const list = db.invoices.slice().sort((a, b) => b.numero - a.numero);
    return `${tabs}<div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>Comprobante</th><th>Forma de pago</th><th class="right">Total</th></tr></thead><tbody>
      ${list.slice(0, 80).map(f => `<tr class="click" data-act="viewInvoice" data-id="${f.id}"><td><b>#${f.numero}</b></td><td class="nowrap">${fdate(f.fecha)}</td><td>${esc(owner(f.ownerId)?.nombre)}</td><td>${esc(f.comprobante)}</td><td>${f.pagos.map(p => p.metodo).join(' + ')}</td><td class="right"><b>${money(f.total)}</b></td></tr>`).join('')}
    </tbody></table></div></div>`;
  }
  if (!db.owners.length) return `${tabs}<div class="card"><div class="empty">Aún no hay clientes registrados.</div></div>`;
  const withCharges = db.owners.filter(o => openCharges(o.id).length);
  if (!ui.factOwner || !owner(ui.factOwner)) ui.factOwner = withCharges[0]?.id || db.owners[0].id;
  const o = owner(ui.factOwner), ch = openCharges(o.id);
  const sub = sum(ch, c => c.monto), tax = sub * db.settings.impuesto / 100;
  return `${tabs}<div class="grid g-side">
    <div class="card"><div class="card-h"><h2>Cuentas</h2></div>
      <div class="card-b" style="padding:12px"><select data-act-change="factOwner">${db.owners.map(x => opt(x.id, x.nombre, o.id)).join('')}</select></div>
      <div class="list" style="border-top:1px solid var(--border)">${withCharges.map(x => `<button class="list-item ${x.id === o.id ? 'active' : ''}" data-act="selFactOwner" data-id="${x.id}"><span class="avatar">${initials(x.nombre)}</span><span class="meta"><b>${esc(x.nombre)}</b><span>${openCharges(x.id).length} cargo(s)</span></span><b>${money(sum(openCharges(x.id), c => c.monto))}</b></button>`).join('') || '<div class="empty">No hay cuentas abiertas</div>'}</div></div>
    <div class="stack">
      <div class="card"><div class="card-h"><div><h2>Cuenta unificada · ${esc(o.nombre)}</h2><p class="muted small">Servicios médicos, estancias de hotel, farmacia y servicios adicionales en una sola cuenta</p></div></div>
        <div class="card-b flush table-wrap"><table><thead><tr><th>Fecha</th><th>Área</th><th>Descripción</th><th class="right">Monto</th><th></th></tr></thead><tbody>
        ${ch.map(c => `<tr><td class="nowrap">${fdate(c.fecha)}</td><td><span class="badge" style="color:${AREA_COLORS[c.area]};border-color:currentColor">${c.area}</span></td><td>${esc(c.descripcion)}</td><td class="right">${money(c.monto)}</td><td class="right"><button class="btn ghost icon-btn" data-act="rmCharge" data-id="${c.id}" aria-label="Quitar">${icon('trash')}</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Sin cargos pendientes. Agregue servicios o productos abajo.</td></tr>'}
        </tbody></table></div>
        <div class="card-b" style="border-top:1px solid var(--border)"><div class="row between"><div class="muted small">Subtotal ${money(sub)} · Impuesto (${db.settings.impuesto}%) ${money(tax)}</div><div class="row"><b style="font-size:18px">${money(sub + tax)}</b><button class="btn primary" data-act="payForm" ${ch.length ? '' : 'disabled'}>${icon('dollar')} Cobrar y facturar</button></div></div></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h2>Agregar servicio</h2></div><div class="card-b"><form data-form="addService" class="row">
          <select name="svc" style="flex:1">${SERVICES.map((s, i) => opt(i, `${s.nombre} — ${money(s.precio)}`)).join('')}</select><button class="btn">${icon('plus')} Agregar</button></form>
          <form data-form="addOther" class="row mt"><input type="text" name="desc" placeholder="Otro concepto" required style="flex:2"><input type="number" step="0.01" name="monto" placeholder="Monto" required style="flex:1"><button class="btn">${icon('plus')}</button></form></div></div>
        <div class="card"><div class="card-h"><h2>Vender producto</h2></div><div class="card-b"><form data-form="addProduct" class="row">
          <select name="itemId" required style="flex:1">${db.inventory.filter(i => ['Alimento', 'Accesorio', 'Medicamento'].includes(i.categoria)).map(i => opt(i.id, `${i.nombre} — ${money(i.precio)} (${i.stock})`)).join('')}</select><input type="number" name="qty" value="1" min="1" style="width:70px"><button class="btn">${icon('plus')}</button></form>
          <p class="small muted mt-s">Se descuenta automáticamente del inventario.</p></div></div>
      </div>
    </div>
  </div>`;
};
function payForm() {
  const o = owner(ui.factOwner), ch = openCharges(o.id);
  const sub = sum(ch, c => c.monto), total = +(sub * (1 + db.settings.impuesto / 100)).toFixed(2);
  const methods = ['Efectivo', 'Tarjeta', 'Transferencia', 'Pago en línea'];
  const row = (m, v) => `<div class="row pay-row" style="margin-bottom:8px"><select name="metodo" style="flex:1">${methods.map(x => opt(x, x, m)).join('')}</select><input type="number" step="0.01" name="monto" value="${v}" style="width:140px" data-live="pay"><button type="button" class="btn ghost icon-btn" data-act="rmPayRow">${icon('trash')}</button></div>`;
  openModal(`Cobrar · ${esc(o.nombre)}`, `<form data-form="pay" data-total="${total}">
    <div class="row between"><span class="muted">Total a cobrar</span><b style="font-size:22px">${money(total)}</b></div>
    <div class="form-grid mt">${field('Tipo de comprobante', `<select name="comprobante">${['Consumidor final', 'Crédito fiscal', 'Gubernamental'].map(x => opt(x, x)).join('')}</select>`)}${field('Documento / RNC del cliente', `<input type="text" name="documento" value="${esc(o.documento || '')}">`)}</div>
    <div class="lbl mt">Formas de pago (puede dividir el pago)</div>
    <div id="pay-rows" class="mt-s">${row('Efectivo', total)}</div>
    <button type="button" class="btn sm" data-act="addPayRow">${icon('plus')} Agregar forma de pago</button>
    <div id="pay-status" class="mt"></div>
    <div class="form-actions mt"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Registrar pago y emitir factura</button></div>
  </form>`);
  window._payRow = row;
  updatePayStatus($('#modal-root form'));
}
function updatePayStatus(form) {
  const total = +form.dataset.total;
  const paid = sum($$('[name=monto]', form), i => +i.value || 0);
  const diff = +(paid - total).toFixed(2);
  const hasCash = $$('[name=metodo]', form).some(s => s.value === 'Efectivo');
  $('#pay-status', form).innerHTML = diff < 0 ? `<div class="callout danger">${icon('alert')}<div>Faltan <b>${money(-diff)}</b> por cubrir.</div></div>` : diff > 0 ? (hasCash ? `<div class="callout ok">${icon('check')}<div>Cambio a devolver: <b>${money(diff)}</b></div></div>` : `<div class="callout warn">${icon('alert')}<div>El monto excede el total en ${money(diff)}.</div></div>`) : `<div class="callout ok">${icon('check')}<div>Pago completo.</div></div>`;
}
function invoiceDoc(f) {
  const o = owner(f.ownerId), s = db.settings;
  return `<div class="doc"><div class="doc-head"><div><h2>${esc(s.clinica)}</h2><p class="small muted">${esc(s.direccion)} · Tel. ${esc(s.telefono)}<br>RNC: ${esc(s.rnc)}</p></div><div class="right"><b>FACTURA</b><p class="small">N.º ${String(f.numero).padStart(8, '0')}<br>${fdate(f.fecha)}<br>${esc(f.comprobante)}</p></div></div>
    <p><span class="muted small">Cliente:</span> <b>${esc(o?.nombre)}</b>${f.documento ? ` · Doc. ${esc(f.documento)}` : ''}</p>
    <table class="mt"><thead><tr><th>Área</th><th>Descripción</th><th class="right">Monto</th></tr></thead><tbody>${f.items.map(i => `<tr><td>${i.area}</td><td>${esc(i.descripcion)}</td><td class="right">${money(i.monto)}</td></tr>`).join('')}</tbody></table>
    <div class="totals"><div><span>Subtotal</span><span>${money(f.subtotal)}</span></div><div><span>Impuesto (${s.impuesto}%)</span><span>${money(f.impuesto)}</span></div><div class="grand"><span>Total</span><span>${money(f.total)}</span></div>
    ${f.pagos.map(p => `<div class="small muted"><span>${p.metodo}</span><span>${money(p.monto)}</span></div>`).join('')}${f.cambio ? `<div class="small muted"><span>Cambio</span><span>${money(f.cambio)}</span></div>` : ''}</div>
    <p class="small muted mt">Gracias por confiar en nosotros el cuidado de su mascota.</p></div>`;
}
function viewInvoice(id) {
  const f = db.invoices.find(x => x.id === id), o = owner(f.ownerId);
  const msg = `Hola ${o.nombre.split(' ')[0]}, adjuntamos el detalle de su factura N.º ${f.numero} por ${money(f.total)} — ${db.settings.clinica}. ¡Gracias por su pago!`;
  openModal(`Factura #${f.numero}`, `${invoiceDoc(f)}<div class="form-actions mt"><span class="grow"></span>${sendButtons(o, `Factura #${f.numero}`, msg, `fac-${f.id}`, 'Factura')}<button class="btn primary" data-act="printInvoice" data-id="${f.id}">${icon('printer')} Imprimir</button></div>`, { wide: true, noFocus: true });
}

/* ---------- Comunicación ---------- */
VIEWS.comunicacion = () => {
  const rem = pendingReminders();
  const pend = rem.filter(r => !r.enviado), sent = rem.filter(r => r.enviado);
  const a = db.settings.auto;
  const prio = { alta: 'danger', media: 'warn', baja: 'info' };
  return `<div class="grid g-21">
    <div class="stack">
      <div class="tabs" style="margin-bottom:0"><button class="tab ${ui.comTab === 'pendientes' ? 'active' : ''}" data-act="comTab" data-v="pendientes">Recordatorios pendientes (${pend.length})</button><button class="tab ${ui.comTab === 'historial' ? 'active' : ''}" data-act="comTab" data-v="historial">Historial de envíos (${db.notifications.length})</button></div>
      ${ui.comTab === 'pendientes' ? `<div class="card"><div class="card-b flush">${pend.length ? pend.map(r => { const o = owner(r.ownerId), p = pet(r.petId); return `<div style="padding:14px 18px;border-bottom:1px solid var(--border)"><div class="row between"><div><span class="badge ${prio[r.prioridad]}">${r.tipo}</span> <b>${esc(p.nombre)}</b> · ${esc(o.nombre)}<div class="small muted">${r.detalle}</div></div>${sendButtons(o, `${r.tipo} — ${p.nombre}`, r.mensaje, r.key, r.tipo)}</div><p class="small mt-s" style="background:var(--surface-2);padding:8px 10px;border-radius:8px">${esc(r.mensaje)}</p></div>`; }).join('') : '<div class="empty">No hay recordatorios pendientes 🎉</div>'}</div></div>
        ${sent.length ? `<p class="small muted">${sent.length} recordatorio(s) ya enviado(s) en este periodo.</p>` : ''}`
    : `<div class="card"><div class="card-b flush table-wrap"><table><thead><tr><th>Fecha</th><th>Canal</th><th>Destinatario</th><th>Tipo</th><th>Mensaje</th></tr></thead><tbody>${db.notifications.slice().reverse().map(n => `<tr><td class="nowrap">${fdate(n.fecha)} ${n.hora}</td><td><span class="badge ${n.canal === 'WhatsApp' ? 'ok' : 'info'}">${n.canal}</span></td><td>${esc(owner(n.ownerId)?.nombre)}</td><td>${esc(n.tipo)}</td><td class="small">${esc(n.mensaje.slice(0, 90))}${n.mensaje.length > 90 ? '…' : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Aún no se han enviado mensajes</td></tr>'}</tbody></table></div></div>`}
    </div>
    <div class="stack">
      <div class="card"><div class="card-h"><h2>Envíos automáticos</h2></div><div class="card-b">
        <p class="small muted" style="margin-bottom:10px">Canales activos para recordatorios de vacunas, desparasitaciones, citas y reservas.</p>
        ${[['whatsapp', 'WhatsApp'], ['sms', 'SMS'], ['email', 'Correo electrónico']].map(([k, l]) => `<label class="row between" style="padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer"><span>${l}</span><input type="checkbox" data-act-change="toggleAuto" data-k="${k}" ${a[k] ? 'checked' : ''} style="accent-color:var(--primary);width:18px;height:18px"></label>`).join('')}
        <div class="callout info mt">${icon('bell')}<div class="small">Reglas: vacunas y desparasitaciones 15 días antes del vencimiento, citas 24 h antes y reservas de hospedaje 3 días antes del ingreso.</div></div>
      </div></div>
      <div class="card"><div class="card-h"><h2>Reportes de estancia</h2></div><div class="card-b flush">
        ${db.stays.filter(s => s.estado === 'activa').map(s => `<div class="list-item" style="cursor:default"><span class="avatar">${pet(s.petId).nombre[0]}</span><span class="meta"><b>${esc(pet(s.petId).nombre)}</b><span>${esc(owner(pet(s.petId).ownerId).nombre)} · ${s.roomId}</span></span><button class="btn sm" data-act="stayReport" data-id="${s.id}">${icon('send')} Enviar</button></div>`).join('') || '<div class="empty">Sin huéspedes</div>'}
      </div></div>
    </div>
  </div>`;
};

/* ---------- Configuración ---------- */
VIEWS.config = () => {
  const roles = ['admin', 'vet', 'hotel', 'recep'];
  const mods = NAV.filter(n => n.id !== 'portal');
  const cell = (n, r) => n.roles.includes(r) ? ((r === 'admin' || (EDIT[r] || []).includes(n.id)) ? '<span class="badge ok">Total</span>' : '<span class="badge info">Lectura</span>') : '<span class="muted">—</span>';
  const s = db.settings;
  if (ui.users === undefined) { ui.users = null; api('users').then(r => { ui.users = r.users; render(); }).catch(e => { ui.users = []; toast(e.message, 'error'); render(); }); }
  const usersCard = `<div class="card" style="margin-bottom:16px"><div class="card-h"><div><h2>Usuarios del sistema</h2><p class="muted small">Cuentas de acceso del personal y del portal de clientes. Las contraseñas se guardan cifradas.</p></div><button class="btn primary" data-act="newUser">${icon('plus')} Nuevo usuario</button></div>
    <div class="card-b flush table-wrap">${ui.users === null ? '<div class="empty">Cargando usuarios…</div>' : `<table><thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Último acceso</th><th>Estado</th><th></th></tr></thead><tbody>
    ${ui.users.map(x => `<tr><td><b>${esc(x.username)}</b></td><td>${esc(x.nombre || '—')}</td><td><span class="badge primary">${ROLES[x.rol]?.label || x.rol}</span></td><td class="nowrap small">${x.ultimo_acceso ? esc(x.ultimo_acceso.slice(0, 16)) : '<span class="muted">Nunca</span>'}</td><td>${x.activo ? '<span class="badge ok">Activo</span>' : (!x.ultimo_acceso && x.rol !== 'cliente' ? '<span class="badge warn">Pendiente de aprobación</span>' : '<span class="badge danger">Desactivado</span>')}</td>
      <td class="right nowrap"><button class="btn sm" data-act="resetPwd" data-id="${x.id}" data-u="${esc(x.username)}">Restablecer contraseña</button> <button class="btn sm ${x.activo ? 'danger' : 'primary'}" data-act="toggleUser" data-id="${x.id}" data-on="${x.activo ? 0 : 1}">${x.activo ? 'Desactivar' : (!x.ultimo_acceso && x.rol !== 'cliente' ? 'Aprobar' : 'Activar')}</button></td></tr>`).join('')}
    </tbody></table>`}</div></div>`;
  return `${usersCard}<div class="card"><div class="card-h"><div><h2>Matriz de roles y permisos</h2><p class="muted small">Permisos recomendados por tipo de usuario</p></div></div>
      <div class="card-b flush table-wrap"><table><thead><tr><th>Módulo</th>${roles.map(r => `<th>${ROLES[r].label}</th>`).join('')}</tr></thead><tbody>
      ${mods.map(n => `<tr><td><div class="row">${icon(n.icon)}<b>${n.label}</b></div></td>${roles.map(r => `<td>${cell(n, r)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></div>
    <div class="grid g2 mt">
      <div class="card"><div class="card-h"><h2>Personal</h2></div><div class="card-b flush"><table><tbody>${db.staff.map(u => `<tr><td><div class="row"><span class="avatar">${initials(u.nombre)}</span><div><b>${esc(u.nombre)}</b><span class="sub">${esc(u.cargo)}${u.especialidad ? ` · ${esc(u.especialidad)}` : ''}</span></div></div></td><td class="right"><span class="badge primary">${ROLES[u.rol].label}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-h"><h2>Datos del centro y facturación</h2></div><div class="card-b"><form data-form="settings" class="form-grid">
        ${field('Nombre comercial', `<input type="text" name="clinica" value="${esc(s.clinica)}">`, 'full')}
        ${field('Dirección', `<input type="text" name="direccion" value="${esc(s.direccion)}">`, 'full')}
        ${field('Teléfono', `<input type="text" name="telefono" value="${esc(s.telefono)}">`)}
        ${field('RNC / NIT', `<input type="text" name="rnc" value="${esc(s.rnc)}">`)}
        ${field('Impuesto (%)', `<input type="number" step="0.01" name="impuesto" value="${s.impuesto}">`)}
        ${field('Símbolo de moneda', `<input type="text" name="moneda" value="${esc(s.moneda)}" maxlength="4">`)}
        <div class="form-actions full"><button type="button" class="btn danger" data-act="resetData">Restablecer datos de ejemplo</button><button class="btn primary">Guardar cambios</button></div>
      </form></div></div>
    </div>`;
};

/* ---------- Portal del cliente ---------- */
VIEWS.portal = () => {
  const o = owner(session.userId), ps = petsOf(o.id);
  const appts = db.appointments.filter(a => ps.some(p => p.id === a.petId) && a.fecha >= today() && !['Cancelada', 'Atendida'].includes(a.estado)).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const stays = db.stays.filter(s => s.estado === 'activa' && ps.some(p => p.id === s.petId));
  const rx = db.prescriptions.filter(r => ps.some(p => p.id === r.petId)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const inv = db.invoices.filter(f => f.ownerId === o.id).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5);
  return `<div class="portal-hero"><div><h1 style="color:#fff">Hola, ${esc(o.nombre.split(' ')[0])} 👋</h1><p>Aquí puede ver el estado de sus mascotas, solicitar citas y seguir su estancia en el hotel.</p></div><button class="btn" data-act="portalAppt">${icon('calendar')} Solicitar cita</button></div>
    ${stays.map(s => { const p = pet(s.petId); return `<div class="card mt"><div class="card-h"><div><h2>🏨 ${esc(p.nombre)} está en nuestro hotel</h2><p class="muted small">${room(s.roomId).nombre} · ${fdate(s.entrada)} → ${fdate(s.salidaPrevista)}</p></div><span class="badge info">Actualizaciones en vivo</span></div><div class="card-b"><div class="timeline">${s.bitacora.slice().sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, 8).map(b => `<div class="tl-item ${b.tipo}"><div class="row between"><b>${b.tipo}</b><span class="tl-date">${fdateShort(b.fecha)} · ${b.hora}</span></div><p>${esc(b.nota)}</p>${b.foto ? `<img class="tl-photo" src="${b.foto}" alt="">` : ''}</div>`).join('') || '<p class="muted">Pronto verá aquí las novedades.</p>'}</div></div></div>`; }).join('')}
    <div class="row between mt" style="margin-bottom:10px"><h2>Mis mascotas</h2><button class="btn primary" data-act="newPet">${icon('plus')} Agregar mascota</button></div>
    ${ps.length ? '' : `<div class="card"><div class="empty">Aún no tiene mascotas registradas. Pulse <b>Agregar mascota</b> para registrar la primera.</div></div>`}
    <div class="grid g3">${ps.map(p => { const v = vaccinesOf(p.id); return `<div class="card"><div class="card-b"><div class="row between"><div class="row"><span class="avatar lg">${esc(p.nombre[0])}</span><div><h2>${esc(p.nombre)}</h2><p class="muted small">${p.especie} · ${esc(p.raza || 'Sin raza')}${p.nacimiento ? ' · ' + age(p.nacimiento) : ''}</p></div></div><button class="btn ghost icon-btn" data-act="editPet" data-id="${p.id}" aria-label="Editar ficha de ${esc(p.nombre)}">${icon('edit')}</button></div>${p.alertas.length ? `<div class="row mt-s">${alertsHTML(p)}</div>` : ''}
      <div class="lbl mt">Vacunación</div><table class="mt-s"><tbody>${v.map(x => `<tr><td style="padding:6px 0">${x.nombre}<span class="sub">Próxima: ${fdate(x.vence)}</span></td><td class="right" style="padding:6px 0">${vaccineBadge(x)}</td></tr>`).join('') || '<tr><td class="muted">Sin registros</td></tr>'}</tbody></table></div></div>`; }).join('')}</div>
    <div class="grid g3 mt">
      <div class="card"><div class="card-h"><h2>Próximas citas</h2></div><div class="card-b flush">${appts.map(a => `<div class="list-item" style="cursor:default"><span class="meta"><b>${fdate(a.fecha)} · ${a.hora}</b><span>${esc(pet(a.petId).nombre)} · ${a.tipo}</span></span>${statusBadge(a.estado === 'Solicitada' ? 'Solicitada' : a.estado)}</div>`).join('') || '<div class="empty">Sin citas programadas</div>'}</div></div>
      <div class="card"><div class="card-h"><h2>Recetas</h2></div><div class="card-b flush">${rx.map(r => `<button class="list-item" data-act="viewRx" data-id="${r.id}"><span class="meta"><b>Receta #${r.numero} · ${esc(pet(r.petId).nombre)}</b><span>${fdate(r.fecha)}</span></span>${icon('eye')}</button>`).join('') || '<div class="empty">Sin recetas</div>'}</div></div>
      <div class="card"><div class="card-h"><h2>Mis pagos</h2></div><div class="card-b flush">${inv.map(f => `<button class="list-item" data-act="viewInvoice" data-id="${f.id}"><span class="meta"><b>Factura #${f.numero}</b><span>${fdate(f.fecha)}</span></span><b>${money(f.total)}</b></button>`).join('') || '<div class="empty">Sin pagos</div>'}</div></div>
    </div>`;
};

/* =========================================================
   Acciones (delegación de eventos)
   ========================================================= */
function commit(msg) { saveDB(); render(); if (msg) toast(msg); }
const ACT = {
  logout: async () => {
    if (!confirm('¿Cerrar sesión?')) return;
    try { await syncChain; await api('logout', {}); } catch (e) { /* se cierra igual */ }
    session = null; db = null; ui.users = undefined;
    authMode = 'login'; recoverState = null;
    history.replaceState(null, '', location.pathname); renderLogin();
  },
  authMode: d => { authMode = d.m; recoverState = null; renderLogin(); },
  changePwd: () => openModal('Cambiar contraseña y pregunta de seguridad', `<form data-form="changePwd" class="stack">
      ${field('Contraseña actual', '<input type="password" name="actual" required autocomplete="current-password">')}
      ${field('Nueva contraseña (déjela vacía si no la quiere cambiar)', '<input type="password" name="nueva" minlength="6" autocomplete="new-password">')}
      ${field('Repetir nueva contraseña', '<input type="password" name="repetir" minlength="6" autocomplete="new-password">')}
      <div class="lbl">Pregunta de seguridad para recuperar la contraseña (opcional)</div>
      <select name="pregunta">${opt('', '— No cambiar —', '')}${SECURITY_QUESTIONS.map(q => opt(q, q, '')).join('')}</select>
      ${field('Respuesta', '<input type="text" name="respuesta" autocomplete="off">')}
      <div class="form-actions"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar</button></div></form>`),
  newUser: () => openModal('Nuevo usuario', `<form data-form="newUser" class="form-grid">
      ${field('Rol', `<select name="rol">${Object.entries(ROLES).map(([k, r]) => opt(k, r.label, 'recep')).join('')}</select>`, 'full')}
      <div class="field full" data-when="rol" data-values="admin|vet|hotel|recep"><label>Nombre completo del empleado</label><input type="text" name="nombre" placeholder="Ej. Dra. Paula Rojas"></div>
      <div class="field" data-when="rol" data-values="admin|vet|hotel|recep"><label>Cargo</label><input type="text" name="cargo" placeholder="Ej. Veterinaria"></div>
      <div class="field" data-when="rol" data-values="vet"><label>Especialidad</label><input type="text" name="especialidad" placeholder="Ej. Dermatología"></div>
      <div class="field full" data-when="rol" data-values="cliente"><label>Propietario</label><select name="ownerId">${db.owners.map(o => opt(o.id, o.nombre)).join('')}</select></div>
      ${field('Usuario', '<input type="text" name="username" required pattern="[a-z0-9._\\-]{3,40}" placeholder="minúsculas, sin espacios" autocapitalize="none">')}
      ${field('Contraseña inicial', '<input type="text" name="password" required minlength="6">')}
      <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Crear usuario</button></div></form>`),
  resetPwd: d => openModal(`Restablecer contraseña · ${esc(d.u)}`, `<form data-form="resetPwd" class="stack"><input type="hidden" name="id" value="${d.id}">
      ${field('Nueva contraseña (mínimo 6 caracteres)', '<input type="text" name="password" required minlength="6">')}
      <div class="form-actions"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Guardar</button></div></form>`),
  toggleUser: async d => {
    try { await api('user_save', { id: +d.id, activo: d.on === '1' }); ui.users = undefined; render(); toast(d.on === '1' ? 'Usuario activado' : 'Usuario desactivado'); }
    catch (e) { toast(e.message, 'error'); }
  },
  loadSample: async (d, el) => {
    el.disabled = true; el.textContent = 'Cargando datos…';
    try { await loadSampleData(); closeModal(); ui.users = undefined; render(); toast('Datos de ejemplo cargados en la base de datos'); }
    catch (e) { toast(e.message, 'error'); el.disabled = false; el.textContent = 'Reintentar'; }
  },
  toggleNav: () => document.body.classList.toggle('nav-open'),
  closeModal, closeModalBg: (d, el, e) => { if (e.target === el) closeModal(); },

  weekNav: d => { ui.agendaWeek = +d.d === 0 ? 0 : ui.agendaWeek + +d.d; render(); },
  newAppt: d => openModal('Nueva cita médica', apptForm({ fecha: d.fecha })),
  editAppt: d => openModal('Reprogramar cita', apptForm(db.appointments.find(a => a.id === d.id))),
  viewAppt: d => viewAppt(d.id),
  apptStatus: d => { db.appointments.find(a => a.id === d.id).estado = d.s; closeModal(); commit(`Cita marcada como ${d.s.toLowerCase()}`); },
  confirmRequest: d => {
    const a = db.appointments.find(x => x.id === d.id), v = autoAssignVet(a.fecha, a.hora, a.tipo);
    if (!v) return toast('No hay veterinarios disponibles en ese horario', 'error');
    a.vetId = v.id; a.estado = 'Programada'; commit(`Cita confirmada y asignada a ${v.nombre}`);
  },
  attendAppt: d => attendForm(db.appointments.find(a => a.id === d.id)),
  goClinic: d => { ui.clinPet = d.pet; closeModal(); if (allowedNav().find(n => n.id === 'clinica')) location.hash = '#/clinica'; else toast('Su rol no tiene acceso al historial completo', 'error'); },

  selPet: d => { ui.clinPet = d.id; render(); },
  clinFilter: d => { ui.clinFilter = d.v; render(); },
  newRecord: d => recordForm(d.pet),
  newRx: d => rxForm(d.pet),
  addRxRow: () => $('#rx-rows').insertAdjacentHTML('beforeend', rxRow()),
  rmRxRow: (d, el) => { if ($$('.rx-row').length > 1) el.closest('.rx-row').remove(); },
  viewRx: d => viewRx(d.id),
  printRx: d => printHTML(rxDoc(db.prescriptions.find(r => r.id === d.id))),

  roomFilter: d => { ui.roomFilter = d.v; render(); },
  roomClick: d => roomClick(d.id),
  roomState: d => { room(d.id).estado = d.s; closeModal(); commit(`${room(d.id).nombre}: ${d.s === 'libre' ? 'disponible' : d.s}`); },
  newReservation: () => reservationForm(),
  checkin: d => checkinForm(d.stay, d.room),
  checkout: d => checkoutForm(d.id),
  cancelReservation: d => { if (!confirm('¿Cancelar esta reserva?')) return; db.stays.find(s => s.id === d.id).estado = 'cancelada'; commit('Reserva cancelada'); },
  goBitacora: d => { ui.bitStay = d.id; closeModal(); location.hash = '#/bitacora'; },
  selStay: d => { ui.bitStay = d.id; render(); },
  stayReport: d => stayReport(d.id),

  viewOwner: d => viewOwner(d.id),
  newOwner: () => ownerForm(),
  editOwner: d => ownerForm(owner(d.id)),
  newPet: d => petForm({}, d.owner),
  editPet: d => petForm(pet(d.id)),

  invTab: d => { ui.invTab = d.v; render(); },
  invCat: d => { ui.invCat = d.v; render(); },
  newItem: () => itemForm(),
  stockIn: d => {
    const it = item(d.id);
    openModal(`Entrada de stock · ${esc(it.nombre)}`, `<form data-form="stockIn" class="form-grid"><input type="hidden" name="id" value="${it.id}">
      ${field('Cantidad recibida', `<input type="number" name="qty" min="1" value="10" required>`)}${field('Nuevo lote', `<input type="text" name="lote" value="${esc(it.lote)}">`)}
      ${field('Nueva fecha de vencimiento', `<input type="date" name="vence" value="${it.vence}">`)}${field('Motivo', `<input type="text" name="motivo" value="Compra a proveedor">`)}
      <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Registrar entrada</button></div></form>`);
  },

  factTab: d => { ui.factTab = d.v; render(); },
  selFactOwner: d => { ui.factOwner = d.id; render(); },
  rmCharge: d => { db.charges = db.charges.filter(c => c.id !== d.id); commit('Cargo eliminado'); },
  payForm: () => payForm(),
  addPayRow: () => { $('#pay-rows').insertAdjacentHTML('beforeend', window._payRow('Tarjeta', 0)); updatePayStatus($('#modal-root form')); },
  rmPayRow: (d, el) => { if ($$('.pay-row').length > 1) { el.closest('.pay-row').remove(); updatePayStatus($('#modal-root form')); } },
  viewInvoice: d => viewInvoice(d.id),
  printInvoice: d => printHTML(invoiceDoc(db.invoices.find(f => f.id === d.id))),

  comTab: d => { ui.comTab = d.v; render(); },
  logSend: d => {
    db.notifications.push({ id: uid('n'), key: d.key, fecha: today(), hora: nowTime(), canal: d.canal, ownerId: d.owner, tipo: d.tipo, mensaje: d.msg });
    saveDB(); toast(`Mensaje registrado (${d.canal})`);
    setTimeout(() => { if (!$('#modal-root').innerHTML) render(); }, 300);
  },
  portalAppt: () => {
    const ps = petsOf(session.userId);
    if (!ps.length) return toast('Primero registre su mascota con el botón "Agregar mascota".', 'error');
    openModal('Solicitar cita', `<form data-form="portalAppt" class="form-grid">
      ${field('Mascota', `<select name="petId">${ps.map(p => opt(p.id, p.nombre)).join('')}</select>`)}
      ${field('Tipo', `<select name="tipo">${['Consulta', 'Revisión', 'Urgencia'].map(t => opt(t, t)).join('')}</select>`)}
      ${field('Fecha preferida', `<input type="date" name="fecha" min="${addDays(1)}" value="${addDays(1)}" required>`)}
      ${field('Hora preferida', `<input type="time" name="hora" value="10:00" required>`)}
      ${field('Motivo', `<textarea name="motivo" required placeholder="Describa brevemente el motivo"></textarea>`, 'full')}
      <div class="form-actions full"><button type="button" class="btn" data-act="closeModal">Cancelar</button><button class="btn primary">Enviar solicitud</button></div></form>`);
  },
  resetData: () => openModal('Restablecer datos de ejemplo', `<div class="callout danger">${icon('alert')}<div>Se <b>borrarán de la base de datos</b> todos los clientes, mascotas, citas, estancias, inventario, facturas y mensajes, y se cargarán los datos de ejemplo. Los usuarios y el personal se conservan. Esta acción no se puede deshacer.</div></div>
    <div class="form-actions mt"><button class="btn" data-act="closeModal">Cancelar</button><button class="btn danger solid" data-act="loadSample">Sí, borrar y cargar ejemplo</button></div>`, { noFocus: true }),
};

const FORMS = {
  login: async (d, f) => {
    const btn = $('button', f); btn.disabled = true; btn.textContent = 'Verificando…';
    lastUsername = d.username.trim().toLowerCase();
    try {
      const r = await api('login', { username: d.username, password: d.password });
      await startSession(r.user, true);
    } catch (e) { renderLogin(e.message); }
  },
  register: async (d, f) => {
    if (d.password !== d.repetir) return renderRegisterError('Las contraseñas no coinciden.', f);
    const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Creando cuenta…';
    try {
      const r = await api('register', d);
      lastUsername = d.username.trim().toLowerCase();
      authMode = 'login';
      renderLogin('', r.pendiente
        ? 'Cuenta creada. Un administrador debe aprobarla en Usuarios y permisos antes de que pueda ingresar.'
        : 'Cuenta creada. Ya puede iniciar sesión.');
    } catch (e) { renderRegisterError(e.message, f); }
  },
  recoverUser: async (d) => {
    lastUsername = d.username.trim().toLowerCase();
    try {
      const r = await api('recover_question', { username: lastUsername });
      recoverState = { username: lastUsername, pregunta: r.pregunta };
      renderLogin();
    } catch (e) { renderLogin(e.message); }
  },
  recoverReset: async (d) => {
    if (d.nueva !== d.repetir) return renderLogin('Las contraseñas nuevas no coinciden.');
    try {
      await api('recover_reset', { username: recoverState.username, respuesta: d.respuesta, nueva: d.nueva });
      authMode = 'login'; recoverState = null;
      renderLogin('', 'Contraseña actualizada. Ya puede iniciar sesión con la nueva contraseña.');
    } catch (e) { renderLogin(e.message); }
  },
  changePwd: async (d) => {
    if (d.nueva && d.nueva !== d.repetir) return toast('Las contraseñas nuevas no coinciden', 'error');
    if (d.pregunta && !d.respuesta.trim()) return toast('Escriba la respuesta a la pregunta de seguridad', 'error');
    const payload = { actual: d.actual, nueva: d.nueva };
    if (d.pregunta) { payload.pregunta = d.pregunta; payload.respuesta = d.respuesta; }
    try { await api('password', payload); closeModal(); toast('Cambios guardados'); }
    catch (e) { toast(e.message, 'error'); }
  },
  newUser: async (d) => {
    try {
      await api('user_save', d);
      closeModal(); ui.users = undefined;
      if (d.rol !== 'cliente') await loadDB();
      render(); toast(`Usuario ${d.username} creado`);
    } catch (e) { toast(e.message, 'error'); }
  },
  resetPwd: async (d) => {
    try { await api('user_save', { id: +d.id, password: d.password }); closeModal(); toast('Contraseña restablecida'); }
    catch (e) { toast(e.message, 'error'); }
  },
  appt: (d) => {
    let vetId = d.vetId;
    if (vetId === 'auto') {
      const v = autoAssignVet(d.fecha, d.hora, d.tipo);
      if (!v) return toast('No hay veterinarios disponibles en ese horario', 'error');
      vetId = v.id;
    } else if (db.appointments.some(a => a.id !== d.id && a.vetId === vetId && a.fecha === d.fecha && a.hora === d.hora && a.estado !== 'Cancelada')) {
      return toast(`${staff(vetId).nombre} ya tiene una cita a esa hora`, 'error');
    }
    const data = { petId: d.petId, tipo: d.tipo, fecha: d.fecha, hora: d.hora, motivo: d.motivo, vetId };
    if (d.id) Object.assign(db.appointments.find(a => a.id === d.id), data);
    else db.appointments.push({ id: uid('a'), estado: 'Programada', ...data });
    closeModal(); commit(`Cita guardada · asignada a ${staff(vetId).nombre}`);
  },
  attend: (d) => {
    const a = db.appointments.find(x => x.id === d.apptId), p = pet(a.petId);
    if (d.itemId && +d.qty > 0) { const r = useItem(d.itemId, d.qty, `${d.tipo} — ${p.nombre} (${owner(p.ownerId).nombre})`); if (r === false) return; addCharge(p.ownerId, 'Productos', `${r.nombre} ×${d.qty}`, r.precio * d.qty); }
    db.records.push({ id: uid('r'), petId: p.id, fecha: today(), tipo: d.tipo, descripcion: d.descripcion, vetId: a.vetId, peso: +d.peso || undefined });
    if (+d.peso) p.peso = +d.peso;
    a.estado = 'Atendida';
    addCharge(p.ownerId, 'Veterinaria', `${a.tipo} — ${p.nombre}`, +d.costo || 0);
    saveDB(); closeModal(); render(); toast('Atención registrada en el historial y cargada a la cuenta');
    if (d.receta) rxForm(p.id);
  },
  record: (d) => {
    const p = pet(d.petId);
    const rec = { id: uid('r'), petId: p.id, fecha: d.fecha, tipo: d.tipo, descripcion: d.descripcion, vetId: d.vetId };
    let costo = +d.costo || PRICES[d.tipo] || 0;
    if (d.tipo === 'Vacuna') {
      rec.vacuna = d.vacuna; rec.proxima = d.proxima;
      const it = db.inventory.find(i => i.vacuna === d.vacuna);
      if (it) { const r = useItem(it.id, 1, `Vacuna ${d.vacuna} — ${p.nombre}`); if (r === false) return; if (!d.costo) costo = it.precio + PRICES.Vacuna; }
    } else {
      if (d.tipo === 'Desparasitación') rec.proxima = d.proxima;
      if (d.itemId && +d.qty > 0) { const r = useItem(d.itemId, d.qty, `${d.tipo} — ${p.nombre}`); if (r === false) return; addCharge(p.ownerId, 'Productos', `${r.nombre} ×${d.qty}`, r.precio * d.qty); }
    }
    db.records.push(rec);
    if (costo) addCharge(p.ownerId, 'Veterinaria', `${d.tipo}${d.vacuna && d.tipo === 'Vacuna' ? ` ${d.vacuna}` : ''} — ${p.nombre}`, costo);
    closeModal(); commit('Registro clínico guardado');
  },
  rx: (d, f) => {
    const rows = $$('.rx-row', f).map(r => ({ medicamento: $('[name=med]', r).value.trim(), dosis: $('[name=dosis]', r).value, frecuencia: $('[name=frec]', r).value, duracion: $('[name=dur]', r).value })).filter(r => r.medicamento);
    if (!rows.length) return toast('Agregue al menos un medicamento', 'error');
    const r = { id: uid('rx'), numero: db.nextRx++, petId: d.petId, vetId: d.vetId, fecha: today(), items: rows, indicaciones: d.indicaciones };
    db.prescriptions.push(r); saveDB(); render(); viewRx(r.id); toast('Receta emitida');
  },
  reservation: (d) => {
    if (d.salida <= d.entrada) return toast('La salida debe ser posterior al ingreso', 'error');
    const chk = checkRequirements(d.petId, d.salida);
    if (!chk.ok) return toast(`Reserva bloqueada: vacunas vencidas o faltantes (${chk.faltan.join(', ')})`, 'error');
    if (stayOverlaps(d.roomId, d.entrada, d.salida)) return toast('El espacio ya está reservado u ocupado en esas fechas', 'error');
    db.stays.push({ id: uid('s'), petId: d.petId, roomId: d.roomId, entrada: d.entrada, salidaPrevista: d.salida, salida: '', estado: 'reservada', pertenencias: [], otrasPertenencias: '', saludIngreso: '', pesoIngreso: '', obsIngreso: '', bitacora: [] });
    closeModal(); commit('Reserva confirmada');
  },
  checkin: (d, f) => {
    const chk = checkRequirements(d.petId, d.salidaPrevista);
    if (!chk.ok) return toast(`Ingreso bloqueado: vacunas vencidas o faltantes (${chk.faltan.join(', ')})`, 'error');
    if (activeStayOf(d.petId)) return toast('Esta mascota ya tiene una estancia activa', 'error');
    const data = { petId: d.petId, roomId: d.roomId, entrada: today(), salidaPrevista: d.salidaPrevista, estado: 'activa', pertenencias: $$('[name=pertenencias]:checked', f).map(x => x.value), otrasPertenencias: d.otras, saludIngreso: d.salud, pesoIngreso: d.peso, obsIngreso: d.obs };
    let s = d.stayId && db.stays.find(x => x.id === d.stayId);
    if (s) Object.assign(s, data); else { s = { id: uid('s'), salida: '', bitacora: [], ...data }; db.stays.push(s); }
    s.bitacora.push({ id: uid('b'), fecha: today(), hora: nowTime(), tipo: 'Observación', nota: `Check-in. Estado de salud: ${d.salud}.${d.obs ? ' ' + d.obs : ''}`, usuario: session.userId });
    room(d.roomId).estado = 'ocupada';
    closeModal(); commit(`${pet(d.petId).nombre} ingresó a ${room(d.roomId).nombre}`);
  },
  checkout: (d, f) => {
    const s = db.stays.find(x => x.id === d.stayId), p = pet(s.petId), r = room(s.roomId);
    const all = [...s.pertenencias, s.otrasPertenencias].filter(Boolean), ret = $$('[name=devuelto]:checked', f).length;
    if (ret < all.length && !confirm('Hay pertenencias sin marcar como devueltas. ¿Continuar con la salida?')) return;
    const nights = Math.max(1, daysBetween(s.entrada, today()));
    addCharge(p.ownerId, 'Hospedaje', `Hospedaje ${r.nombre} — ${p.nombre} (${nights} noche${nights > 1 ? 's' : ''})`, nights * r.precio);
    $$('[name=extra]:checked', f).forEach(x => { const sv = SERVICES.filter(y => y.area === 'Servicios')[+x.value]; addCharge(p.ownerId, 'Servicios', `${sv.nombre} — ${p.nombre}`, sv.precio); });
    s.bitacora.push({ id: uid('b'), fecha: today(), hora: nowTime(), tipo: 'Observación', nota: `Check-out. Estado de salida: ${d.salud}.${d.notas ? ' ' + d.notas : ''}`, usuario: session.userId });
    s.estado = 'finalizada'; s.salida = today(); r.estado = 'limpieza';
    // registrar ocupación mensual no requerida; se calcula en tiempo real
    closeModal(); commit(`Salida registrada. Cargos enviados a la cuenta de ${owner(p.ownerId).nombre}`);
  },
  bitacora: async (d, f) => {
    const s = db.stays.find(x => x.id === d.stayId), p = pet(s.petId);
    let nota = d.nota;
    if (d.tipo === 'Medicación' && d.itemId && +d.qty > 0 && !d.propio) {
      const it = useItem(d.itemId, d.qty, `Hospedaje — ${p.nombre}: ${d.nota.slice(0, 40)}`);
      if (it === false) return;
      addCharge(p.ownerId, 'Productos', `${it.nombre} ×${d.qty} (hospedaje ${p.nombre})`, it.precio * d.qty);
      nota = `${it.nombre} ×${d.qty}. ${nota}`;
    }
    const foto = await resizeImage(f.elements.foto.files[0]);
    s.bitacora.push({ id: uid('b'), fecha: today(), hora: d.hora || nowTime(), tipo: d.tipo, nota, usuario: session.userId, foto: foto || undefined });
    commit('Registro agregado a la bitácora');
  },
  owner: (d) => {
    const data = { nombre: d.nombre, telefono: d.telefono, email: d.email, direccion: d.direccion, documento: d.documento, emergenciaNombre: d.emergenciaNombre, emergenciaTel: d.emergenciaTel, preferencias: d.preferencias };
    if (d.id) Object.assign(owner(d.id), data); else db.owners.push({ id: uid('o'), alta: today(), ...data });
    closeModal(); commit('Propietario guardado');
  },
  pet: (d, f) => {
    const alertas = [...$$('[name=alertas]:checked', f).map(x => x.value), ...d.otrasAlertas.split(',').map(x => x.trim()).filter(Boolean)];
    const data = { ownerId: d.ownerId, nombre: d.nombre, especie: d.especie, raza: d.raza, sexo: d.sexo, nacimiento: d.nacimiento, peso: +d.peso || 0, alergias: d.alergias, alertas };
    if (d.id) Object.assign(pet(d.id), data); else db.pets.push({ id: uid('p'), ...data });
    closeModal(); commit('Ficha de mascota guardada');
  },
  item: (d) => {
    const it = { id: uid('i'), nombre: d.nombre, categoria: d.categoria, stock: +d.stock, minimo: +d.minimo, unidad: d.unidad, precio: +d.precio, lote: d.lote || '—', vence: d.vence };
    if (d.categoria === 'Vacuna') it.vacuna = d.vacuna || d.nombre;
    db.inventory.push(it);
    if (+d.stock) db.movements.push({ id: uid('m'), itemId: it.id, fecha: today(), tipo: 'Entrada', cantidad: +d.stock, motivo: 'Stock inicial' });
    closeModal(); commit('Producto agregado');
  },
  stockIn: (d) => {
    const it = item(d.id); it.stock += +d.qty; it.lote = d.lote; it.vence = d.vence;
    db.movements.push({ id: uid('m'), itemId: it.id, fecha: today(), tipo: 'Entrada', cantidad: +d.qty, motivo: d.motivo });
    closeModal(); commit(`Entrada registrada: +${d.qty} ${it.unidad}`);
  },
  addService: (d) => { const s = SERVICES[+d.svc]; addCharge(ui.factOwner, s.area, s.nombre, s.precio); commit('Servicio agregado a la cuenta'); },
  addOther: (d) => { addCharge(ui.factOwner, 'Servicios', d.desc, +d.monto); commit('Cargo agregado'); },
  addProduct: (d) => { const r = useItem(d.itemId, d.qty, `Venta POS — ${owner(ui.factOwner).nombre}`); if (!r) return; addCharge(ui.factOwner, 'Productos', `${r.nombre} ×${d.qty}`, r.precio * d.qty); commit('Producto agregado y descontado del inventario'); },
  pay: (d, f) => {
    const total = +f.dataset.total;
    const pagos = $$('.pay-row', f).map(r => ({ metodo: $('[name=metodo]', r).value, monto: +$('[name=monto]', r).value || 0 })).filter(p => p.monto > 0);
    const paid = sum(pagos, p => p.monto);
    if (paid + 0.001 < total) return toast('El pago no cubre el total', 'error');
    const ch = openCharges(ui.factOwner);
    const subtotal = +sum(ch, c => c.monto).toFixed(2);
    const f2 = { id: uid('f'), numero: db.nextInvoice++, ownerId: ui.factOwner, fecha: today(), items: ch.map(c => ({ area: c.area, descripcion: c.descripcion, monto: c.monto })), subtotal, impuesto: +(total - subtotal).toFixed(2), total, pagos, cambio: +(paid - total).toFixed(2) || 0, comprobante: d.comprobante, documento: d.documento };
    db.invoices.push(f2);
    db.charges = db.charges.filter(c => c.ownerId !== ui.factOwner);
    saveDB(); render(); viewInvoice(f2.id); toast(`Factura #${f2.numero} emitida`);
  },
  portalAppt: (d) => {
    db.appointments.push({ id: uid('a'), petId: d.petId, fecha: d.fecha, hora: d.hora, tipo: d.tipo, vetId: null, motivo: `Solicitud del portal: ${d.motivo}`, estado: 'Solicitada' });
    closeModal(); commit('Solicitud enviada. Recepción confirmará su cita.');
  },
  settings: (d) => { Object.assign(db.settings, { clinica: d.clinica, direccion: d.direccion, telefono: d.telefono, rnc: d.rnc, impuesto: +d.impuesto, moneda: d.moneda }); commit('Configuración guardada'); },
};

/* ---------- Listeners globales ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
  const fn = ACT[t.dataset.act];
  if (!fn) return;
  if (!t.dataset.keep) e.preventDefault();
  fn(t.dataset, t, e);
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  delete data.foto;
  FORMS[f.dataset.form](data, f);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.filter && t.type === 'search') {
    ui[t.dataset.filter] = t.value;
    const pos = t.selectionStart, key = t.dataset.filter;
    render();
    const n = $(`[data-filter="${key}"]`);
    if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  }
  if (t.dataset.live === 'pay') updatePayStatus(t.form);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.filter && t.tagName === 'SELECT') { ui[t.dataset.filter] = t.value; render(); }
  if (t.dataset.actChange === 'factOwner') { ui.factOwner = t.value; render(); }
  if (t.dataset.actChange === 'toggleAuto') { db.settings.auto[t.dataset.k] = t.checked; saveDB(); toast(`Envío automático por ${t.closest('label').textContent.trim()} ${t.checked ? 'activado' : 'desactivado'}`); }
  if (t.form) applyConditionals(t.form);
  if (t.dataset.live === 'req') liveReq(t.form);
  if (t.form && t.name === 'metodo') updatePayStatus(t.form);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal-root').innerHTML) closeModal(); });
window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); });

/* ---------- Inicio ---------- */
async function startSession(user, fresh) {
  session = { role: user.rol, userId: user.userId, nombre: user.nombre, username: user.username };
  await loadDB();
  if (fresh) history.replaceState(null, '', `#/${allowedNav()[0].id}`);
  render();
  promptSampleData();
}
(async function init() {
  if (location.protocol === 'file:') return renderFatal('El sistema debe abrirse desde el servidor web (http://localhost/…), no con doble clic sobre el archivo.');
  $('#app').innerHTML = '<div class="empty" style="padding-top:120px">Cargando PetCare Pro…</div>';
  try {
    const r = await api('session');
    if (r.user) await startSession(r.user, false); else renderLogin();
  } catch (e) { renderFatal(e.message); }
  setInterval(refreshFromServer, 20000);
})();
