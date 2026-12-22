"use server";

import { cookies } from "next/headers";

import { getActionTranslations } from "@/i18n/get-action-translations";
import { clearAuthCookiesFromStore } from "@/lib/api";
import { setAuthCookies } from "@/lib/auth";
import type { ActionResult } from "@/lib/forms";
import { runAction } from "@/lib/forms/server";
import { login, logout } from "@/services/auth";
import type { AuthUser } from "@/types/auth";
import { createLoginSchema } from "@/validations/auth";

export async function loginAction(
  input: unknown,
  locale: string,
): Promise<ActionResult<AuthUser>> {
  const t = await getActionTranslations(locale, "Auth.loginForm");
  const loginSchema = createLoginSchema(t);

  const result = await runAction({
    schema: loginSchema,
    input,
    handler: async (data) => {
      const response = await login(data);

      if (response.success && response.data) {
        const cookieStore = await cookies();
        setAuthCookies(
          cookieStore,
          response.data.accessToken,
          response.data.refreshToken,
        );
      }

      return response;
    },
  });

  if (result.success && result.data?.id && result.data.email) {
    return {
      success: result.success,
      statusCode: result.statusCode,
      message: result.message,
      data: {
        id: result.data.id,
        email: result.data.email,
        role: result.data.role,
        fullName: result.data.fullName ?? null,
        avatar: result.data.avatar ?? null,
      },
    };
  }

  return {
    success: result.success,
    statusCode: result.statusCode,
    message: result.message,
    errors: result.errors,
  };
}

/**
 * Best-effort backend logout, then always clear the auth cookies. Succeeds even
 * when the backend call fails, so the user is never stuck signed in on this device.
 */
export async function logoutAction(): Promise<ActionResult<null>> {
  try {
    const response = await logout();

    return {
      success: true,
      statusCode: response.statusCode || 200,
      message: response.success ? response.message : "",
      data: null,
    };
  } finally {
    await clearAuthCookiesFromStore();
  }
}
