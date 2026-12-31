-- SPDX-License-Identifier: AGPL-3.0-only

-- Clear the weak-password gate after Password reset (ADR 0039 / 04).
-- Authenticated users cannot DELETE the table row. This definer function
-- deletes only auth.uid()'s row. Direct table DELETE stays revoked.

CREATE OR REPLACE FUNCTION public.clear_weak_password_gate()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_uid uuid := (SELECT auth.uid());
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'authentication required';
    END IF;

    DELETE FROM public.weak_password_gates
    WHERE user_id = v_uid;
END;
$function$;

REVOKE ALL ON FUNCTION public.clear_weak_password_gate() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clear_weak_password_gate() FROM anon;
GRANT EXECUTE ON FUNCTION public.clear_weak_password_gate() TO authenticated;
GRANT EXECUTE ON FUNCTION public.clear_weak_password_gate() TO service_role;
