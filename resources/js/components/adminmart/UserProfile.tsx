import { LogOut, User } from 'lucide-react';
import { SidebarFooter } from '../ui/sidebar';
import { useContext } from 'react';
import { SidebarContext } from './Sidebar';

interface ProfileProps {
    userName?: string;
    designation?: string;
    userimg?: string;
    isCollapse?: boolean;
    onLogout?: () => void;
    ClassName?: string;
}

export const AMProfile = ({
    userName = '',
    designation = '',
    userimg = '',
    isCollapse = false,
    onLogout,
    ClassName = '',
}: ProfileProps) => {
    const customizer = useContext(SidebarContext);

    return (
        <SidebarFooter>
            {isCollapse ? null : (
                <div
                    className={`flex items-center gap-3 p-4 rounded-md ${ClassName}`}
                    style={{ backgroundColor: customizer?.themeSecondaryColor + '20' }}
                >
                    {userimg ? (
                        <img src={userimg} alt="profile" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-sidebar-primary/20 flex items-center justify-center">
                            <User size={20} className="text-sidebar-primary" />
                        </div>
                    )}
                    <div>
                        <p className="text-sm font-medium text-sidebar-foreground">{userName}</p>
                        <p className="text-xs text-sidebar-foreground/50">{designation}</p>
                    </div>
                    <div className="ml-auto">
                        <button onClick={onLogout} className="p-2 hover:bg-sidebar-accent rounded-md transition-colors">
                            <LogOut size={18} className="text-sidebar-primary cursor-pointer" />
                        </button>
                    </div>
                </div>
            )}
        </SidebarFooter>
    );
};
