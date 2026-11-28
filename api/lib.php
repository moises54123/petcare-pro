<?php
/* =========================================================
   PetCare Pro — Funciones comunes de la API
   ========================================================= */
declare(strict_types=1);

$CFG = require __DIR__ . '/config.php';
if (!empty($CFG['timezone'])) date_default_timezone_set($CFG['timezone']);

function db(): PDO {
    static $pdo = null;
    global $CFG;
    if ($pdo) return $pdo;
    $dsn = "mysql:host={$CFG['db_host']};port={$CFG['db_port']};dbname={$CFG['db_name']};charset=utf8mb4";
    $pdo = new PDO($dsn, $CFG['db_user'], $CFG['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION'");
    return $pdo;
}

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $msg, int $code = 400): void { json_out(['ok' => false, 'error' => $msg], $code); }

function body(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('PETCARESESSID');
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
    session_start();
}
function current_user(): ?array { return $_SESSION['user'] ?? null; }
function require_login(): array {
    $u = current_user();
    if (!$u) fail('Sesión expirada. Inicie sesión de nuevo.', 401);
    return $u;
}
function require_role(array $roles): array {
    $u = require_login();
    if (!in_array($u['rol'], $roles, true)) fail('No tiene permiso para esta acción.', 403);
    return $u;
}

/* ---------------------------------------------------------
   Mapa entre las colecciones del sistema y las tablas
   "campoJs[=columna][:tipo]"  tipos: d=fecha, f=decimal, i=entero
   --------------------------------------------------------- */
const MAP = [
    'staff'     => ['t' => 'staff', 'f' => ['id', 'nombre', 'rol', 'cargo', 'especialidad']],
    'owners'    => ['t' => 'owners', 'f' => ['id', 'nombre', 'telefono', 'email', 'direccion', 'documento', 'emergenciaNombre', 'emergenciaTel', 'preferencias', 'alta:d']],
    'pets'      => ['t' => 'pets', 'f' => ['id', 'ownerId', 'nombre', 'especie', 'raza', 'sexo', 'nacimiento:d', 'peso:f', 'alergias'],
                    'c' => ['alertas' => ['t' => 'pet_alerts', 'fk' => 'pet_id', 'scalar' => 'texto']]],
    'rooms'     => ['t' => 'rooms', 'f' => ['id', 'nombre', 'tipo', 'estado', 'precio:f']],
    'inventory' => ['t' => 'inventory', 'f' => ['id', 'nombre', 'categoria', 'vacuna', 'stock:i', 'minimo:i', 'unidad', 'precio:f', 'lote', 'vence:d']],
    'records'   => ['t' => 'records', 'f' => ['id', 'petId', 'fecha:d', 'tipo', 'descripcion', 'vetId', 'vacuna', 'proxima:d', 'peso:f']],
    'appointments' => ['t' => 'appointments', 'f' => ['id', 'petId', 'fecha:d', 'hora', 'tipo', 'vetId', 'motivo', 'estado']],
    'stays'     => ['t' => 'stays', 'f' => ['id', 'petId', 'roomId', 'entrada:d', 'salidaPrevista:d', 'salida:d', 'estado', 'otrasPertenencias', 'saludIngreso', 'pesoIngreso:f', 'obsIngreso'],
                    'c' => ['pertenencias' => ['t' => 'stay_belongings', 'fk' => 'stay_id', 'scalar' => 'item'],
                            'bitacora' => ['t' => 'stay_log', 'fk' => 'stay_id', 'f' => ['id', 'fecha:d', 'hora', 'tipo', 'nota', 'usuario', 'foto'], 'order' => 'fecha, hora']]],
    'prescriptions' => ['t' => 'prescriptions', 'f' => ['id', 'numero:i', 'petId', 'vetId', 'fecha:d', 'indicaciones'],
                    'c' => ['items' => ['t' => 'prescription_items', 'fk' => 'prescription_id', 'f' => ['medicamento', 'dosis', 'frecuencia', 'duracion']]]],
    'invoices'  => ['t' => 'invoices', 'f' => ['id', 'numero:i', 'ownerId', 'fecha:d', 'subtotal:f', 'impuesto:f', 'total:f', 'cambio:z', 'comprobante', 'documento'],
                    'c' => ['items' => ['t' => 'invoice_items', 'fk' => 'invoice_id', 'f' => ['area', 'descripcion', 'monto:f']],
                            'pagos' => ['t' => 'invoice_payments', 'fk' => 'invoice_id', 'f' => ['metodo', 'monto:f']]]],
    'charges'   => ['t' => 'charges', 'f' => ['id', 'ownerId', 'fecha:d', 'area', 'descripcion', 'monto:f']],
    'movements' => ['t' => 'movements', 'f' => ['id', 'itemId', 'fecha:d', 'tipo', 'cantidad:i', 'motivo']],
    'notifications' => ['t' => 'notifications', 'f' => ['id', 'key=clave', 'fecha:d', 'hora', 'canal', 'ownerId', 'tipo', 'mensaje']],
    'occupancyHistory' => ['t' => 'occupancy_history', 'k' => 'mes', 'f' => ['mes', 'pct:i']],
];

/* Permisos de escritura por rol (lo que la interfaz permite a cada rol) */
const WRITE = [
    'admin'   => '*',
    'vet'     => ['records', 'appointments', 'prescriptions', 'inventory', 'movements', 'charges', 'pets', 'stays', 'notifications'],
    'hotel'   => ['stays', 'rooms', 'inventory', 'movements', 'charges', 'notifications'],
    'recep'   => ['appointments', 'stays', 'rooms', 'owners', 'pets', 'charges', 'invoices', 'inventory', 'movements', 'notifications'],
    'cliente' => ['appointments', 'pets'],
];
const REMOVE = ['admin' => '*', 'recep' => ['charges']];

function snake(string $s): string { return strtolower(preg_replace('/([a-z])([A-Z])/', '$1_$2', $s)); }
function parse_fields(array $spec): array {
    $out = [];
    foreach ($spec as $f) {
        $type = 's';
        if (str_contains($f, ':')) [$f, $type] = explode(':', $f);
        $col = null;
        if (str_contains($f, '=')) [$f, $col] = explode('=', $f);
        $out[] = ['js' => $f, 'col' => $col ?? snake($f), 'type' => $type];
    }
    return $out;
}
function to_db($v, string $type) {
    if ($v === null || $v === '') {
        if ($type === 'z') return 0;          // decimal obligatorio, 0 por defecto
        return $type === 's' && $v === '' ? '' : null;
    }
    switch ($type) {
        case 'i': return (int)$v;
        case 'f': case 'z': return round((float)$v, 2);
        case 'd': return preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$v) ? $v : null;
        default:  return is_scalar($v) ? (string)$v : json_encode($v, JSON_UNESCAPED_UNICODE);
    }
}
function from_db($v, string $type) {
    if ($v === null) return $type === 'd' ? '' : null;
    switch ($type) {
        case 'i': return (int)$v;
        case 'f': case 'z': return (float)$v;
        default:  return $v;
    }
}

