import {BookOpen, ChefHat, User, UserKey} from "lucide-react";
import {Link, NavLink} from 'react-router-dom';
import {useSelector} from "../store/store.ts";

const navLinkClass = ({isActive}: { isActive: boolean }) =>
    `flex items-center gap-2 no-underline duration-200 ease-out hover:text-text-darker ${isActive ? 'text-text' : 'text-neutral'}`;

export const Header = () => {
    const user = useSelector(state => state.user.user);

    return (
        <header className="flex flex-row items-center justify-around gap-4 border-b bg-bg-darker p-4">
            <Link to="/" className="flex items-center gap-2 no-underline duration-200 ease-out hover:text-text-darker">
                <span>AI Chef</span>
                <ChefHat/>
            </Link>

            <i className="hidden text-center text-neutral lg:block">Just do something useful in your life...</i>

            <nav aria-label="Main" className="flex flex-row items-center gap-5">
                {user && (
                    <NavLink to="/recipes" className={navLinkClass}>
                        <BookOpen size={20}/>
                        <span className="hidden sm:inline">My recipes</span>
                    </NavLink>
                )}
                {user ? (
                    <NavLink to="/account" className={navLinkClass}>
                        <User size={20}/>
                        <span>{user.username}</span>
                    </NavLink>
                ) : (
                    <NavLink to="/login" className={navLinkClass}>
                        <UserKey size={20}/>
                        <span>Login</span>
                    </NavLink>
                )}
            </nav>
        </header>
    );
};
