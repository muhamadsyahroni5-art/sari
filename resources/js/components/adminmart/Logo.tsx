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
            <div
                className={`flex min-h-[50px] w-full overflow-hidden py-2 whitespace-nowrap ${customizer?.direction === 'rtl' && customizer?.isCollapse === false ? 'rtl:scale-x-[-1]' : ''} justify-start`}
            >
                <Links href={href} component={component} to={href} className={`flex ${customizer?.direction === 'rtl' ? 'justify-end' : ''}`}>
                    {children ? <span className="text-sidebar-foreground text-lg font-bold">{children}</span> : null}
                </Links>
            </div>
        </SidebarHeader>
    );
};