/* ---------- Lectura ---------- */
function load_collection(string $name, ?string $where = null, array $params = []): array {
    $m = MAP[$name];
    $fields = parse_fields($m['f']);
    $key = $m['k'] ?? 'id';
    $sql = "SELECT * FROM {$m['t']}" . ($where ? " WHERE $where" : '') . " ORDER BY " . ($name === 'occupancyHistory' ? 'mes' : $key);
    $st = db()->prepare($sql);
    $st->execute($params);
    $rows = [];
    foreach ($st as $r) {
        $o = [];
        foreach ($fields as $f) $o[$f['js']] = from_db($r[$f['col']] ?? null, $f['type']);
        $rows[$o[$key]] = $o;
    }
    foreach ($m['c'] ?? [] as $prop => $c) {
        foreach ($rows as &$o) $o[$prop] = [];
        unset($o);
        if (!$rows) continue;
        $ids = array_keys($rows);
        $in = implode(',', array_fill(0, count($ids), '?'));
        $order = $c['order'] ?? 'id';
        $st = db()->prepare("SELECT * FROM {$c['t']} WHERE {$c['fk']} IN ($in) ORDER BY $order");
        $st->execute(array_map('strval', $ids));
        $cf = isset($c['f']) ? parse_fields($c['f']) : null;
        foreach ($st as $r) {
            $pid = $r[$c['fk']];
            if (isset($c['scalar'])) { $rows[$pid][$prop][] = $r[$c['scalar']]; continue; }
            $x = [];
            foreach ($cf as $f) { $val = from_db($r[$f['col']] ?? null, $f['type']); if ($val !== null) $x[$f['js']] = $val; }
            $rows[$pid][$prop][] = $x;
        }
    }
    return array_values($rows);
}

