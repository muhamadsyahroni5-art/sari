import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useTheme } from '@/components/theme-provider';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { AppSidebar } from '@/components/app-sidebar';
import Profile from './header-profile';
import Messages from './header-messages';

export function AppHeader() {
    const { theme, setTheme } = useTheme();
    const [isSticky, setIsSticky] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsSticky(window.scrollY > 50);
        };

        const handleResize = () => {
            if (window.innerWidth > 1023) {
                setIsOpen(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const toggleMode = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <>
            <header
                className={`sticky top-0 z-[2] ${isSticky ? 'bg-white dark:bg-dark shadow-md fixed w-full' : 'bg-transparent'}`}
            >
                <nav className="rounded-none bg-transparent dark:bg-transparent py-4 px-6 !max-w-full flex justify-between items-center">
                    <span
                        onClick={() => setIsOpen(true)}
                        className="px-15 hover:text-primary dark:hover:text-primary text-foreground dark:text-muted-foreground relative after:absolute after:w-10 after:h-10 after:rounded-full hover:after:bg-lightprimary after:bg-transparent rounded-full xl:hidden flex justify-center items-center cursor-pointer"
                    >
                        <Icon icon="tabler:menu-2" height={20} />
                    </span>

                    <div className="hidden xl:flex items-center gap-2">
                        <div className="flex items-center rounded-md border border-border bg-white dark:bg-transparent px-3 py-2">
                            <Icon icon="tabler:search" height={18} className="text-muted-foreground shrink-0" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="bg-transparent border-none outline-none px-2 text-sm w-48 text-foreground placeholder:text-muted-foreground"
                            />
                            <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-0.5">⌘K</span>
                        </div>
                    </div>

                    <div className="block xl:hidden">
                        <span className="text-sidebar-foreground font-bold text-lg">SIADI</span>
                    </div>

                    <div className="xl:!block !hidden">
                        <div className="flex gap-0 items-center">
                            <div
                                className="hover:text-primary px-15 group dark:hover:text-primary focus:ring-0 rounded-full flex justify-center items-center cursor-pointer text-foreground dark:text-muted-foreground relative"
                                onClick={toggleMode}
                            >
                                <span className="flex items-center justify-center relative after:absolute after:w-10 after:h-10 after:rounded-full after:-top-1/2 group-hover:after:bg-lightprimary">
                                    <Icon icon={theme === 'light' ? 'tabler:moon' : 'solar:sun-bold-duotone'} width="20" />
                                </span>
                            </div>

                            <Messages />
                            <Profile />
                        </div>
                    </div>

                    <span className="flex xl:hidden">
                        <div className="xl:hidden flex w-full">
                            <div className="flex justify-center items-center">
                                <div
                                    className="hover:text-primary px-1 sm:px-15 group dark:hover:text-primary focus:ring-0 rounded-full flex justify-center items-center cursor-pointer text-foreground dark:text-muted-foreground relative"
                                    onClick={toggleMode}
                                >
                                    <span className="flex items-center justify-center relative after:absolute after:w-10 after:h-10 after:rounded-full after:-top-1/2 group-hover:after:bg-lightprimary">
                                        <Icon icon={theme === 'light' ? 'tabler:moon' : 'solar:sun-bold-duotone'} width="20" />
                                    </span>
                                </div>
                                <Messages />
                                <Profile />
                            </div>
                        </div>
                    </span>
                </nav>
            </header>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetContent side="left" className="w-64 p-0">
                    <VisuallyHidden>
                        <SheetTitle>sidebar</SheetTitle>
                    </VisuallyHidden>
                    <AppSidebar onClose={() => setIsOpen(false)} />
                </SheetContent>
            </Sheet>
        </>
    );
}
