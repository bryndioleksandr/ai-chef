import {UserKey, ChefHat, User} from "lucide-react";
import {Link, useNavigate} from 'react-router-dom';
import {useSelector} from "../store/store.ts";

export const Header = () => {
    const navigate = useNavigate();
    const user = useSelector(state => state.user.user);

    return (
        <div className="flex flex-row justify-around items-center p-4 border-b bg-bg-darker">
            <div
                className="flex flex-row items-center gap-2 hover:text-text-darker ease-out duration-200 cursor-pointer"
                onClick={() => navigate('/')}>
                <p>AI Chef</p>
                <ChefHat/>
            </div>
            <div>
                <i>Just do something useful in your life...</i>
            </div>
            {user ? (
                    <div
                        className='flex flex-row items-center gap-2 hover:text-text-darker ease-out duration-200 cursor-pointer'>
                        <User/>
                        <Link to='/account' className='no-underline'>{user.username}</Link>
                    </div>
                ) :
                (
                    <div
                        className='flex flex-row items-center gap-2 hover:text-text-darker ease-out duration-200 cursor-pointer'>
                        <UserKey/>
                        <Link to='/login' className='no-underline'>Login</Link>
                    </div>
                )}

        </div>
    )
}