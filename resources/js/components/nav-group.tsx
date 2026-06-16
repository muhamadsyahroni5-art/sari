import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';

function hasPermission(permissions: string[] | undefined, item: NavItem): boolean {
    if (!item.perm && !item.perms) return true;
    if (!permissions) return false;
    if (item.perm && permissions.includes(item.perm)) return true;
    if (item.perms && item.perms.some((p) => permissions.includes(p))) return true;
    return false;
}

interface NavGroupProps {
    title: string;
    icon?: React.ComponentType<{ className?: string }>;
    items: NavItem[];
    defaultOpen?: boolean;
}

function NavItemLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
    return (
        <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive}>
                <Link href={item.url} prefetch className="group/menu-link">
                    {item.icon && (
                        <item.icon
                            className={`size-4.5 shrink-0 transition-all duration-200 ${
                                isActive ? 'text-white' : 'text-sidebar-foreground/60 group-hover/menu-link:translate-x-0.5'
                            }`}
                        />
                    )}
                    <span>{item.title}</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

export function NavGroup({ title, icon: Icon, items, defaultOpen = false }: NavGroupProps) {
    const { auth } = usePage<SharedData>().props;
    const page = usePage();
    const permissions = auth.permissions ?? [];
    const visibleItems = items.filter((item) => hasPermission(permissions, item));

    if (visibleItems.length === 0) return null;

    const isActive = visibleItems.some((item) => page.url.startsWith(item.url));

    const activeItem = visibleItems
        .filter((item) => page.url === item.url || page.url.startsWith(item.url + '/'))
        .sort((a, b) => b.url.length - a.url.length)[0];

    if (visibleItems.length === 1) {
        const item = visibleItems[0];
        return (
            <SidebarGroup>
                <SidebarMenu>
                    <NavItemLink item={item} isActive={item === activeItem} />
                </SidebarMenu>
            </SidebarGroup>
        );
    }

    return (
        <Collapsible defaultOpen={defaultOpen || isActive} className="group/collapsible">
            <SidebarGroup>
                <SidebarGroupLabel asChild>
                    <CollapsibleTrigger className="text-sidebar-foreground/40 hover:text-sidebar-foreground/70 flex w-full items-center gap-3 px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors">
                        {Icon && <Icon className="size-3.5 shrink-0" />}
                        <span className="flex-1 text-left">{title}</span>
                        <ChevronDown className="text-sidebar-foreground/30 size-3 shrink-0 -rotate-90 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-0" />
                    </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden transition-all">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {visibleItems.map((item) => (
                                <NavItemLink key={item.title} item={item} isActive={item === activeItem} />
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </CollapsibleContent>
            </SidebarGroup>
        </Collapsible>
    );
}
