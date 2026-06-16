import { Icon } from '@iconify/react';
import { Link, usePage, router } from '@inertiajs/react';
import type { SharedData } from '@/types';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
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

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="relative group/menu ps-1 sm:ps-15 shrink-0">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <span className="hover:text-primary hover:bg-lightprimary rounded-full flex justify-center items-center cursor-pointer group-hover/menu:bg-lightprimary group-hover/menu:text-primary">
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(auth.user.name)}&background=random`}
                            alt={auth.user.name}
                            height={35}
                            width={35}
                            className="rounded-full"
                        />
                    </span>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    align="end"
                    className="w-screen sm:w-[200px] pb-4 pt-2 rounded-sm"
                >
                    <SimpleBar>
                        {profileItems.map((item, index) => (
                            <DropdownMenuItem key={index} asChild>
                                <Link
                                    href={item.url}
                                    className="px-4 py-2 flex justify-between items-center group/link w-full hover:bg-lightprimary hover:text-primary"
                                >
                                    <div className="flex items-center gap-3 w-full">
                                        <Icon
                                            icon={item.icon}
                                            className="text-lg text-muted-foreground group-hover/link:text-primary"
                                        />
                                        <h5 className="mb-0 text-sm text-muted-foreground group-hover/link:text-primary">
                                            {item.title}
                                        </h5>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </SimpleBar>

                    <DropdownMenuSeparator className="my-2" />

                    <div className="px-4">
                        <Button
                            onClick={handleLogout}
                            variant="outline"
                            className="w-full rounded-md"
                        >
                            <Icon icon="solar:logout-2-linear" className="mr-2" width="16" />
                            Logout
                        </Button>
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
