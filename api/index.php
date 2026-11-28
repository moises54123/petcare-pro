<?php
/* =========================================================
   PetCare Pro — API REST
   Uso: api/index.php?action=<acción>
   ========================================================= */
declare(strict_types=1);
require __DIR__ . '/lib.php';

start_session();
$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

// Protección básica contra CSRF: toda escritura debe venir de la propia aplicación
if ($method === 'POST' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'PetCarePro') fail('Solicitud no permitida.', 403);

try {
    if ($action !== 'session') ensure_schema();
    switch ($action) {

        /* ---------- Sesión ---------- */
        case 'session':
            $u = current_user();
            json_out(['ok' => true, 'user' => $u ? public_user($u) : null]);

        case 'login':
            $b = body();
            $username = trim((string)($b['username'] ?? ''));
            $password = (string)($b['password'] ?? '');
            if ($username === '' || $password === '') fail('Escriba su usuario y contraseña.');
            $st = db()->prepare('SELECT * FROM users WHERE username = ?');
            $st->execute([$username]);
            $u = $st->fetch();
            if (!$u || !password_verify($password, $u['password_hash'])) { usleep(400000); fail('Usuario o contraseña incorrectos.', 401); }
            if (!$u['activo']) fail($u['ultimo_acceso'] === null && $u['rol'] !== 'cliente'
                ? 'Su cuenta está pendiente de aprobación. Un administrador debe activarla antes de que pueda ingresar.'
                : 'Este usuario está desactivado. Contacte al administrador.', 403);
            if ($u['rol'] === 'cliente') {
                $ok = db()->prepare('SELECT COUNT(*) FROM owners WHERE id = ?'); $ok->execute([$u['owner_id']]);
                if (!$ok->fetchColumn()) fail('Su cuenta no está vinculada a un propietario registrado.', 403);
            } else {
                $ok = db()->prepare('SELECT nombre FROM staff WHERE id = ?'); $ok->execute([$u['staff_id']]);
                if (!$ok->fetchColumn()) fail('Su cuenta no está vinculada a un miembro del personal.', 403);
            }
            session_regenerate_id(true);
            $_SESSION['user'] = ['id' => (int)$u['id'], 'username' => $u['username'], 'rol' => $u['rol'], 'staff_id' => $u['staff_id'], 'owner_id' => $u['owner_id']];
            db()->prepare('UPDATE users SET ultimo_acceso = NOW() WHERE id = ?')->execute([$u['id']]);
            json_out(['ok' => true, 'user' => public_user($_SESSION['user'])]);

        case 'logout':
            $_SESSION = [];
            session_destroy();
            json_out(['ok' => true]);

        case 'password':
            $u = require_login();
            $b = body();
            $st = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
            $st->execute([$u['id']]);
            if (!password_verify((string)($b['actual'] ?? ''), (string)$st->fetchColumn())) fail('La contraseña actual no es correcta.');
            $new = (string)($b['nueva'] ?? '');
            if ($new !== '') {
                if (strlen($new) < 6) fail('La nueva contraseña debe tener al menos 6 caracteres.');
                db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
            }
            // Pregunta de seguridad opcional para recuperar la contraseña
            $preg = trim((string)($b['pregunta'] ?? ''));
            $resp = norm_answer((string)($b['respuesta'] ?? ''));
            if ($preg !== '' || $resp !== '') {
                if (!in_array($preg, SECURITY_QUESTIONS, true)) fail('Elija una pregunta de seguridad de la lista.');
                if (mb_strlen($resp) < 2) fail('Escriba la respuesta a la pregunta de seguridad.');
                db()->prepare('UPDATE users SET pregunta = ?, respuesta_hash = ? WHERE id = ?')->execute([$preg, password_hash($resp, PASSWORD_DEFAULT), $u['id']]);
            }
            if ($new === '' && $preg === '') fail('No hay cambios que guardar.');
            json_out(['ok' => true]);

        /* ---------- Crear cuenta desde la pantalla de inicio ---------- */
        case 'register':
            $b = body();
            $rol = (string)($b['rol'] ?? '');
            $nombre = trim((string)($b['nombre'] ?? ''));
            $username = strtolower(trim((string)($b['username'] ?? '')));
            $password = (string)($b['password'] ?? '');
            $preg = trim((string)($b['pregunta'] ?? ''));
            $resp = norm_answer((string)($b['respuesta'] ?? ''));
            if (!in_array($rol, ['cliente', 'vet', 'hotel', 'recep', 'admin'], true)) fail('Seleccione un rol válido.');
            if (mb_strlen($nombre) < 3) fail('Escriba su nombre completo.');
            if (!preg_match('/^[a-z0-9._-]{3,40}$/', $username)) fail('El usuario debe tener de 3 a 40 letras minúsculas, números, punto o guion, sin espacios.');
            if (strlen($password) < 6) fail('La contraseña debe tener al menos 6 caracteres.');
            if (!in_array($preg, SECURITY_QUESTIONS, true)) fail('Elija una pregunta de seguridad.');
            if (mb_strlen($resp) < 2) fail('Escriba la respuesta a la pregunta de seguridad.');
            $pdo = db();
            $ex = $pdo->prepare('SELECT COUNT(*) FROM users WHERE username = ?'); $ex->execute([$username]);
            if ($ex->fetchColumn()) fail('Ese nombre de usuario ya existe. Elija otro.');
            $staffId = null; $ownerId = null;
            $pdo->beginTransaction();
            if ($rol === 'cliente') {
                $tel = trim((string)($b['telefono'] ?? ''));
                $email = trim((string)($b['email'] ?? ''));
                if ($tel === '') { $pdo->rollBack(); fail('Escriba su teléfono para que el centro pueda contactarle.'); }
                if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) { $pdo->rollBack(); fail('El correo electrónico no es válido.'); }
                $ownerId = 'o' . bin2hex(random_bytes(5));
                $pdo->prepare('INSERT INTO owners (id, nombre, telefono, email, alta) VALUES (?, ?, ?, ?, CURDATE())')->execute([$ownerId, $nombre, $tel, $email]);
            } else {
                $cargos = ['admin' => 'Administrador', 'vet' => 'Veterinario', 'hotel' => 'Encargado de hospedaje', 'recep' => 'Recepcionista'];
                $staffId = 'st' . bin2hex(random_bytes(5));
                $pdo->prepare('INSERT INTO staff (id, nombre, rol, cargo, especialidad) VALUES (?, ?, ?, ?, ?)')
                    ->execute([$staffId, $nombre, $rol, $cargos[$rol], $rol === 'vet' ? trim((string)($b['especialidad'] ?? '')) : '']);
            }
            // Los clientes quedan activos; las cuentas del personal esperan la aprobación del administrador
            $activo = $rol === 'cliente' ? 1 : 0;
            $pdo->prepare('INSERT INTO users (username, password_hash, rol, staff_id, owner_id, activo, pregunta, respuesta_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
                ->execute([$username, password_hash($password, PASSWORD_DEFAULT), $rol, $staffId, $ownerId, $activo, $preg, password_hash($resp, PASSWORD_DEFAULT)]);
            $pdo->commit();
            json_out(['ok' => true, 'pendiente' => !$activo]);

        /* ---------- Recuperar contraseña con la pregunta de seguridad ---------- */
        case 'recover_question':
            recover_throttle();
            $b = body();
            $st = db()->prepare('SELECT pregunta FROM users WHERE username = ?');
            $st->execute([strtolower(trim((string)($b['username'] ?? '')))]);
            $preg = $st->fetchColumn();
            if ($preg === false) { recover_fail(); fail('No existe una cuenta con ese usuario.'); }
            if (!$preg) fail('Esta cuenta no tiene pregunta de seguridad. Pida al administrador que restablezca su contraseña desde Usuarios y permisos.');
            json_out(['ok' => true, 'pregunta' => $preg]);

        case 'recover_reset':
            recover_throttle();
            $b = body();
            $username = strtolower(trim((string)($b['username'] ?? '')));
            $new = (string)($b['nueva'] ?? '');
            $st = db()->prepare('SELECT id, respuesta_hash FROM users WHERE username = ?');
            $st->execute([$username]);
            $u = $st->fetch();
            if (!$u || !$u['respuesta_hash'] || !password_verify(norm_answer((string)($b['respuesta'] ?? '')), $u['respuesta_hash'])) {
                recover_fail(); usleep(400000);
                fail('La respuesta no es correcta.');
            }
            if (strlen($new) < 6) fail('La nueva contraseña debe tener al menos 6 caracteres.');
            db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
            $_SESSION['rec_fail'] = [];
            json_out(['ok' => true]);

        /* ---------- Datos ---------- */
        case 'data':
            $u = require_login();
            json_out(['ok' => true, 'data' => load_all($u)]);

        case 'sync':
            $u = require_login();
            $b = body();
            $changes = $b['changes'] ?? [];
            $order = array_keys(MAP);
            // Validar permisos antes de escribir
            foreach ($changes as $coll => $ch) {
                if (!isset(MAP[$coll])) fail("Colección desconocida: $coll");
                if (!empty($ch['upsert']) && !can(WRITE, $u['rol'], $coll)) fail('Su rol no puede modificar ' . $coll . '.', 403);
                if (!empty($ch['delete']) && !can(REMOVE, $u['rol'], $coll)) fail('Su rol no puede eliminar en ' . $coll . '.', 403);
            }
            if ($u['rol'] === 'cliente') validate_client_changes($u, $changes);
            $pdo = db();
            $pdo->beginTransaction();
            try {
                if (isset($b['settings']) && is_array($b['settings'])) save_settings($b['settings'], $u);
                foreach ($order as $coll) foreach ($changes[$coll]['upsert'] ?? [] as $o) save_entity($coll, $o);
                foreach (array_reverse($order) as $coll) foreach ($changes[$coll]['delete'] ?? [] as $id) delete_entity($coll, (string)$id);
                $pdo->commit();
            } catch (Throwable $e) {
                $pdo->rollBack();
                throw $e;
            }
            json_out(['ok' => true, 'nextInvoice' => (int)$pdo->query('SELECT COALESCE(MAX(numero), 1000) + 1 FROM invoices')->fetchColumn()]);

        case 'reset':
            require_role(['admin']);
            $pdo = db();
            $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
            foreach (['notifications', 'invoice_payments', 'invoice_items', 'invoices', 'charges', 'movements', 'prescription_items', 'prescriptions',
                      'stay_log', 'stay_belongings', 'stays', 'appointments', 'records', 'pet_alerts', 'pets', 'owners', 'inventory', 'rooms', 'occupancy_history'] as $t) {
                $pdo->exec("TRUNCATE TABLE $t");
            }
            $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
            json_out(['ok' => true]);

        /* ---------- Usuarios (solo administrador) ---------- */
        case 'users':
            require_role(['admin']);
            $rows = db()->query('SELECT u.id, u.username, u.rol, u.staff_id, u.owner_id, u.activo, u.ultimo_acceso, (u.pregunta IS NOT NULL) AS tiene_pregunta,
                    COALESCE(s.nombre, o.nombre) AS nombre FROM users u
                    LEFT JOIN staff s ON s.id = u.staff_id LEFT JOIN owners o ON o.id = u.owner_id ORDER BY FIELD(u.rol, "admin","vet","hotel","recep","cliente"), u.username')->fetchAll();
            foreach ($rows as &$r) { $r['id'] = (int)$r['id']; $r['activo'] = (bool)$r['activo']; $r['tiene_pregunta'] = (bool)$r['tiene_pregunta']; }
            json_out(['ok' => true, 'users' => $rows]);

        case 'user_save':
            require_role(['admin']);
            $b = body();
            $pdo = db();
            if (!empty($b['id'])) {
                $id = (int)$b['id'];
                if (isset($b['activo'])) {
                    if ($id === (int)current_user()['id'] && !$b['activo']) fail('No puede desactivar su propio usuario.');
                    $pdo->prepare('UPDATE users SET activo = ? WHERE id = ?')->execute([$b['activo'] ? 1 : 0, $id]);
                }
                if (!empty($b['password'])) {
                    if (strlen((string)$b['password']) < 6) fail('La contraseña debe tener al menos 6 caracteres.');
                    $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash((string)$b['password'], PASSWORD_DEFAULT), $id]);
                }
                json_out(['ok' => true]);
            }
            $username = strtolower(trim((string)($b['username'] ?? '')));
            $rol = (string)($b['rol'] ?? '');
            if (!preg_match('/^[a-z0-9._-]{3,40}$/', $username)) fail('El usuario debe tener de 3 a 40 letras minúsculas, números, punto o guion.');
            if (!in_array($rol, ['admin', 'vet', 'hotel', 'recep', 'cliente'], true)) fail('Rol no válido.');
            if (strlen((string)($b['password'] ?? '')) < 6) fail('La contraseña debe tener al menos 6 caracteres.');
            $ex = $pdo->prepare('SELECT COUNT(*) FROM users WHERE username = ?'); $ex->execute([$username]);
            if ($ex->fetchColumn()) fail('Ese nombre de usuario ya existe.');
            $staffId = null; $ownerId = null;
            $pdo->beginTransaction();
            if ($rol === 'cliente') {
                $ownerId = (string)($b['ownerId'] ?? '');
                $ok = $pdo->prepare('SELECT COUNT(*) FROM owners WHERE id = ?'); $ok->execute([$ownerId]);
                if (!$ok->fetchColumn()) { $pdo->rollBack(); fail('Seleccione un propietario válido.'); }
            } else {
                $nombre = trim((string)($b['nombre'] ?? ''));
                if ($nombre === '') { $pdo->rollBack(); fail('Escriba el nombre del empleado.'); }
                $staffId = 'st' . bin2hex(random_bytes(5));
                $pdo->prepare('INSERT INTO staff (id, nombre, rol, cargo, especialidad) VALUES (?, ?, ?, ?, ?)')
                    ->execute([$staffId, $nombre, $rol, trim((string)($b['cargo'] ?? '')), trim((string)($b['especialidad'] ?? ''))]);
            }
            $pdo->prepare('INSERT INTO users (username, password_hash, rol, staff_id, owner_id) VALUES (?, ?, ?, ?, ?)')
                ->execute([$username, password_hash((string)$b['password'], PASSWORD_DEFAULT), $rol, $staffId, $ownerId]);
            $pdo->commit();
            json_out(['ok' => true]);

        default:
            fail('Acción no válida.', 404);
    }
} catch (PDOException $e) {
    error_log('PetCare Pro: ' . $e->getMessage());
    $msg = str_contains($e->getMessage(), 'Unknown database') || str_contains($e->getMessage(), 'SQLSTATE[HY000] [2002]')
        ? 'No se pudo conectar a la base de datos. Verifique que MySQL esté encendido en XAMPP y que el sistema esté instalado (install.php).'
        : 'Error de base de datos: ' . $e->getMessage();
    fail($msg, 500);
} catch (Throwable $e) {
    fail($e->getMessage(), 400);
}

