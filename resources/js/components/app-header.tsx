import { AppSidebar } from '@/components/app-sidebar';
import { useTheme } from '@/components/theme-provider';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { type SharedData } from '@/types';
import { Icon } from '@iconify/react';
import { router, usePage } from '@inertiajs/react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { useCallback, useEffect, useRef, useState } from 'react';
import Messages from './header-messages';
import Profile from './header-profile';

export function AppHeader() {
    const { theme, setTheme } = useTheme();
    const { auth } = usePage<SharedData>().props;
    const [isSticky, setIsSticky] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);
    const canSearchArchives = auth.permissions?.includes('archives.view');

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

    useEffect(() => {
        const focusSearch = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchRef.current?.focus();
            }
        };

        window.addEventListener('keydown', focusSearch);

        return () => window.removeEventListener('keydown', focusSearch);
    }, []);

    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();
        const value = search.trim();

        router.get('/admin/archives', value ? { search: value } : {}, { preserveState: false });
    };

    const toggleMode = useCallback(() => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    }, [theme, setTheme]);

    return (
        <>
            <header className={`sticky top-0 z-50 bg-white dark:bg-dark ${isSticky ? 'shadow-md' : ''}`}>
                <nav className="flex !max-w-full items-center justify-between rounded-none px-6 py-4">
                    <span
                        onClick={() => setIsOpen(true)}
                        className="hover:text-primary dark:hover:text-primary text-foreground dark:text-muted-foreground hover:after:bg-lightprimary relative flex cursor-pointer items-center justify-center rounded-full px-15 after:absolute after:h-10 after:w-10 after:rounded-full after:bg-transparent xl:hidden"
                    >
                        <Icon icon="tabler:menu-2" height={20} />
                    </span>

                    {canSearchArchives && (
                        <form onSubmit={submitSearch} className="hidden items-center gap-2 xl:flex">
                            <div className="border-border flex items-center rounded-md border bg-white px-3 py-2 dark:bg-transparent">
                                <Icon icon="tabler:search" height={18} className="text-muted-foreground shrink-0" />
                                <input
                                    ref={searchRef}
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari arsip..."
                                    className="text-foreground placeholder:text-muted-foreground w-48 border-none bg-transparent px-2 text-sm outline-none"
                                />
                                <span className="text-muted-foreground border-border rounded border px-1.5 py-0.5 text-xs">⌘K</span>
                            </div>
                        </form>
                    )}

                    <div className="!hidden xl:!block">
                        <div className="flex items-center gap-0">
                            <div
                                className="hover:text-primary group dark:hover:text-primary text-foreground dark:text-muted-foreground relative flex cursor-pointer items-center justify-center rounded-full px-15 focus:ring-0"
                                onClick={toggleMode}
                            >
                                <span className="group-hover:after:bg-lightprimary relative flex items-center justify-center after:absolute after:-top-1/2 after:h-10 after:w-10 after:rounded-full">
                                    <Icon icon={theme === 'light' ? 'tabler:moon' : 'solar:sun-bold-duotone'} width="20" />
                                </span>
                            </div>

                            <Messages />
                            <Profile />
                        </div>
                    </div>

                    <span className="flex xl:hidden">
                        <div className="flex w-full xl:hidden">
                            <div className="flex items-center justify-center">
                                <div
                                    className="hover:text-primary group dark:hover:text-primary text-foreground dark:text-muted-foreground relative flex cursor-pointer items-center justify-center rounded-full px-1 focus:ring-0 sm:px-15"
                                    onClick={toggleMode}
                                >
                                    <span className="group-hover:after:bg-lightprimary relative flex items-center justify-center after:absolute after:-top-1/2 after:h-10 after:w-10 after:rounded-full">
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