function load_settings(): array {
    $s = db()->query('SELECT * FROM settings WHERE id = 1')->fetch() ?: [];
    return [
        'clinica' => $s['clinica'] ?? 'PetCare Pro', 'direccion' => $s['direccion'] ?? '', 'telefono' => $s['telefono'] ?? '',
        'rnc' => $s['rnc'] ?? '', 'impuesto' => (float)($s['impuesto'] ?? 18), 'moneda' => $s['moneda'] ?? '$',
        'auto' => ['whatsapp' => (bool)($s['auto_whatsapp'] ?? 1), 'sms' => (bool)($s['auto_sms'] ?? 0), 'email' => (bool)($s['auto_email'] ?? 1)],
    ];
}

/* Todos los datos que el usuario puede ver */
function load_all(array $u): array {
    $d = ['version' => 1, 'settings' => load_settings()];
    if ($u['rol'] === 'cliente') {
        $oid = $u['owner_id'];
        $petIn = "pet_id IN (SELECT id FROM pets WHERE owner_id = ?)";
        $d['staff'] = array_map(fn($s) => ['id' => $s['id'], 'nombre' => $s['nombre'], 'rol' => $s['rol'], 'cargo' => $s['cargo'], 'especialidad' => $s['especialidad']], load_collection('staff'));
        $d['owners'] = load_collection('owners', 'id = ?', [$oid]);
        $d['pets'] = load_collection('pets', 'owner_id = ?', [$oid]);
        $d['records'] = load_collection('records', $petIn, [$oid]);
        $d['appointments'] = load_collection('appointments', $petIn, [$oid]);
        $d['stays'] = load_collection('stays', $petIn, [$oid]);
        $d['prescriptions'] = load_collection('prescriptions', $petIn, [$oid]);
        $d['invoices'] = load_collection('invoices', 'owner_id = ?', [$oid]);
        $d['charges'] = load_collection('charges', 'owner_id = ?', [$oid]);
        $d['rooms'] = load_collection('rooms');
        foreach (['inventory', 'movements', 'notifications', 'occupancyHistory'] as $c) $d[$c] = [];
    } else {
        foreach (array_keys(MAP) as $c) $d[$c] = load_collection($c);
    }
    $d['nextInvoice'] = (int)db()->query('SELECT COALESCE(MAX(numero), 1000) + 1 FROM invoices')->fetchColumn();
    $d['nextRx'] = (int)db()->query('SELECT COALESCE(MAX(numero), 100) + 1 FROM prescriptions')->fetchColumn();
    return $d;
}