function public_user(array $u): array {
    if ($u['rol'] === 'cliente') {
        $st = db()->prepare('SELECT nombre FROM owners WHERE id = ?'); $st->execute([$u['owner_id']]);
        return ['username' => $u['username'], 'rol' => $u['rol'], 'userId' => $u['owner_id'], 'nombre' => $st->fetchColumn() ?: $u['username']];
    }
    $st = db()->prepare('SELECT nombre FROM staff WHERE id = ?'); $st->execute([$u['staff_id']]);
    return ['username' => $u['username'], 'rol' => $u['rol'], 'userId' => $u['staff_id'], 'nombre' => $st->fetchColumn() ?: $u['username']];
}

/* El cliente solo puede solicitar citas nuevas para sus propias mascotas */
function validate_client_changes(array $u, array $changes): void {
    foreach ($changes as $coll => $ch) {
        if (!in_array($coll, ['appointments', 'pets'], true) || !empty($ch['delete'])) fail('Acción no permitida.', 403);
        if ($coll === 'pets') {
            // El cliente solo puede registrar o editar mascotas de su propia cuenta
            foreach ($ch['upsert'] ?? [] as $p) {
                if (($p['ownerId'] ?? '') !== $u['owner_id']) fail('Solo puede registrar mascotas en su propia cuenta.', 403);
                $ex = db()->prepare('SELECT owner_id FROM pets WHERE id = ?'); $ex->execute([(string)($p['id'] ?? '')]);
                $actual = $ex->fetchColumn();
                if ($actual !== false && $actual !== $u['owner_id']) fail('La mascota no pertenece a su cuenta.', 403);
                if (mb_strlen(trim((string)($p['nombre'] ?? ''))) < 1) fail('Escriba el nombre de la mascota.');
                if (!in_array($p['especie'] ?? '', ['Perro', 'Gato', 'Otro'], true)) fail('Especie no válida.');
            }
            continue;
        }
        foreach ($ch['upsert'] ?? [] as $a) {
            $ex = db()->prepare('SELECT COUNT(*) FROM appointments WHERE id = ?'); $ex->execute([(string)($a['id'] ?? '')]);
            if ($ex->fetchColumn()) fail('Solo puede crear nuevas solicitudes de cita.', 403);
            $own = db()->prepare('SELECT COUNT(*) FROM pets WHERE id = ? AND owner_id = ?'); $own->execute([(string)($a['petId'] ?? ''), $u['owner_id']]);
            if (!$own->fetchColumn()) fail('La mascota no pertenece a su cuenta.', 403);
            if (($a['estado'] ?? '') !== 'Solicitada' || !empty($a['vetId'])) fail('Solicitud de cita no válida.', 403);
            if (($a['fecha'] ?? '') <= date('Y-m-d')) fail('La fecha de la cita debe ser a partir de mañana.');
        }
    }
}
