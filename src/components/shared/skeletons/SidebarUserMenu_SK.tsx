import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

/** Stands in for the sidebar user menu until the stored user has been read on the client. */
export function SidebarUserMenu_SK() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none border border-sidebar-border bg-surface-low group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent"
        >
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="sidebar-label grid min-w-0 flex-1 gap-1.5">
            <Skeleton className="h-3.5 w-24 max-w-full" />
            <Skeleton className="h-3 w-32 max-w-full" />
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
