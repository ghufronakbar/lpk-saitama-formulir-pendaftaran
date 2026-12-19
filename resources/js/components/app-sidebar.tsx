import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    CreditCard,
    FileText,
    LayoutGrid,
    UsersRound,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as applicationsIndex } from '@/routes/dashboard/applications';
import { index as batchesIndex } from '@/routes/dashboard/batches';
import { edit as paymentEdit } from '@/routes/dashboard/payment';
import { index as termsIndex } from '@/routes/dashboard/terms';
import type { NavItem } from '@/types';

const adminNavItems: NavItem[] = [
    {
        title: 'Ringkasan',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Pendaftar',
        href: applicationsIndex(),
        icon: UsersRound,
        matchChildren: true,
    },
    {
        title: 'Angkatan',
        href: batchesIndex(),
        icon: CalendarDays,
    },
    {
        title: 'Pembayaran',
        href: paymentEdit(),
        icon: CreditCard,
    },
    {
        title: 'Dokumen & S&K',
        href: termsIndex(),
        icon: FileText,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={adminNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
