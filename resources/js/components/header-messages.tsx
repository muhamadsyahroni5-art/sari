import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Icon } from '@iconify/react';
import { Link } from '@inertiajs/react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

const notifications = [
    {
        avatar: 'https://ui-avatars.com/api/?name=Roman&background=6366f1&color=fff',
        title: 'Roman Joined the Team!',
        subtitle: 'Congratulate him',
    },
    {
        avatar: 'https://ui-avatars.com/api/?name=Salma&background=f59e0b&color=fff',
        title: 'New message',
        subtitle: 'Salma sent you new message',
    },
    {
        avatar: 'https://ui-avatars.com/api/?name=Bianca&background=10b981&color=fff',
        title: 'Bianca sent payment',
        subtitle: 'Check your earnings',
    },
    {
        avatar: 'https://ui-avatars.com/api/?name=Jolly&background=ef4444&color=fff',
        title: 'Jolly completed tasks',
        subtitle: 'Assign her new tasks',
    },
    {
        avatar: 'https://ui-avatars.com/api/?name=John&background=8b5cf6&color=fff',
        title: 'John received payment',
        subtitle: '$230 deducted from account',
    },
];

export default function Messages() {
    return (
        <div className="group/menu relative px-4 sm:px-15">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="relative">
                        <span className="text-foreground dark:text-muted-foreground hover:text-primary dark:hover:text-primary hover:after:bg-lightprimary dark:hover:after:bg-lightprimary group-hover/menu:after:bg-lightprimary group-hover/menu:text-primary relative flex cursor-pointer items-center justify-center rounded-full after:absolute after:-top-1/2 after:h-10 after:w-10 after:rounded-full">
                            <Icon icon="tabler:bell-ringing" height={20} />
                        </span>
                        <span className="bg-primary absolute -end-[6px] -top-[5px] flex h-2 w-2 items-center justify-center rounded-full text-[10px]"></span>
                    </div>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="border-border w-screen rounded-sm border py-6 sm:w-[300px]">
                    <div className="flex items-center justify-between px-6">
                        <h3 className="mb-0 text-lg font-semibold">Notification</h3>
                        <Badge color="primary">5 new</Badge>
                    </div>

                    <SimpleBar className="mt-3 max-h-80">
                        {notifications.map((item, index) => (
                            <DropdownMenuItem className="bg-hover group/link flex w-full items-center justify-between px-6 py-3" key={index}>
                                <Link href="#">
                                    <div className="flex items-center">
                                        <span className="relative flex-shrink-0">
                                            <img src={item.avatar} width={45} height={45} alt={item.title} className="rounded-full" />
                                        </span>
                                        <div className="ps-4">
                                            <h5 className="group-hover/link:text-primary mb-1 text-sm">{item.title}</h5>
                                            <span className="text-muted-foreground block truncate text-xs">{item.subtitle}</span>
                                        </div>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </SimpleBar>

                    <div className="px-6 pt-5">
                        <Button variant="outline" className="w-full">
                            See All Notifications
                        </Button>
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