/* ---------- Escritura ---------- */
function save_entity(string $name, array $o): void {
    $m = MAP[$name];
    $key = $m['k'] ?? 'id';
    $fields = parse_fields($m['f']);
    if (!isset($o[$key]) || $o[$key] === '') throw new InvalidArgumentException("Registro sin identificador en $name");

    // Números de receta y factura únicos aunque dos usuarios emitan a la vez
    if (in_array($name, ['invoices', 'prescriptions'], true)) {
        $st = db()->prepare("SELECT COUNT(*) FROM {$m['t']} WHERE numero = ? AND id <> ?");
        $st->execute([(int)$o['numero'], $o['id']]);
        if ($st->fetchColumn() > 0) $o['numero'] = (int)db()->query("SELECT MAX(numero) + 1 FROM {$m['t']}")->fetchColumn();
    }

    $cols = array_column($fields, 'col');
    $vals = array_map(fn($f) => (str_ends_with($f['js'], 'Id') && ($o[$f['js']] ?? '') === '') ? null : to_db($o[$f['js']] ?? null, $f['type']), $fields);
    $upd = implode(', ', array_map(fn($c) => "$c = VALUES($c)", array_filter($cols, fn($c) => $c !== snake($key))));
    $sql = "INSERT INTO {$m['t']} (" . implode(', ', $cols) . ") VALUES (" . implode(', ', array_fill(0, count($cols), '?')) . ")"
         . ($upd ? " ON DUPLICATE KEY UPDATE $upd" : '');
    db()->prepare($sql)->execute($vals);

    foreach ($m['c'] ?? [] as $prop => $c) {
        if (!array_key_exists($prop, $o)) continue;
        db()->prepare("DELETE FROM {$c['t']} WHERE {$c['fk']} = ?")->execute([$o[$key]]);
        foreach ((array)$o[$prop] as $child) {
            if (isset($c['scalar'])) {
                if ($child === '' || $child === null) continue;
                db()->prepare("INSERT INTO {$c['t']} ({$c['fk']}, {$c['scalar']}) VALUES (?, ?)")->execute([$o[$key], (string)$child]);
                continue;
            }
            $cf = parse_fields($c['f']);
            $ccols = array_merge([$c['fk']], array_column($cf, 'col'));
            $cvals = array_merge([$o[$key]], array_map(fn($f) => to_db($child[$f['js']] ?? null, $f['type']), $cf));
            db()->prepare("INSERT INTO {$c['t']} (" . implode(', ', $ccols) . ") VALUES (" . implode(', ', array_fill(0, count($ccols), '?')) . ")")->execute($cvals);
        }
    }
}
function delete_entity(string $name, string $id): void {
    $m = MAP[$name];
    $key = snake($m['k'] ?? 'id');
    db()->prepare("DELETE FROM {$m['t']} WHERE $key = ?")->execute([$id]);
}
function save_settings(array $s, array $u): void {
    $a = $s['auto'] ?? [];
    if ($u['rol'] === 'admin') {
        $st = db()->prepare('INSERT INTO settings (id, clinica, direccion, telefono, rnc, impuesto, moneda, auto_whatsapp, auto_sms, auto_email)
            VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE clinica = VALUES(clinica), direccion = VALUES(direccion), telefono = VALUES(telefono),
            rnc = VALUES(rnc), impuesto = VALUES(impuesto), moneda = VALUES(moneda), auto_whatsapp = VALUES(auto_whatsapp), auto_sms = VALUES(auto_sms), auto_email = VALUES(auto_email)');
        $st->execute([$s['clinica'] ?? 'PetCare Pro', $s['direccion'] ?? '', $s['telefono'] ?? '', $s['rnc'] ?? '', (float)($s['impuesto'] ?? 18), $s['moneda'] ?? '$',
            !empty($a['whatsapp']) ? 1 : 0, !empty($a['sms']) ? 1 : 0, !empty($a['email']) ? 1 : 0]);
    } elseif ($u['rol'] === 'recep') {
        db()->prepare('UPDATE settings SET auto_whatsapp = ?, auto_sms = ?, auto_email = ? WHERE id = 1')
            ->execute([!empty($a['whatsapp']) ? 1 : 0, !empty($a['sms']) ? 1 : 0, !empty($a['email']) ? 1 : 0]);
    } else {
        throw new RuntimeException('No tiene permiso para cambiar la configuración.');
    }
}
/* ---------- Cuentas: pregunta de seguridad y recuperación ---------- */
const SECURITY_QUESTIONS = [
    '¿Cuál fue el nombre de tu primera mascota?',
    '¿En qué ciudad naciste?',
    '¿Cómo se llamaba tu escuela primaria?',
    '¿Cuál es tu comida favorita?',
    '¿Cuál es el segundo nombre de tu madre?',
];
/* Agrega las columnas nuevas en instalaciones anteriores (XAMPP o hosting) */
function ensure_schema(): void {
    static $done = false;
    if ($done) return;
    $done = true;
    $cols = db()->query('SHOW COLUMNS FROM users')->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('pregunta', $cols, true)) {
        db()->exec('ALTER TABLE users ADD COLUMN pregunta VARCHAR(150) NULL, ADD COLUMN respuesta_hash VARCHAR(255) NULL');
    }
}
/* La respuesta se compara sin importar mayúsculas ni espacios de más */
function norm_answer(string $s): string {
    return preg_replace('/\s+/u', ' ', mb_strtolower(trim($s), 'UTF-8'));
}
/* Máximo 5 intentos fallidos de recuperación cada 15 minutos por sesión */
function recover_throttle(): void {
    $now = time();
    $_SESSION['rec_fail'] = array_values(array_filter($_SESSION['rec_fail'] ?? [], fn($t) => $t > $now - 900));
    if (count($_SESSION['rec_fail']) >= 5) fail('Demasiados intentos. Espere 15 minutos e intente de nuevo.', 429);
}
function recover_fail(): void { $_SESSION['rec_fail'][] = time(); }

function can(array $rules, string $rol, string $coll): bool {
    $r = $rules[$rol] ?? [];
    return $r === '*' || in_array($coll, $r, true);
}
