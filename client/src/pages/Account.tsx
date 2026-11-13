import {useSelector, useDispatch} from "../store/store.ts";
import {Link} from "react-router-dom";
import {BookOpen, ChevronRight, LogOut} from "lucide-react";
import {NotLoggedIn} from "../components/NotLoggedIn.tsx";
import {logout} from "../store/slices/user.ts";

export const Account = () => {
    const user = useSelector(state => state.user.user);
    const dispatch = useDispatch();
    if (!user) return <NotLoggedIn/>;

    const initials = `${user.name[0] ?? ''}${user.surname[0] ?? ''}`.toUpperCase();

    const details = [
        {label: 'Name', value: user.name},
        {label: 'Surname', value: user.surname},
        {label: 'Username', value: user.username},
        {label: 'Email', value: user.email},
    ];

    const handleLogout = () => {
        dispatch(logout());
    }
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
            <h1 className="text-2xl font-bold">Account</h1>

            <section className="rounded-xl border border-gray-700/50 bg-bg-darker/60 p-6 shadow-xl backdrop-blur-md">
                <div className="mb-6 flex items-center gap-4">
                    <div
                        aria-hidden="true"
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-text text-xl font-bold text-bg"
                    >
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-xl font-semibold">
                            {user.name} {user.surname}
                        </p>
                        <p className="truncate text-sm text-neutral">@{user.username}</p>
                    </div>
                </div>

                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral">
                    Personal information
                </h2>
                <dl className="divide-y divide-gray-700/50">
                    {details.map(({label, value}) => (
                        <div key={label}
                             className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <dt className="text-sm text-neutral">{label}</dt>
                            <dd className="break-all text-base">{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <div className="buttons-group flex flex-col gap-1">
                <Link
                    to="/recipes"
                    className="flex items-center justify-between rounded-xl border border-gray-700/50 bg-bg-darker/60 p-5 no-underline shadow-xl transition duration-200 hover:border-text/60"
                >
                <span className="flex items-center gap-3">
                    <BookOpen size={20}/>
                    <span className="font-semibold">My recipes</span>
                </span>
                    <ChevronRight size={20} className="text-neutral"/>
                </Link>
                <Link
                    to='/'
                    onClick={handleLogout}
                    className="flex items-center justify-between rounded-xl border border-gray-700/50 bg-bg-darker/60 p-5 no-underline shadow-xl transition duration-200 hover:border-text/60"
                >
                <span className="flex items-center gap-3">
                    <LogOut size={20}/>
                    <span className="font-semibold">Logout</span>
                </span>
                    <ChevronRight size={20} className="text-neutral"/>
                </Link>
            </div>
        </div>
    );
};
