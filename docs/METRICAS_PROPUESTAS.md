# Propuestas de datos para métricas

Estas propuestas requieren revisión antes de aplicar cualquier cambio de esquema. No se han ejecutado.

## Identificación interna

```sql
BEGIN;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_internal BOOLEAN NOT NULL DEFAULT FALSE;
COMMIT;
```

El valor inicial no identifica cuentas históricas; un administrador debe revisar y marcar explícitamente las cuentas correspondientes. El acceso MANUAL no implica ser interno. Mientras la revisión esté incompleta, las cifras comerciales no son definitivas. La gestión de esta marca requiere una interfaz o procedimiento administrativo auditado que no se incluye en esta fase.

## Snapshots diarios (propuesta independiente)

Crear una tabla de agregados con `snapshot_date date`, `timezone text`, `metric_version integer`, `captured_at timestamptz`, `payload jsonb` y clave primaria `(snapshot_date, timezone, metric_version)`. El payload debe guardar importes por moneda, cobertura y estado de disponibilidad, sin datos personales. Un trabajo programado en horario de Ciudad de México calcularía las mismas métricas de solo lectura y ejecutaría `INSERT ... ON CONFLICT ... DO NOTHING` en una transacción independiente. La primera captura exitosa del día es inmutable; reintentos no duplican ni alteran datos. Registrar fallos y supervisar días ausentes; no rellenar retrospectivamente con valores inventados. Una nueva definición usa otra versión. El trabajo no actualiza suscripciones, pagos ni accesos. Requiere migración, despliegue y planificación separados, sujetos a revisión.

## Información adicional necesaria

Las pruebas originales pueden ser alteradas por concesiones manuales; se requiere conservar sus fechas originales. Se necesita un libro de cobros y reembolsos confirmado y deduplicado para todos los proveedores, identificación de entorno de prueba y procedencia del precio real, y eventos históricos de estado y actividad. Los snapshots no reconstruyen el pasado ni reparan fuentes incompletas. Las fechas y transacciones deben preservarse antes de habilitar las cohortes de 0, 7 y 30 días y los indicadores comerciales definitivos.
