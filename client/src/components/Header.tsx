import { UserKey } from "lucide-react";
import { Link } from 'react-router-dom';

export const Header = () => {
    return (
        <div className="flex flex-row justify-around items-center p-4">
            <p>AI Chef</p>
            <div className='flex flex-row items-center gap-2'>
                <UserKey />
                <Link to='/login' className='no-underline'>Login</Link>
            </div>
        </div>
    )
}