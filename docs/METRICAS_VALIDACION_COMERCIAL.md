# Validación comercial: consultas de solo lectura

No se han ejecutado estas consultas. Ejecutar con un rol PostgreSQL de solo lectura y revisar resultados antes de compartirlos. No incluir correos, tokens de compra ni identificadores externos en los resultados compartidos. `is_internal` todavía no permite excluir las cuentas antiguas hasta haberlas clasificado. Estas consultas identifican candidatos, no prueban por sí solas el primer cliente real ni certifican importes o entornos.

## Cobertura por proveedor, plan y estado

```sql
BEGIN READ ONLY;
SELECT s.provider, p.billing_interval, p.interval_count, s.status,
       CASE WHEN s.current_period_end > now() THEN 'periodo vigente' ELSE 'periodo vencido o desconocido' END AS periodo,
       CASE WHEN s.cancel_at_period_end THEN 'cancelación programada' ELSE 'sin cancelación programada' END AS renovacion,
       CASE WHEN s.provider = 'APPLE' AND s.provider_subscription_id LIKE 'Production:%' THEN 'Apple Production'
            WHEN s.provider = 'APPLE' AND s.provider_subscription_id LIKE 'Sandbox:%' THEN 'Apple Sandbox'
            ELSE 'entorno no demostrado por la fila' END AS entorno,
       count(DISTINCT s.user_id) AS usuarios, count(*) AS registros
FROM subscriptions s JOIN plans p ON p.id = s.plan_id
JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL
GROUP BY 1,2,3,4,5,6,7 ORDER BY 1,2,4,5,6,7;
COMMIT;
```

## Primeros candidatos anuales y evidencia de pagos

```sql
BEGIN READ ONLY;
SELECT s.id AS subscription_id, s.user_id, s.provider, s.status,
       s.started_at, s.current_period_end, s.cancel_at_period_end,
       s.price_amount, s.currency, p.billing_interval, p.interval_count,
       CASE WHEN s.provider = 'APPLE' AND s.provider_subscription_id LIKE 'Production:%' THEN 'Apple Production'
            WHEN s.provider = 'APPLE' AND s.provider_subscription_id LIKE 'Sandbox:%' THEN 'Apple Sandbox'
            ELSE 'no demostrado' END AS entorno,
       min(sp.paid_at) FILTER (WHERE sp.provider = s.provider AND sp.amount > 0) AS primer_pago_registrado,
       count(sp.id) FILTER (WHERE sp.provider = s.provider AND sp.amount > 0) AS pagos_positivos_registrados,
       (to_jsonb(u)->>'is_internal')::boolean AS marcado_interno
FROM subscriptions s
JOIN plans p ON p.id = s.plan_id AND p.billing_interval = 'YEAR'
JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL
LEFT JOIN subscription_payments sp ON sp.subscription_id = s.id AND sp.user_id = s.user_id
GROUP BY s.id, s.user_id, s.provider, s.status, s.started_at, s.current_period_end,
         s.cancel_at_period_end, s.price_amount, s.currency, s.provider_subscription_id,
         p.billing_interval, p.interval_count, u.id
ORDER BY primer_pago_registrado NULLS LAST, s.started_at NULLS LAST, s.id
LIMIT 50;
COMMIT;
```

Cruzar candidatos con la transacción del proveedor y su entorno real, fecha de primer cobro, oferta gratuita, reembolsos y sustituciones de plan. Apple y Google no alimentan necesariamente `subscription_payments`; ausencia de fila no es ausencia de pago. `started_at` puede ser actualizado o referirse a un periodo y no demuestra el primer cobro histórico. No usar orden de ID como evidencia cronológica. Los importes de Google proceden del catálogo; Apple puede usar el catálogo como respaldo. Stripe guarda precio de lista, no necesariamente el importe recurrente neto de descuentos. Ninguna de estas consultas demuestra que el historial esté completo.

## Pasos propuestos de despliegue, tras aprobación explícita

1. Verificar copia de seguridad, revisar ambas migraciones 043 y 044 y probar restauración y plan de reversión en un entorno aislado. La migración 043 está aprobada en principio; la ejecución en producción no está autorizada.
2. Aplicar migraciones en staging con su procedimiento habitual y desplegar allí API y web; comprobar permisos, cifras, codificación, estados vacíos y tamaños de pantalla.
3. Clasificar cuentas internas existentes con un procedimiento administrativo auditado, sin confundir accesos manuales con cuentas internas. La migración no realiza clasificación retrospectiva.
4. Validar la evidencia de proveedor, entorno, promociones, reembolsos y precios, y establecer cómo guardar esos datos antes de anunciar clientes o MRR definitivos. Los snapshots guardan el estado y cobertura disponibles, no arreglan información incompleta.
5. Tras autorización de producción, aplicar las migraciones revisadas con el procedimiento operativo y desplegar la API y luego la web. Verificar acceso exclusivo de administradores y ausencia de errores.
6. Programar de manera separada el comando compilado `node dist/scripts/captureAdminMetrics.js --capture-today`, con la configuración habitual de la API y un rol con lectura de métricas e inserción únicamente en la tabla de snapshots. Programar en horario de Ciudad de México, supervisar fallos y días ausentes. No se programa automáticamente ni se ejecuta en el arranque. La primera captura diaria gana; reintentos no modifican snapshots previos.
