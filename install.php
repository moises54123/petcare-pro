<?php
/* =========================================================
   PetCare Pro — Instalador
   Crea la base de datos, las tablas, el personal y los
   usuarios iniciales. Ejecutar una sola vez:
   http://localhost/petcare/install.php
   ========================================================= */
declare(strict_types=1);
$CFG = require __DIR__ . '/api/config.php';

$STAFF = [
    ['u1', 'Laura Méndez', 'admin', 'Administradora / Dueña', ''],
    ['v1', 'Dr. Carlos Rivera', 'vet', 'Veterinario', 'Medicina general'],
    ['v2', 'Dra. Ana Torres', 'vet', 'Veterinaria', 'Cirugía y traumatología'],
    ['v3', 'Dr. Luis Gómez', 'vet', 'Veterinario', 'Medicina general y felinos'],
    ['h1', 'Pedro Sánchez', 'hotel', 'Encargado de hospedaje', ''],
    ['h2', 'Daniela Ruiz', 'hotel', 'Cuidadora', ''],
    ['r1', 'María López', 'recep', 'Recepcionista', ''],
];
// usuario, contraseña inicial, rol, staff_id, owner_id
$USERS = [
    ['admin', 'admin123', 'admin', 'u1', null],
    ['crivera', 'petcare123', 'vet', 'v1', null],
    ['atorres', 'petcare123', 'vet', 'v2', null],
    ['lgomez', 'petcare123', 'vet', 'v3', null],
    ['psanchez', 'petcare123', 'hotel', 'h1', null],
    ['druiz', 'petcare123', 'hotel', 'h2', null],
    ['mlopez', 'petcare123', 'recep', 'r1', null],
    ['jperez', 'cliente123', 'cliente', null, 'o1'],
    ['sramirez', 'cliente123', 'cliente', null, 'o2'],
    ['cherrera', 'cliente123', 'cliente', null, 'o6'],
];

