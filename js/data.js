/* =========================================================
   PetCare Pro — Capa de datos: conexión con la API (PHP + MySQL)
   y datos de ejemplo para la primera instalación
   ========================================================= */

function iso(d) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
function addDays(n, base) {
  const d = base ? new Date(base + 'T12:00:00') : new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
}
const today = () => iso(new Date());
const nowTime = () => new Date().toTimeString().slice(0, 5);

let _seq = Date.now() % 100000;
const uid = p => `${p}${(++_seq).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/* Generador pseudoaleatorio determinista para los datos de ejemplo */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Requisitos sanitarios obligatorios para hospedaje */
const REQUIRED_VACCINES = {
  Perro: ['Rabia', 'Polivalente'],
  Gato: ['Rabia', 'Triple Felina'],
};

const PRICES = { Consulta: 35, 'Revisión': 25, Urgencia: 60, 'Cirugía': 250, 'Desparasitación': 15, Laboratorio: 45, Vacuna: 10 };

const SERVICES = [
  { nombre: 'Baño', precio: 20, area: 'Servicios' },
  { nombre: 'Peluquería', precio: 30, area: 'Servicios' },
  { nombre: 'Baño y peluquería', precio: 45, area: 'Servicios' },
  { nombre: 'Corte de uñas', precio: 8, area: 'Servicios' },
  { nombre: 'Paseo adicional', precio: 8, area: 'Servicios' },
  { nombre: 'Transporte a domicilio', precio: 15, area: 'Servicios' },
  { nombre: 'Consulta general', precio: 35, area: 'Veterinaria' },
  { nombre: 'Consulta de urgencia', precio: 60, area: 'Veterinaria' },
  { nombre: 'Examen de laboratorio', precio: 45, area: 'Veterinaria' },
];

const AREAS = ['Veterinaria', 'Hospedaje', 'Productos', 'Servicios'];
const PERTENENCIAS = ['Manta / cama', 'Comida propia', 'Juguetes', 'Correa / collar', 'Medicamentos propios', 'Transportadora'];

function seedData() {
  const T = today();
  const rnd = mulberry32(20261119);

  const staff = [
    { id: 'u1', nombre: 'Laura Méndez', rol: 'admin', cargo: 'Administradora / Dueña', especialidad: '' },
    { id: 'v1', nombre: 'Dr. Carlos Rivera', rol: 'vet', cargo: 'Veterinario', especialidad: 'Medicina general' },
    { id: 'v2', nombre: 'Dra. Ana Torres', rol: 'vet', cargo: 'Veterinaria', especialidad: 'Cirugía y traumatología' },
    { id: 'v3', nombre: 'Dr. Luis Gómez', rol: 'vet', cargo: 'Veterinario', especialidad: 'Medicina general y felinos' },
    { id: 'h1', nombre: 'Pedro Sánchez', rol: 'hotel', cargo: 'Encargado de hospedaje', especialidad: '' },
    { id: 'h2', nombre: 'Daniela Ruiz', rol: 'hotel', cargo: 'Cuidadora', especialidad: '' },
    { id: 'r1', nombre: 'María López', rol: 'recep', cargo: 'Recepcionista', especialidad: '' },
  ];

  const owners = [
    { id: 'o1', nombre: 'Juan Pérez', telefono: '+1 555 010 1001', email: 'juan.perez@correo.com', direccion: 'Calle Las Flores 12', emergenciaNombre: 'Rosa Pérez', emergenciaTel: '+1 555 010 1002', preferencias: 'Prefiere recordatorios por WhatsApp', documento: '001-1234567-8', alta: addDays(-420) },
    { id: 'o2', nombre: 'Sofía Ramírez', telefono: '+1 555 010 2001', email: 'sofia.ramirez@correo.com', direccion: 'Av. Central 455, Apto 3B', emergenciaNombre: 'Tomás Ramírez', emergenciaTel: '+1 555 010 2002', preferencias: 'Contactar después de las 5 p. m.', documento: '001-2345678-9', alta: addDays(-300) },
    { id: 'o3', nombre: 'Andrés Castillo', telefono: '+1 555 010 3001', email: 'andres.castillo@correo.com', direccion: 'Residencial Los Pinos, Casa 8', emergenciaNombre: 'Elena Castillo', emergenciaTel: '+1 555 010 3002', preferencias: 'Fotos diarias durante el hospedaje', documento: '001-3456789-0', alta: addDays(-190) },
    { id: 'o4', nombre: 'Valeria Núñez', telefono: '+1 555 010 4001', email: 'valeria.nunez@correo.com', direccion: 'Calle 5 #27', emergenciaNombre: 'Marco Núñez', emergenciaTel: '+1 555 010 4002', preferencias: 'Recordatorios por correo', documento: '001-4567890-1', alta: addDays(-150) },
    { id: 'o5', nombre: 'Roberto Díaz', telefono: '+1 555 010 5001', email: 'roberto.diaz@correo.com', direccion: 'Torre Mirador, Piso 9', emergenciaNombre: 'Lucía Díaz', emergenciaTel: '+1 555 010 5002', preferencias: 'Factura con crédito fiscal', documento: '1-31-12345-6', alta: addDays(-90) },
    { id: 'o6', nombre: 'Carmen Herrera', telefono: '+1 555 010 6001', email: 'carmen.herrera@correo.com', direccion: 'Calle del Sol 88', emergenciaNombre: 'Jorge Herrera', emergenciaTel: '+1 555 010 6002', preferencias: 'Llamar antes de cualquier procedimiento', documento: '001-6789012-3', alta: addDays(-60) },
  ];

  const pets = [
    { id: 'p1', ownerId: 'o1', nombre: 'Max', especie: 'Perro', raza: 'Labrador Retriever', sexo: 'Macho', nacimiento: addDays(-365 * 4 - 40), peso: 31.5, alergias: 'Ninguna conocida', alertas: [] },
    { id: 'p2', ownerId: 'o1', nombre: 'Luna', especie: 'Gato', raza: 'Siamés', sexo: 'Hembra', nacimiento: addDays(-365 * 2 - 100), peso: 4.2, alergias: 'Pollo', alertas: ['Alergia alimentaria al pollo'] },
    { id: 'p3', ownerId: 'o2', nombre: 'Rocky', especie: 'Perro', raza: 'Pastor Alemán', sexo: 'Macho', nacimiento: addDays(-365 * 5), peso: 36, alergias: 'Ninguna conocida', alertas: ['Mascota agresiva con otros perros'] },
    { id: 'p4', ownerId: 'o3', nombre: 'Coco', especie: 'Perro', raza: 'Poodle', sexo: 'Hembra', nacimiento: addDays(-365 * 3 - 20), peso: 6.8, alergias: 'Gluten', alertas: ['Dieta especial sin gluten'] },
    { id: 'p5', ownerId: 'o3', nombre: 'Mía', especie: 'Gato', raza: 'Persa', sexo: 'Hembra', nacimiento: addDays(-365 * 6), peso: 5.1, alergias: 'Ninguna conocida', alertas: [] },
    { id: 'p6', ownerId: 'o4', nombre: 'Toby', especie: 'Perro', raza: 'Beagle', sexo: 'Macho', nacimiento: addDays(-365 * 2 - 200), peso: 12.4, alergias: 'Ninguna conocida', alertas: [] },
    { id: 'p7', ownerId: 'o5', nombre: 'Nala', especie: 'Perro', raza: 'Golden Retriever', sexo: 'Hembra', nacimiento: addDays(-365 * 1 - 250), peso: 27, alergias: 'Ninguna conocida', alertas: [] },
    { id: 'p8', ownerId: 'o6', nombre: 'Simba', especie: 'Gato', raza: 'Mestizo', sexo: 'Macho', nacimiento: addDays(-365 * 8), peso: 6.3, alergias: 'Ninguna conocida', alertas: ['Diabético: insulina cada 12 h'] },
    { id: 'p9', ownerId: 'o2', nombre: 'Bruno', especie: 'Perro', raza: 'Bulldog Francés', sexo: 'Macho', nacimiento: addDays(-365 * 3), peso: 11.9, alergias: 'Ninguna conocida', alertas: ['Braquicéfalo: evitar ejercicio intenso con calor'] },
  ];

  const inventory = [
    { id: 'i1', nombre: 'Vacuna Antirrábica', categoria: 'Vacuna', vacuna: 'Rabia', stock: 24, minimo: 10, unidad: 'dosis', precio: 18, lote: 'RB-2291', vence: addDays(210) },
    { id: 'i2', nombre: 'Vacuna Polivalente canina (Séxtuple)', categoria: 'Vacuna', vacuna: 'Polivalente', stock: 6, minimo: 10, unidad: 'dosis', precio: 28, lote: 'PV-1180', vence: addDays(95) },
    { id: 'i3', nombre: 'Vacuna Triple Felina', categoria: 'Vacuna', vacuna: 'Triple Felina', stock: 12, minimo: 6, unidad: 'dosis', precio: 26, lote: 'TF-0712', vence: addDays(22) },
    { id: 'i4', nombre: 'Vacuna Bordetella (tos de las perreras)', categoria: 'Vacuna', vacuna: 'Bordetella', stock: 9, minimo: 5, unidad: 'dosis', precio: 22, lote: 'BD-0331', vence: addDays(160) },
    { id: 'i5', nombre: 'Amoxicilina 250 mg', categoria: 'Medicamento', stock: 80, minimo: 30, unidad: 'tabletas', precio: 0.8, lote: 'AM-5521', vence: addDays(320) },
    { id: 'i6', nombre: 'Meloxicam 1.5 mg/ml', categoria: 'Medicamento', stock: 4, minimo: 5, unidad: 'frascos', precio: 14, lote: 'MX-2210', vence: addDays(400) },
    { id: 'i7', nombre: 'Insulina veterinaria 40 UI/ml', categoria: 'Medicamento', stock: 5, minimo: 3, unidad: 'viales', precio: 42, lote: 'IN-0098', vence: addDays(18) },
    { id: 'i8', nombre: 'Desparasitante oral (Praziquantel)', categoria: 'Medicamento', stock: 40, minimo: 20, unidad: 'tabletas', precio: 4.5, lote: 'DP-7710', vence: addDays(500) },
    { id: 'i9', nombre: 'Pipeta antipulgas', categoria: 'Medicamento', stock: 3, minimo: 10, unidad: 'unidades', precio: 12, lote: 'PA-1002', vence: addDays(-5) },
    { id: 'i10', nombre: 'Alimento Premium Adulto 15 kg', categoria: 'Alimento', stock: 14, minimo: 5, unidad: 'sacos', precio: 58, lote: 'AL-3301', vence: addDays(240) },
    { id: 'i11', nombre: 'Alimento hipoalergénico sin gluten 7 kg', categoria: 'Alimento', stock: 2, minimo: 4, unidad: 'sacos', precio: 49, lote: 'AH-1120', vence: addDays(180) },
    { id: 'i12', nombre: 'Jeringas desechables 3 ml', categoria: 'Insumo', stock: 300, minimo: 100, unidad: 'unidades', precio: 0.3, lote: 'JR-9000', vence: addDays(900) },
    { id: 'i13', nombre: 'Gasas estériles', categoria: 'Insumo', stock: 150, minimo: 50, unidad: 'paquetes', precio: 1.2, lote: 'GS-4410', vence: addDays(700) },
    { id: 'i14', nombre: 'Collar isabelino M', categoria: 'Accesorio', stock: 7, minimo: 3, unidad: 'unidades', precio: 9, lote: '—', vence: '' },
    { id: 'i15', nombre: 'Juguete mordedor', categoria: 'Accesorio', stock: 18, minimo: 5, unidad: 'unidades', precio: 6.5, lote: '—', vence: '' },
  ];

  const R = (petId, dias, tipo, descripcion, vetId, extra = {}) => ({ id: uid('r'), petId, fecha: addDays(dias), tipo, descripcion, vetId, ...extra });
  const records = [
    R('p1', -330, 'Vacuna', 'Aplicación de vacuna antirrábica anual.', 'v1', { vacuna: 'Rabia', proxima: addDays(35) }),
    R('p1', -330, 'Vacuna', 'Refuerzo de polivalente.', 'v1', { vacuna: 'Polivalente', proxima: addDays(35) }),
    R('p1', -60, 'Desparasitación', 'Desparasitación interna con praziquantel.', 'v1', { proxima: addDays(30) }),
    R('p1', -12, 'Consulta', 'Otitis externa leve en oído derecho. Limpieza y tratamiento tópico por 7 días.', 'v1', { peso: 31.5 }),
    R('p2', -200, 'Vacuna', 'Vacuna antirrábica.', 'v3', { vacuna: 'Rabia', proxima: addDays(165) }),
    R('p2', -200, 'Vacuna', 'Triple felina anual.', 'v3', { vacuna: 'Triple Felina', proxima: addDays(165) }),
    R('p2', -40, 'Laboratorio', 'Hemograma completo y química sanguínea: valores dentro de rango.', 'v3'),
    R('p3', -150, 'Vacuna', 'Vacuna antirrábica.', 'v1', { vacuna: 'Rabia', proxima: addDays(215) }),
    R('p3', -150, 'Vacuna', 'Polivalente anual.', 'v1', { vacuna: 'Polivalente', proxima: addDays(215) }),
    R('p3', -95, 'Cirugía', 'Extracción de quiste sebáceo en flanco izquierdo. Recuperación sin complicaciones.', 'v2'),
    R('p4', -100, 'Vacuna', 'Vacuna antirrábica.', 'v3', { vacuna: 'Rabia', proxima: addDays(265) }),
    R('p4', -100, 'Vacuna', 'Polivalente anual.', 'v3', { vacuna: 'Polivalente', proxima: addDays(265) }),
    R('p4', -100, 'Consulta', 'Control dermatológico. Se confirma intolerancia al gluten; dieta hipoalergénica.', 'v3', { peso: 6.8 }),
    R('p5', -250, 'Vacuna', 'Triple felina anual.', 'v3', { vacuna: 'Triple Felina', proxima: addDays(115) }),
    R('p5', -250, 'Vacuna', 'Vacuna antirrábica.', 'v3', { vacuna: 'Rabia', proxima: addDays(115) }),
    R('p6', -400, 'Vacuna', 'Vacuna antirrábica.', 'v1', { vacuna: 'Rabia', proxima: addDays(-35) }),
    R('p6', -120, 'Vacuna', 'Polivalente.', 'v1', { vacuna: 'Polivalente', proxima: addDays(245) }),
    R('p6', -20, 'Consulta', 'Vómitos esporádicos. Dieta blanda por 3 días; evolución favorable.', 'v1', { peso: 12.4 }),
    R('p7', -80, 'Vacuna', 'Vacuna antirrábica.', 'v1', { vacuna: 'Rabia', proxima: addDays(285) }),
    R('p7', -80, 'Vacuna', 'Polivalente (último refuerzo de cachorro).', 'v1', { vacuna: 'Polivalente', proxima: addDays(285) }),
    R('p7', -80, 'Desparasitación', 'Desparasitación interna.', 'v1', { proxima: addDays(10) }),
    R('p8', -180, 'Vacuna', 'Vacuna antirrábica.', 'v3', { vacuna: 'Rabia', proxima: addDays(185) }),
    R('p8', -180, 'Vacuna', 'Triple felina.', 'v3', { vacuna: 'Triple Felina', proxima: addDays(185) }),
    R('p8', -30, 'Laboratorio', 'Curva de glucosa: control aceptable con insulina 2 UI cada 12 h.', 'v3'),
    R('p9', -300, 'Vacuna', 'Vacuna antirrábica.', 'v2', { vacuna: 'Rabia', proxima: addDays(65) }),
    R('p9', -300, 'Vacuna', 'Polivalente.', 'v2', { vacuna: 'Polivalente', proxima: addDays(9) }),
  ];

  const A = (petId, dias, hora, tipo, vetId, motivo, estado = 'Programada') => ({ id: uid('a'), petId, fecha: addDays(dias), hora, tipo, vetId, motivo, estado });
  const appointments = [
    A('p1', -12, '09:00', 'Consulta', 'v1', 'Se rasca mucho la oreja', 'Atendida'),
    A('p6', -20, '10:30', 'Consulta', 'v1', 'Vómitos', 'Atendida'),
    A('p2', 0, '09:00', 'Revisión', 'v3', 'Control anual'),
    A('p1', 0, '10:00', 'Revisión', 'v1', 'Control de otitis'),
    A('p9', 0, '11:30', 'Consulta', 'v2', 'Refuerzo de polivalente'),
    A('p5', 0, '15:00', 'Consulta', 'v3', 'Pérdida de apetito'),
    A('p7', 1, '09:30', 'Consulta', 'v1', 'Desparasitación y chequeo'),
    A('p3', 1, '12:00', 'Revisión', 'v2', 'Control postquirúrgico'),
    A('p6', 2, '10:00', 'Consulta', 'v1', 'Vacuna antirrábica vencida'),
    A('p4', 3, '08:30', 'Cirugía', 'v2', 'Limpieza dental bajo anestesia'),
    A('p8', 4, '16:00', 'Revisión', 'v3', 'Control de diabetes'),
    { id: uid('a'), petId: 'p2', fecha: addDays(5), hora: '11:00', tipo: 'Consulta', vetId: null, motivo: 'Solicitud del portal: estornudos frecuentes', estado: 'Solicitada' },
  ];

  const rooms = [
    ...[1, 2, 3, 4, 5, 6].map(n => ({ id: `C-0${n}`, nombre: `Canil ${n}`, tipo: 'Canil', estado: 'libre', precio: 25 })),
    ...[1, 2, 3].map(n => ({ id: `H-0${n}`, nombre: `Habitación ${n}`, tipo: 'Habitación', estado: 'libre', precio: 40 })),
    ...[1, 2].map(n => ({ id: `S-0${n}`, nombre: `Suite ${n}`, tipo: 'Suite', estado: 'libre', precio: 65 })),
    ...[1, 2, 3].map(n => ({ id: `G-0${n}`, nombre: `Gatera ${n}`, tipo: 'Gatera', estado: 'libre', precio: 20 })),
  ];
  const setRoom = (id, estado) => { rooms.find(r => r.id === id).estado = estado; };

  const stays = [
    { id: 's1', petId: 'p3', roomId: 'C-02', entrada: addDays(-2), salidaPrevista: addDays(3), salida: '', estado: 'activa', pertenencias: ['Manta / cama', 'Comida propia', 'Correa / collar'], otrasPertenencias: 'Pelota roja', saludIngreso: 'Bueno', pesoIngreso: 36, obsIngreso: 'Ingresa tranquilo. Mantener separado de otros perros.', bitacora: [] },
    { id: 's2', petId: 'p4', roomId: 'H-01', entrada: addDays(-1), salidaPrevista: addDays(2), salida: '', estado: 'activa', pertenencias: ['Comida propia', 'Juguetes'], otrasPertenencias: 'Alimento sin gluten (2 bolsas)', saludIngreso: 'Bueno', pesoIngreso: 6.8, obsIngreso: 'Solo alimentar con su comida propia.', bitacora: [] },
    { id: 's3', petId: 'p8', roomId: 'G-01', entrada: addDays(-3), salidaPrevista: addDays(1), salida: '', estado: 'activa', pertenencias: ['Medicamentos propios', 'Transportadora', 'Manta / cama'], otrasPertenencias: 'Insulina en nevera, jeringas', saludIngreso: 'Requiere observación', pesoIngreso: 6.3, obsIngreso: 'Diabético. Insulina 2 UI a las 08:00 y 20:00 tras comer.', bitacora: [] },
    { id: 's4', petId: 'p7', roomId: 'S-01', entrada: addDays(3), salidaPrevista: addDays(8), salida: '', estado: 'reservada', pertenencias: [], otrasPertenencias: '', saludIngreso: '', pesoIngreso: '', obsIngreso: '', bitacora: [] },
    { id: 's5', petId: 'p1', roomId: 'H-02', entrada: addDays(-20), salidaPrevista: addDays(-15), salida: addDays(-15), estado: 'finalizada', pertenencias: ['Manta / cama'], otrasPertenencias: '', saludIngreso: 'Bueno', pesoIngreso: 31, obsIngreso: '', bitacora: [] },
  ];
  setRoom('C-02', 'ocupada'); setRoom('H-01', 'ocupada'); setRoom('G-01', 'ocupada');
  setRoom('C-04', 'limpieza'); setRoom('H-03', 'mantenimiento');

  const B = (stay, dias, hora, tipo, nota, usuario = 'h1') => stay.bitacora.push({ id: uid('b'), fecha: addDays(dias), hora, tipo, nota, usuario });
  B(stays[0], -2, '15:00', 'Comportamiento', 'Llegó algo nervioso, se calmó tras 1 h. Ubicado lejos de otros perros.');
  B(stays[0], -1, '08:00', 'Alimentación', 'Comió toda su ración (comida propia).');
  B(stays[0], -1, '10:00', 'Paseo', 'Paseo individual de 30 min.');
  B(stays[0], -1, '18:00', 'Alimentación', 'Comió el 80 % de su ración.');
  B(stays[0], 0, '08:00', 'Alimentación', 'Comió toda su ración.');
  B(stays[0], 0, '09:30', 'Paseo', 'Paseo de 25 min, muy activo y contento.', 'h2');
  B(stays[1], -1, '17:00', 'Comportamiento', 'Juguetona, se adaptó rápido.', 'h2');
  B(stays[1], 0, '08:15', 'Alimentación', 'Alimento sin gluten, comió todo.', 'h2');
  B(stays[2], -3, '20:00', 'Medicación', 'Insulina 2 UI aplicada tras la cena.');
  B(stays[2], -2, '08:00', 'Medicación', 'Insulina 2 UI aplicada tras el desayuno.');
  B(stays[2], -2, '20:00', 'Medicación', 'Insulina 2 UI aplicada.');
  B(stays[2], -1, '08:00', 'Medicación', 'Insulina 2 UI aplicada.');
  B(stays[2], -1, '20:00', 'Medicación', 'Insulina 2 UI aplicada.');
  B(stays[2], 0, '08:00', 'Alimentación', 'Comió bien su dieta renal/diabética.');
  B(stays[2], 0, '08:10', 'Medicación', 'Insulina 2 UI aplicada.');

  const prescriptions = [
    { id: uid('rx'), numero: 101, petId: 'p1', vetId: 'v1', fecha: addDays(-12), items: [{ medicamento: 'Gotas óticas (Otomax)', dosis: '4 gotas', frecuencia: 'Cada 12 h', duracion: '7 días' }, { medicamento: 'Meloxicam 1.5 mg/ml', dosis: '0.5 ml', frecuencia: 'Cada 24 h', duracion: '3 días' }], indicaciones: 'Limpiar el oído antes de aplicar. Evitar que se moje. Control en 10 días.' },
    { id: uid('rx'), numero: 102, petId: 'p6', vetId: 'v1', fecha: addDays(-20), items: [{ medicamento: 'Omeprazol 10 mg', dosis: '1 tableta', frecuencia: 'Cada 24 h en ayunas', duracion: '5 días' }], indicaciones: 'Dieta blanda (arroz y pollo hervido) por 3 días.' },
  ];

  /* Facturas históricas para analítica (últimos 6 meses) */
  const invoices = [];
  let num = 1000;
  const base = new Date();
  for (let m = 6; m >= 0; m--) {
    const d0 = new Date(base.getFullYear(), base.getMonth() - m, 1);
    const month = d0.getMonth();
    const high = [11, 0, 6, 7, 3].includes(month); // temporadas altas
    const n = 9 + Math.floor(rnd() * 6) + (high ? 4 : 0);
    for (let k = 0; k < n; k++) {
      const day = 1 + Math.floor(rnd() * 27);
      const d = new Date(d0.getFullYear(), month, day);
      if (iso(d) >= T) continue;
      const owner = owners[Math.floor(rnd() * owners.length)];
      const items = [];
      if (rnd() < 0.75) items.push({ area: 'Veterinaria', descripcion: 'Consulta general', monto: 35 });
      if (rnd() < 0.35) items.push({ area: 'Veterinaria', descripcion: 'Vacunación', monto: 28 });
      if (rnd() < (high ? 0.6 : 0.3)) { const nights = 2 + Math.floor(rnd() * 6); items.push({ area: 'Hospedaje', descripcion: `Hospedaje ${nights} noches`, monto: nights * [25, 40, 65][Math.floor(rnd() * 3)] }); }
      if (rnd() < 0.5) items.push({ area: 'Productos', descripcion: 'Alimento / farmacia', monto: Math.round(15 + rnd() * 60) });
      if (rnd() < 0.3) items.push({ area: 'Servicios', descripcion: 'Baño y peluquería', monto: 45 });
      if (!items.length) items.push({ area: 'Veterinaria', descripcion: 'Consulta general', monto: 35 });
      const subtotal = items.reduce((s, i) => s + i.monto, 0);
      const impuesto = +(subtotal * 0.18).toFixed(2);
      const metodo = ['Efectivo', 'Tarjeta', 'Transferencia', 'Pago en línea'][Math.floor(rnd() * 4)];
      invoices.push({ id: uid('f'), numero: ++num, ownerId: owner.id, fecha: iso(d), items, subtotal, impuesto, total: +(subtotal + impuesto).toFixed(2), pagos: [{ metodo, monto: +(subtotal + impuesto).toFixed(2) }], comprobante: 'Consumidor final', documento: '' });
    }
  }
  invoices.sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((f, i) => { f.numero = 1001 + i; });

  const charges = [
    { id: uid('c'), ownerId: 'o1', fecha: addDays(-12), area: 'Veterinaria', descripcion: 'Consulta general — Max', monto: 35 },
    { id: uid('c'), ownerId: 'o1', fecha: addDays(-12), area: 'Productos', descripcion: 'Meloxicam 1.5 mg/ml ×1', monto: 14 },
    { id: uid('c'), ownerId: 'o3', fecha: addDays(-1), area: 'Servicios', descripcion: 'Baño y peluquería — Coco', monto: 45 },
  ];

  const movements = [
    { id: uid('m'), itemId: 'i6', fecha: addDays(-12), tipo: 'Salida', cantidad: 1, motivo: 'Consulta — Max (Juan Pérez)' },
    { id: uid('m'), itemId: 'i7', fecha: addDays(-3), tipo: 'Salida', cantidad: 1, motivo: 'Hospedaje — Simba: insulina' },
    { id: uid('m'), itemId: 'i10', fecha: addDays(-7), tipo: 'Entrada', cantidad: 10, motivo: 'Compra a proveedor' },
  ];

  /* Ocupación histórica por mes (%) para el análisis de temporadas */
  const seasonal = [62, 48, 45, 58, 70, 52, 55, 86, 90, 60, 50, 66]; // ene..dic
  const occupancyHistory = [];
  for (let m = 12; m >= 1; m--) {
    const d = new Date(base.getFullYear(), base.getMonth() - m, 1);
    occupancyHistory.push({ mes: iso(d).slice(0, 7), pct: Math.min(98, Math.round(seasonal[d.getMonth()] + (rnd() * 10 - 5))) });
  }

  return {
    version: 1,
    settings: { clinica: 'PetCare Pro — Centro Veterinario y Hotel', direccion: 'Av. Principal 100, Ciudad', telefono: '+1 555 010 0000', rnc: '1-01-00000-1', impuesto: 18, moneda: '$', auto: { whatsapp: true, sms: false, email: true } },
    staff, owners, pets, records, appointments, rooms, stays, inventory, movements, prescriptions, invoices, charges,
    notifications: [], occupancyHistory, nextInvoice: 1001 + invoices.length, nextRx: 103,
  };
}

/* =========================================================
   Conexión con el servidor (PHP + MySQL)
   ========================================================= */
const API_URL = 'api/index.php';
const COLLECTIONS = ['staff', 'owners', 'pets', 'rooms', 'inventory', 'records', 'appointments', 'stays', 'prescriptions', 'invoices', 'charges', 'movements', 'notifications', 'occupancyHistory'];
const keyOf = c => c === 'occupancyHistory' ? 'mes' : 'id';

async function api(action, body) {
  const headers = { 'X-Requested-With': 'PetCarePro' };
  const opts = { credentials: 'same-origin', headers };
  if (body !== undefined) { opts.method = 'POST'; headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let res;
  try { res = await fetch(`${API_URL}?action=${action}`, opts); }
  catch (e) { throw new Error('No hay conexión con el servidor. Abra el sistema desde http://localhost/ con Apache encendido en XAMPP.'); }
  let data;
  try { data = await res.json(); }
  catch (e) { throw new Error(`El servidor respondió con un error (${res.status}). Verifique que PHP esté funcionando en XAMPP.`); }
  if (!data.ok) { const err = new Error(data.error || 'Error desconocido'); err.status = res.status; throw err; }
  return data;
}

let db = null;
let snapshot = {};
let localVersion = 0;
let pendingSync = 0;
let syncChain = Promise.resolve();

function takeSnapshot() {
  snapshot = { settings: JSON.stringify(db.settings) };
  COLLECTIONS.forEach(c => {
    const m = {};
    (db[c] || []).forEach(o => { m[o[keyOf(c)]] = JSON.stringify(o); });
    snapshot[c] = m;
  });
}
async function loadDB() {
  const r = await api('data');
  db = r.data;
  takeSnapshot();
}
/* Detecta qué registros cambiaron desde la última sincronización */
function computeChanges() {
  const changes = {};
  COLLECTIONS.forEach(c => {
    const prev = snapshot[c] || {}, seen = {}, upsert = [];
    (db[c] || []).forEach(o => {
      const k = o[keyOf(c)];
      seen[k] = 1;
      if (prev[k] !== JSON.stringify(o)) upsert.push(o);
    });
    const del = Object.keys(prev).filter(k => !seen[k]);
    if (upsert.length || del.length) changes[c] = { upsert, delete: del };
  });
  const settings = JSON.stringify(db.settings) !== snapshot.settings ? db.settings : undefined;
  return { changes, settings };
}
/* Guarda los cambios en MySQL. La interfaz se actualiza al instante y,
   si el servidor rechaza algo, se recargan los datos reales. */
function saveDB() {
  const { changes, settings } = computeChanges();
  if (!Object.keys(changes).length && !settings) return syncChain;
  takeSnapshot();
  localVersion++;
  pendingSync++;
  setSyncState('saving');
  syncChain = syncChain
    .then(() => api('sync', { changes, settings }))
    .then(r => { if (r.nextInvoice > db.nextInvoice) db.nextInvoice = r.nextInvoice; setSyncState('ok'); })
    .catch(async e => {
      setSyncState('error');
      if (e.status === 401) return sessionExpired();
      toast(e.message, 'error');
      try { await loadDB(); render(); } catch (_) { /* sin conexión */ }
    })
    .finally(() => { pendingSync--; });
  return syncChain;
}
/* Datos de ejemplo: se cargan desde Usuarios y permisos o en la primera entrada */
async function loadSampleData() {
  await api('reset');
  await loadDB();
  const s = seedData();
  const staffIds = new Set(db.staff.map(x => x.id));
  COLLECTIONS.forEach(c => { if (c !== 'staff') db[c] = s[c]; });
  s.staff.forEach(x => { if (!staffIds.has(x.id)) db.staff.push(x); });
  db.settings = s.settings;
  await syncChain;
  await api('sync', computeChanges());
  await loadDB();
}
/* Actualización periódica para ver los cambios de otros usuarios */
async function refreshFromServer() {
  if (!db || pendingSync || document.hidden) return;
  const busy = $('#modal-root').innerHTML || (document.activeElement && document.activeElement.closest && document.activeElement.closest('#view input, #view textarea, #view select'));
  if (busy) return;
  const v = localVersion;
  try {
    const r = await api('data');
    if (v !== localVersion || pendingSync) return;
    if (JSON.stringify(r.data) !== JSON.stringify(db)) { db = r.data; takeSnapshot(); render(); }
  } catch (e) { if (e.status === 401) sessionExpired(); }
}
