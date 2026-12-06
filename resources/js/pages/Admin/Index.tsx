import { Link } from '@inertiajs/react';

interface Admin {
    id: number;
    status: string;
    gender: string;
    user: { name: string; email: string };
}

interface PageLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    admins: { data: Admin[]; links: PageLink[] };
}

export default function Index({ admins }: Props) {
    return (
        <div className="p-6">
            <h1 className="mb-4 text-xl font-bold">Admins</h1>

            <table className="w-full text-left">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Gender</th>
                    </tr>
                </thead>
                <tbody>
                    {admins.data.map((admin) => (
                        <tr key={admin.id}>
                            <td>{admin.id}</td>
                            <td>{admin.user.name}</td>
                            <td>{admin.user.email}</td>
                            <td>{admin.status}</td>
                            <td>{admin.gender}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <nav className="mt-4 flex gap-2">
                {admins.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            className={link.active ? 'font-bold' : ''}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span key={index} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ),
                )}
            </nav>
        </div>
    );
}