$done = false; $error = ''; $already = false; $log = [];
try {
    $opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION];
    $base = "mysql:host={$CFG['db_host']};port={$CFG['db_port']};charset=utf8mb4";
    // En hosting compartido la base ya existe (se crea en el panel) y no hay permiso para crear bases:
    // primero se intenta conectar directamente a ella; solo en un servidor local se crea si falta.
    $exists = true;
    try {
        $pdo = new PDO("$base;dbname={$CFG['db_name']}", $CFG['db_user'], $CFG['db_pass'], $opts);
    } catch (PDOException $e) {
        if (!str_contains($e->getMessage(), 'Unknown database')) throw $e;
        $exists = false;
        $pdo = new PDO($base, $CFG['db_user'], $CFG['db_pass'], $opts);
    }
    if ($exists) {
        $t = $pdo->query("SHOW TABLES LIKE 'users'")->fetchColumn();
        if ($t && $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn() > 0) $already = true;
    }
    if (!$already && $_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!$exists) {
            $pdo->exec("CREATE DATABASE `{$CFG['db_name']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        }
        $pdo->exec("USE `{$CFG['db_name']}`");
        $sql = preg_replace('/^--.*$/m', '', file_get_contents(__DIR__ . '/database/schema.sql'));
        foreach (array_filter(array_map('trim', preg_split('/;\s*$/m', $sql))) as $stmt) {
            if (preg_match('/^(CREATE DATABASE|USE)\b/i', $stmt)) continue; // la base ya está seleccionada
            $pdo->exec($stmt);
        }
        $log[] = 'Base de datos y 22 tablas creadas.';
        if (!$pdo->query('SELECT COUNT(*) FROM settings')->fetchColumn()) {
            $pdo->prepare('INSERT INTO settings (id, clinica, direccion, telefono, rnc, impuesto, moneda) VALUES (1, ?, ?, ?, ?, 18, ?)')
                ->execute(['PetCare Pro — Centro Veterinario y Hotel', 'Av. Principal 100, Ciudad', '+1 555 010 0000', '1-01-00000-1', '$']);
            $log[] = 'Configuración inicial del centro guardada.';
        }
        $st = $pdo->prepare('INSERT IGNORE INTO staff (id, nombre, rol, cargo, especialidad) VALUES (?, ?, ?, ?, ?)');
        foreach ($STAFF as $s) $st->execute($s);
        $log[] = count($STAFF) . ' miembros del personal registrados.';
        $st = $pdo->prepare('INSERT IGNORE INTO users (username, password_hash, rol, staff_id, owner_id) VALUES (?, ?, ?, ?, ?)');
        foreach ($USERS as [$u, $p, $r, $sid, $oid]) $st->execute([$u, password_hash($p, PASSWORD_DEFAULT), $r, $sid, $oid]);
        $log[] = count($USERS) . ' usuarios creados con contraseña cifrada.';
        $done = true;
    }
} catch (Throwable $e) {
    $error = $e->getMessage();
}
?><!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Instalar PetCare Pro</title>
<style>
  body { font-family: system-ui, 'Segoe UI', sans-serif; background: #f4f7f6; color: #13201f; margin: 0; padding: 40px 16px; }
  .box { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #e3e9e8; border-radius: 14px; padding: 28px; }
  h1 { margin: 0 0 6px; font-size: 22px; color: #0f766e; }
  .muted { color: #5d6f6d; }
  .btn { display: inline-block; background: #0f766e; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-size: 15px; cursor: pointer; text-decoration: none; }
  .ok { background: #e8f6ec; border: 1px solid #c7e9d2; padding: 12px 14px; border-radius: 10px; color: #14532d; }
  .err { background: #fdecec; border: 1px solid #f6c9c9; padding: 12px 14px; border-radius: 10px; color: #8f1d1d; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 14px; }
  th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #e3e9e8; }
  th { background: #f8fafa; font-size: 12px; text-transform: uppercase; color: #5d6f6d; }
  code { background: #f2f6f5; padding: 1px 6px; border-radius: 4px; }
</style></head><body><div class="box">
<h1>Instalación de PetCare Pro</h1>
<p class="muted">Sistema Web de Gestión Centralizada para Centros Veterinarios y Hospedaje de Mascotas</p>

<?php if ($error): ?>
  <div class="err"><b>No se pudo completar la instalación.</b><br><?= htmlspecialchars($error) ?><br><br>
  Verifique que <b>MySQL</b> esté encendido en el panel de XAMPP y que los datos de <code>api/config.php</code> sean correctos.</div>
<?php elseif ($already): ?>
  <div class="ok"><b>El sistema ya está instalado.</b> Por seguridad, el instalador no vuelve a ejecutarse.</div>
  <p><a class="btn" href="index.html">Ir a PetCare Pro</a></p>
<?php elseif ($done): ?>
  <div class="ok"><b>¡Instalación completada!</b><ul><?php foreach ($log as $l) echo '<li>' . htmlspecialchars($l) . '</li>'; ?></ul></div>
  <h3>Usuarios iniciales</h3>
  <table><tr><th>Usuario</th><th>Contraseña</th><th>Rol</th></tr>
  <?php $roles = ['admin' => 'Administrador', 'vet' => 'Veterinario', 'hotel' => 'Hospedaje', 'recep' => 'Recepcionista', 'cliente' => 'Cliente (portal)'];
  foreach ($USERS as [$u, $p, $r]) echo "<tr><td><code>$u</code></td><td><code>$p</code></td><td>{$roles[$r]}</td></tr>"; ?></table>
  <p class="muted">Al entrar por primera vez como <b>admin</b>, el sistema ofrece cargar los datos de ejemplo (clientes, mascotas, citas, hospedaje, inventario y facturas). Cambie las contraseñas desde <i>Usuarios y permisos</i>.</p>
  <p><a class="btn" href="index.html">Ir a PetCare Pro</a></p>
<?php else: ?>
  <p>Se creará la base de datos <code><?= htmlspecialchars($CFG['db_name']) ?></code> en <code><?= htmlspecialchars($CFG['db_host']) ?></code> con el usuario <code><?= htmlspecialchars($CFG['db_user']) ?></code>, junto con sus tablas, el personal y los usuarios iniciales.</p>
  <form method="post"><button class="btn">Instalar ahora</button></form>
<?php endif; ?>
</div></body></html>
