import { useContext } from 'react';
import { SidebarGroupLabel } from '../ui/sidebar';
import { SidebarContext } from './Sidebar';

type MenuProps = {
    children?: React.ReactNode;
    subHeading?: string;
    ClassName?: string;
};

export const AMMenu = ({ children, subHeading = 'menu', ClassName }: MenuProps) => {
    const customizer = useContext(SidebarContext);

    return (
        <div>
            <SidebarGroupLabel className={ClassName}>
                {!customizer?.isCollapse ? subHeading : '...'}
            </SidebarGroupLabel>
            <div>{children}</div>
        </div>
    );
};
