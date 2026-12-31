// SPDX-License-Identifier: AGPL-3.0-only

/* eslint-disable @next/next/no-img-element */
/**
 * @module (app)/auth/forgot-password/enter-code/page
 *
 * Signed-out **Password reset** code page. The recovery email links here.
 * Sits at src/app/(app)/auth/forgot-password/enter-code/page.tsx;
 * route "/auth/forgot-password/enter-code".
 *
 * Depends on: ForgotPasswordEnterCodeForm, sign-in-return, public images.
 * Used by: Next.js (route "/auth/forgot-password/enter-code").
 */

import { ForgotPasswordEnterCodeForm } from '@/components/auth/forgot-password-enter-code-form'
import { sanitizeSignInReturn } from '@/lib/sign-in-return'
import { ai_program_builder } from 'public'

type TPageProps = {
  searchParams: Promise<{ email?: string; next?: string }> | { email?: string; next?: string };
};

/**
 * Enter-code page; passes email and sanitized **Sign-in return** from search params.
 *
 * @param props - Page props; searchParams may be Promise or plain object (Next compat).
 */
export default async function Page(props: TPageProps) {
  const searchParams = await Promise.resolve(props.searchParams);
  const next = sanitizeSignInReturn(searchParams?.next);
  const email = searchParams?.email?.trim() ?? "";

  return (
    <div className="bg-white dark:bg-darkGray flex flex-row sm:min-h-svh w-full items-center justify-around gap-24 md:p-10">
      <div className="w-full pr-12 max-sm:pr-0 max-w-md">
        <ForgotPasswordEnterCodeForm initialEmail={email} redirectPath={next} />
      </div>
    <div className={ `w-[50%] relative max-sm:hidden` } >
        <img src={ (ai_program_builder).src } alt="Program Creator Image" className="relative z-5" />
        {/* gradient start */}
        <div className="absolute z-0 w-[40%] h-[35%] top-0 pink__gradient" />
        <div className="absolute z-1 w-[80%] h-[80%] rounded-full white__gradient bottom-40" />
        <div className="absolute z-0 w-[50%] h-[50%] right-20 bottom-20 blue__gradient" />
        {/* gradient end */}
    </div>
    </div>
  )
}
