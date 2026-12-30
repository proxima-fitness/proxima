-- SPDX-License-Identifier: AGPL-3.0-only
-- Make account deletion remove all of a user's data.
--
-- Deleting an auth.users row fires handle_delete_user(), which deletes the
-- public.users row. Ten foreign keys pointed at public.users without
-- ON DELETE CASCADE, so that delete failed for anyone with consents, workouts, etc.
-- This also removes the user's API keys from the Vault.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE public.user_consents
    DROP CONSTRAINT user_consents_user_id_fkey1,
    ADD CONSTRAINT user_consents_user_id_fkey1
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.workouts
    DROP CONSTRAINT workout_history_user_id_fkey,
    ADD CONSTRAINT workout_history_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.hevy_workouts_count
    DROP CONSTRAINT hevy_workouts_count_user_id_fkey,
    ADD CONSTRAINT hevy_workouts_count_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.hevy_body_measurements_count
    DROP CONSTRAINT hevy_body_measurements_count_user_id_fkey,
    ADD CONSTRAINT hevy_body_measurements_count_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.program_history
    DROP CONSTRAINT program_history_user_id_fkey,
    ADD CONSTRAINT program_history_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.program_schedule_history
    DROP CONSTRAINT program_schedule_history_user_id_fkey,
    ADD CONSTRAINT program_schedule_history_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.program_workout_exercises_history
    DROP CONSTRAINT program_workout_exercises_history_user_id_fkey,
    ADD CONSTRAINT program_workout_exercises_history_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.reports
    DROP CONSTRAINT reports_user_id_fkey,
    ADD CONSTRAINT reports_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.blocked_users
    DROP CONSTRAINT blocked_users_user_id_fkey,
    DROP CONSTRAINT blocked_users_blocked_id_fkey,
    ADD CONSTRAINT blocked_users_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
    ADD CONSTRAINT blocked_users_blocked_id_fkey
        FOREIGN KEY (blocked_id) REFERENCES public.users(id) ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION public.handle_delete_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
    DELETE FROM vault.secrets
    WHERE name IN (
        'hevy_api_key_' || OLD.id::text,
        'proxima_api_key_' || OLD.id::text
    );

    DELETE FROM public.users WHERE id = OLD.id;

    RETURN OLD;
END;
$function$;

COMMIT;