import {useState} from "react";
import {Link} from "react-router-dom";
import {FormField} from "../components/FormField.tsx";

export const Login = () => {
    const [showPassword, setShowPassword] = useState<boolean>(false);

    return (
        <div className="flex flex-col justify-center items-center min-h-[70vh]">
            <div
                className="w-full max-w-md p-6 rounded-xl border border-gray-700/50 shadow-xl bg-custom-bg/50 backdrop-blur-md">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    Login to your account
                </h1>

                <form action="" className="flex flex-col gap-5">
                    <FormField label="Username or email" type='text' required={true}/>
                    <FormField label="Password" type={showPassword ? 'text' : 'password'} required={true}/>

                    <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-gray-400">
                        <input type="checkbox" checked={showPassword}
                               onChange={(e) => setShowPassword(e.target.checked)}/>
                        Show password
                    </label>

                    <span className='text-sm text-[--neutral] text-right cursor-pointer hover:underline'>
                        Forgot password?
                    </span>

                    <button
                        type='submit'
                        className="w-full py-3 rounded-lg bg-text text-bg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        Login
                    </button>
                    <p className='text-center text-xl'>or</p>
                    <button
                        type='button'
                        className="w-full py-3 rounded-lg bg-neutral text-bg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        <Link to='/register'>
                            Create a new account
                        </Link>
                    </button>
                </form>
            </div>
        </div>
    );
};