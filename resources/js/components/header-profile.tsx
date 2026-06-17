import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { SharedData } from '@/types';
import { Icon } from '@iconify/react';
import { Link, router, usePage } from '@inertiajs/react';
import SimpleBar from 'simplebar-react';

const profileItems = [
    {
        icon: 'tabler:user',
        title: 'My Profile',
        url: '/admin/profile',
    },
    {
        icon: 'tabler:settings',
        title: 'Account Settings',
        url: '/admin/settings',
    },
];

export default function Profile() {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user as Record<string, unknown>;
    const photoUrl = user.photo_url as string | undefined;
    const avatarSrc = photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name as string)}&background=random`;

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="group/menu relative shrink-0 ps-1 sm:ps-15">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <span className="hover:text-primary hover:bg-lightprimary group-hover/menu:bg-lightprimary group-hover/menu:text-primary flex cursor-pointer items-center justify-center rounded-full">
                        <img
                            src={avatarSrc}
                            alt={user.name as string}
                            height={35}
                            width={35}
                            className="rounded-full"
                        />
                    </span>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-screen rounded-sm pt-2 pb-4 sm:w-[200px]">
                    <SimpleBar>
                        {profileItems.map((item, index) => (
                            <DropdownMenuItem key={index} asChild>
                                <Link
                                    href={item.url}
                                    className="group/link hover:bg-lightprimary hover:text-primary flex w-full items-center justify-between px-4 py-2"
                                >
                                    <div className="flex w-full items-center gap-3">
                                        <Icon icon={item.icon} className="text-muted-foreground group-hover/link:text-primary text-lg" />
                                        <h5 className="text-muted-foreground group-hover/link:text-primary mb-0 text-sm">{item.title}</h5>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </SimpleBar>

                    <DropdownMenuSeparator className="my-2" />

                    <div className="px-4">
                        <Button onClick={handleLogout} variant="outline" className="w-full rounded-md">
                            <Icon icon="solar:logout-2-linear" className="mr-2" width="16" />
                            Logout
                        </Button>
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
