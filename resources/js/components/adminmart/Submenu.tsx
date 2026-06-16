import * as React from 'react';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../ui/collapsible';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../ui/sidebar';
import { SidebarContext } from './Sidebar';
import { cn } from '@/lib/utils';
import styles from './styles/submenu.module.css';

type SubmenuProps = {
    children: React.ReactNode;
    title?: string;
    icon?: React.ReactNode;
    borderRadius?: string;
    textFontSize?: string;
    disabled?: boolean;
    ClassName?: string;
};

export function AMSubmenu({
    title,
    children,
    icon,
    textFontSize = 'text-sm',
    disabled = false,
    borderRadius = 'rounded-md',
    ClassName = '',
}: SubmenuProps) {
    const [open, setOpen] = React.useState(false);
    const customizer = React.useContext(SidebarContext);

    return (
        <div className={cn('w-full', ClassName)}>
            <Collapsible open={open} onOpenChange={setOpen} className="flex flex-col">
                <CollapsibleTrigger asChild>
                    <button
                        disabled={disabled}
                        onClick={() => setOpen(!open)}
                        className={cn(
                            'side_sub transition-all duration-200 ease-in-out flex items-center gap-3 w-full',
                            styles.shadcn_sub_menu,
                            borderRadius,
                            open && 'bg-primary text-white',
                            customizer?.animation && 'hover:translate-x-1',
                            !disabled && !open && 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:text-sidebar-accent-foreground',
                            disabled && 'cursor-not-allowed opacity-50',
                            !disabled && 'cursor-pointer',
                        )}
                    >
                        <div className="flex items-center justify-between w-full px-3 py-2">
                            <div className="flex items-center gap-3">
                                <span className="text-inherit">{icon ?? <span className="size-4" />}</span>
                                {!customizer?.isCollapse && (
                                    <span className={cn(textFontSize, 'truncate leading-tight')}>{title}</span>
                                )}
                            </div>
                            {!customizer?.isCollapse && (open ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
                        </div>
                    </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="flex flex-col">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {React.Children.map(children, (child, index) => (
                                <SidebarMenuItem key={index}>
                                    <SidebarMenuButton asChild>{child}</SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </CollapsibleContent>
            </Collapsible>
        </div>
    );
}
