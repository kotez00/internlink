'use client';

import { useUser, useCollection, useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Notification } from '@/lib/types';
import { Loader2, Bell, Inbox, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

function NotificationItem({ notification }: { notification: Notification }) {
    const firestore = useFirestore();

    const handleMarkAsRead = () => {
        if (!firestore) return;
        const notifRef = doc(firestore, 'users', notification.userId, 'notifications', notification.id);
        updateDocumentNonBlocking(notifRef, { isRead: true });
    };

    const content = (
        <div className="flex items-start gap-4">
            <div className={cn("mt-1 h-2.5 w-2.5 rounded-full", !notification.isRead && "bg-primary")} />
            <div className="flex-1 space-y-1">
                <p className="font-medium">{notification.title}</p>
                <p className="text-sm text-muted-foreground">{notification.body}</p>
                <p className="text-xs text-muted-foreground">
                    {new Date(notification.createdAt).toLocaleString()}
                </p>
            </div>
            {!notification.isRead && (
                <Button variant="ghost" size="sm" onClick={handleMarkAsRead}>
                    <Check className="h-4 w-4 mr-2" />
                    Mark as read
                </Button>
            )}
        </div>
    );

    if (notification.link) {
        return (
            <Link href={notification.link} className="block rounded-lg hover:bg-muted/50 -m-2 p-2">
                {content}
            </Link>
        );
    }

    return <div className="p-2">{content}</div>;
}


export default function NotificationsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const notificationsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'users', user.uid, 'notifications'),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);
    
    const { data: notifications, isLoading } = useCollection<Notification>(notificationsQuery);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Notifications</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Your Updates</CardTitle>
                    <CardDescription>Recent activity from your applications and account.</CardDescription>
                </CardHeader>
                <CardContent>
                    {notifications && notifications.length > 0 ? (
                        <div className="space-y-6">
                            {notifications.map(notif => (
                                <NotificationItem key={notif.id} notification={notif} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground rounded-lg border border-dashed py-12">
                             <Inbox className="h-12 w-12" />
                            <h2 className="mt-4 text-xl font-semibold">All caught up!</h2>
                            <p>You have no new notifications.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
    