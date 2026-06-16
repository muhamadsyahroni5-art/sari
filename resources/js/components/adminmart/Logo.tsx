import React from 'react';
import { SidebarHeader } from '../ui/sidebar';
import Links from './Links';
import { SidebarContext } from './Sidebar';

type LogoProps = {
    children?: React.ReactNode;
    img?: string;
    href?: string;
    component?: React.ElementType;
};

export const AMLogo = ({ children, img, href = '/', component }: LogoProps) => {
    const customizer = React.useContext(SidebarContext);

    return (
        <SidebarHeader>
            <div className={`min-h-[50px] overflow-hidden flex w-full whitespace-nowrap py-2 ${customizer?.direction === 'rtl' && customizer?.isCollapse === false ? 'rtl:scale-x-[-1]' : ''} justify-start`}>
                <Links href={href} component={component} to={href} className={`flex ${customizer?.direction === 'rtl' ? 'justify-end' : ''}`}>
                    {children ? (
                        <span className="text-sidebar-foreground font-bold text-lg">{children}</span>
                    ) : null}
                </Links>
            </div>
        </SidebarHeader>
    );
};
