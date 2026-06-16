import { ElementType, ReactNode } from 'react';

interface LinksProps {
    component?: ElementType;
    children: ReactNode;
    to?: string;
    href?: string;
    [key: string]: unknown;
}

function Links({ component: Component = 'a', children, to, href, ...props }: LinksProps) {
    return (
        <Component {...props} to={to} href={href ?? to} style={{ textDecoration: 'none' }}>
            {children}
        </Component>
    );
}

export default Links;
