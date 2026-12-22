"use client";

import { useTranslations } from "next-intl";

import { logoutAction } from "@/actions/auth";
import { useRouter } from "@/i18n/navigation";
import { clearAuthUser } from "@/lib/auth/user-storage";
import { ConfirmDialog, type ActionResult } from "@/lib/forms";

type LogoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Clears the stored user even if the action throws, so the menu never shows a signed-out user. */
async function logoutAndClear(): Promise<ActionResult<null>> {
  try {
    return await logoutAction();
  } finally {
    clearAuthUser();
  }
}

export function Logout_DL({ open, onOpenChange }: LogoutDialogProps) {
  const t = useTranslations("Auth.logoutDialog");
  const router = useRouter();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      description={t("description")}
      confirmLabel={t("confirm")}
      variant="destructive"
      action={logoutAndClear}
      actionInput={null}
      onSuccess={() => {
        router.replace("/login");
      }}
    />
  );
}
