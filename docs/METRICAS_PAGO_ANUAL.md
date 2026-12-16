# Validación del pago anual de Stripe

Consulta de solo lectura. Usar el mismo procedimiento SSH con `backend` y `DATABASE_URL` que se utilizó para las métricas; no imprimir la URL, referencias, correos ni identificadores. Devuelve importes en unidades menores, agrupados por fecha, moneda y modo registrado en la base (este último no existe todavía). Puede devolver varias filas; ninguna demuestra que la factura sea Live.

```sql
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT (sp.paid_at AT TIME ZONE 'America/Mexico_City')::date AS fecha_mexico,
       TRIM(sp.currency) AS moneda,
       sp.amount AS importe_en_unidades_menores,
       p.billing_interval AS intervalo,
       p.interval_count AS cantidad_intervalos,
       COUNT(*) AS pagos_registrados,
       COUNT(DISTINCT sp.user_id) AS usuarios
FROM subscription_payments sp
JOIN subscriptions s ON s.id = sp.subscription_id AND s.user_id = sp.user_id
JOIN plans p ON p.id = s.plan_id
JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL
WHERE sp.provider = 'STRIPE' AND s.provider = 'STRIPE'
  AND sp.amount > 0 AND p.billing_interval = 'YEAR'
GROUP BY 1,2,3,4,5 ORDER BY 1,2,3;
COMMIT;
```

En Stripe Dashboard seleccionar explícitamente modo Live y localizar el pago por fecha e importe, sin publicar datos personales. Confirmar moneda, estado de pago, factura/suscripción, cancelación y reembolsos. Una coincidencia por fecha e importe no prueba por sí sola correspondencia: la referencia de factura almacenada debe cotejarse de manera privada con Stripe, sin copiarla al chat. Los importes efectivamente cobrados no son necesariamente el precio recurrente después de descuentos.

## Preparación de producción

Las migraciones 043 (marca interna) y 044 (snapshots) son aditivas; `is_internal DEFAULT FALSE` no clasifica las cuentas existentes. El snapshot es inmutable por fecha, zona y versión y usa `ON CONFLICT DO NOTHING`. No hay historial reconstruido. La producción no ha sido modificada.

El repositorio no contiene el archivo Docker Compose real ni permite verificar los nombres de servicios web, rutas de despliegue, herramienta de migraciones, política de respaldo, zona horaria del programador o privilegios. Por ello no se puede proporcionar con seguridad un bloque exacto de migración, despliegue y cron que sea ejecutable en ese servidor sin inspeccionar esa configuración. Antes de preparar esos comandos, aportar salida sin secretos de `docker compose config --services` y la ruta de trabajo, además del procedimiento de migración y despliegue usado por el proyecto. No ejecutar `docker compose config` sin filtros porque podría revelar secretos.

La captura, una vez aprobados el despliegue y su programación, es `node dist/scripts/captureAdminMetrics.js --capture-today` ejecutado en la configuración de la API. Comprobar que la fecha corresponde a Ciudad de México, que la tabla existe y que se supervisan fallos; el comando requiere acceso a la base y su entorno habitual.
