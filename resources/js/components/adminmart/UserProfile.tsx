import { LogOut, User } from 'lucide-react';
import { useContext } from 'react';
import { SidebarFooter } from '../ui/sidebar';
import { SidebarContext } from './Sidebar';

interface ProfileProps {
    userName?: string;
    designation?: string;
    userimg?: string;
    isCollapse?: boolean;
    onLogout?: () => void;
    ClassName?: string;
}

export const AMProfile = ({ userName = '', designation = '', userimg = '', isCollapse = false, onLogout, ClassName = '' }: ProfileProps) => {
    const customizer = useContext(SidebarContext);

    return (
        <SidebarFooter>
            {isCollapse ? null : (
                <div
                    className={`flex items-center gap-3 rounded-md p-4 ${ClassName}`}
                    style={{ backgroundColor: customizer?.themeSecondaryColor + '20' }}
                >
                    {userimg ? (
                        <img src={userimg} alt="profile" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                        <div className="bg-sidebar-primary/20 flex h-10 w-10 items-center justify-center rounded-full">
                            <User size={20} className="text-sidebar-primary" />
                        </div>
                    )}
                    <div>
                        <p className="text-sidebar-foreground text-sm font-medium">{userName}</p>
                        <p className="text-sidebar-foreground/50 text-xs">{designation}</p>
                    </div>
                    <div className="ml-auto">
                        <button onClick={onLogout} className="hover:bg-sidebar-accent rounded-md p-2 transition-colors">
                            <LogOut size={18} className="text-sidebar-primary cursor-pointer" />
                        </button>
                    </div>
                </div>
            )}
        </SidebarFooter>
    );
};
