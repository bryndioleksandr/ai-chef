import {UserKey, ChefHat} from "lucide-react";
import {Link, useNavigate} from 'react-router-dom';

export const Header = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-row justify-around items-center p-4 border-b bg-bg-darker">
            <div className="flex flex-row items-center gap-2 hover:text-text-darker ease-out duration-200 cursor-pointer" onClick={() => navigate('/')}>
                <p>AI Chef</p>
                <ChefHat />
            </div>
            <div>
                <i>Just do something useful in your life...</i>
            </div>
            <div className='flex flex-row items-center gap-2 hover:text-text-darker ease-out duration-200 cursor-pointer'>
                <UserKey/>
                <Link to='/login' className='no-underline'>Login</Link>
            </div>
        </div>
    )
}