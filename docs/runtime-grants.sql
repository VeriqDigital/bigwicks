-- DBA only, after all seven migrations, on the dedicated application database.
-- Substitute the approved fresh, unprivileged runtime login throughout.
-- Review PUBLIC changes for other users first. The operator owns the database,
-- schema and migration objects. No default grants for future objects.
BEGIN;

DO $$
BEGIN
  EXECUTE format('REVOKE CREATE, TEMPORARY ON DATABASE %I FROM PUBLIC', current_database());
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO big_wicks_runtime', current_database());
END $$;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO big_wicks_runtime;

REVOKE USAGE ON TYPE public."Role", public."AccountTokenPurpose", public."OrderStatus",
  public."OrderNotificationStatus", public."OrderExportState", public."OrderExportKind" FROM PUBLIC;
GRANT USAGE ON TYPE public."Role", public."AccountTokenPurpose", public."OrderStatus",
  public."OrderNotificationStatus", public."OrderExportState", public."OrderExportKind" TO big_wicks_runtime;

REVOKE EXECUTE ON FUNCTION public.order_sheet_version_immutable(), public.order_export_immutable() FROM PUBLIC;
GRANT SELECT ON public."PricingTier" TO big_wicks_runtime;
GRANT SELECT, INSERT ON public."OrderItem", public."OrderSheetVersion" TO big_wicks_runtime;
GRANT SELECT, INSERT, UPDATE ON public."User", public."Customer", public."AccountToken",
  public."Order", public."OrderSheetActive", public."OrderExport" TO big_wicks_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."ProductPrice", public."LoginRateLimit" TO big_wicks_runtime;
GRANT SELECT, INSERT, DELETE ON public."OrderSheetDraft" TO big_wicks_runtime;

COMMIT;
