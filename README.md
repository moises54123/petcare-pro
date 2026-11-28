# PetCare Pro

Sistema web de gestión centralizada para centros veterinarios y hospedaje de mascotas (Grupo No. 1).

- **Frontend:** HTML, CSS y JavaScript (aplicación de una sola página, sin librerías externas).
- **Backend:** API en PHP 8 con PDO.
- **Base de datos:** MySQL / MariaDB con 22 tablas relacionadas.
- **Seguridad:** inicio de sesión con contraseñas cifradas (`password_hash`), sesiones de PHP y permisos por rol validados en el servidor.
- **Varios usuarios a la vez:** todos trabajan sobre la misma base de datos, y la pantalla se actualiza sola cada 20 segundos con los cambios de los demás.

## Instalación con XAMPP

1. Abre el panel de XAMPP y enciende **Apache** y **MySQL**.
2. Copia la carpeta `petcare` dentro de `C:\xampp\htdocs\`.
3. Abre http://localhost/petcare/install.php y pulsa **Instalar ahora**. Se crean la base de datos `petcare_pro`, las tablas, el personal y los usuarios iniciales.
4. Entra a http://localhost/petcare/ con el usuario `admin`. La primera vez el sistema ofrece cargar los datos de ejemplo.

Si tu MySQL tiene contraseña o usa otro puerto, cambia los datos en `api/config.php`.

Como alternativa al paso 3, puedes importar `database/schema.sql` en phpMyAdmin. En ese caso los usuarios se crean igual al abrir `install.php`.

## Usuarios iniciales

| Usuario | Contraseña | Rol |
|---|---|---|
| admin | admin123 | Administrador / Dueño |
| crivera, atorres, lgomez | petcare123 | Veterinario |
| psanchez, druiz | petcare123 | Encargado de hospedaje / Cuidador |
| mlopez | petcare123 | Recepcionista |
| jperez, sramirez, cherrera | cliente123 | Cliente (portal) |

Los usuarios de cliente funcionan después de cargar los datos de ejemplo. Cambia las contraseñas desde **Usuarios y permisos** (administrador) o desde **Cambiar contraseña**, en el menú lateral.

## Módulos

| Módulo | Qué incluye |
|---|---|
| 1. Clínica | Historial clínico digital, agenda de citas con asignación automática de veterinario, recetario digital (impresión, WhatsApp y correo) |
| 2. Hospedaje | Mapa de disponibilidad en tiempo real, check-in y check-out con inventario de pertenencias, bitácora diaria con fotos, alertas sanitarias que bloquean reservas si las vacunas no están al día |
| 3. CRM | Perfil unificado del propietario, ficha multimascota con alertas especiales, portal del cliente |
| 4. Inventario | Stock unificado, alertas de bajo stock y vencimiento, trazabilidad (descuento automático en consultas y hospedaje) |
| 5. Facturación / POS | Cuenta unificada (clínica + hotel + productos + servicios), pago dividido en varias formas, comprobantes con impuesto configurable |
| 6. Comunicación | Recordatorios automáticos de vacunas, desparasitaciones, citas y reservas; reporte diario de la estancia al dueño |
| 7. Dashboard | Ocupación por temporada, ingresos por área y servicios más frecuentes |
| Usuarios | Alta de usuarios del personal y del portal, aprobación de cuentas nuevas, activar o desactivar, restablecer contraseñas, matriz de permisos |
| Cuentas | Crear una cuenta desde el inicio eligiendo el rol (las del personal requieren aprobación del administrador) y recuperar la contraseña con una pregunta de seguridad |
| Portal del cliente | El dueño registra y edita sus mascotas, ve vacunas, citas, recetas y pagos, y solicita citas |

## Estructura

```
petcare/
├── index.html            interfaz
├── install.php           instalador (ejecutar una vez)
├── css/styles.css
├── js/data.js            conexión con la API y datos de ejemplo
├── js/app.js             vistas, reglas de negocio y eventos
├── api/config.php        datos de conexión a MySQL
├── api/lib.php           acceso a datos, mapeo de tablas y permisos
├── api/index.php         API: login, datos, guardado, usuarios
└── database/schema.sql   esquema de la base de datos
```

## Notas

- El sistema debe abrirse desde `http://localhost/...`, no con doble clic sobre `index.html`.
- Los recordatorios y recetas se abren listos en WhatsApp, SMS o correo con un clic. El envío sin intervención requiere contratar la API de WhatsApp Business o un servicio de SMS.
- Para volver a los datos de ejemplo: **Usuarios y permisos → Restablecer datos de ejemplo**. Se borran los datos del centro, pero se conservan los usuarios y el personal.
