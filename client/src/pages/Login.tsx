import {useState} from "react";
import {Link} from "react-router-dom";
import {FormField} from "../components/FormField.tsx";
import {type LoginData, loginSchema} from "../schemas/login.schema.ts";
import {useForm} from "react-hook-form";
import {authApi} from "../api/auth.ts";
import {zodResolver} from "@hookform/resolvers/zod";
import {useNavigate} from "react-router-dom";
import {parseApiError} from "../helpers/errors.ts";
import {setUser} from "../store/slices/user.ts";
import {useDispatch} from "../store/store.ts";

export const Login = () => {
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { register, setError, handleSubmit, formState: {errors, isSubmitting}} = useForm<LoginData>({
        resolver: zodResolver(loginSchema),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const onSubmit = async (data: LoginData) => {
        try {
            const result = await authApi.login(data);
            dispatch(setUser(result.user))
            navigate('/');
        }
        catch (e) {
            const err = parseApiError(e);
            setError('root', { message: err.message });
        }
    }

    return (
        <div className="flex flex-col justify-center items-center min-h-[70vh]">
            <div
                className="w-full max-w-md p-6 rounded-xl border border-gray-700/50 shadow-xl bg-custom-bg/50 backdrop-blur-md">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    Login to your account
                </h1>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
                    {errors.root && (
                        <p className="text-sm text-red-400 text-center">{errors.root.message}</p>
                    )}
                    <FormField label="Username or email" type='text' autoComplete="username" autoFocus
                               {...register('usernameOrEmail')} error={errors.usernameOrEmail?.message}/>
                    <FormField label="Password" type={showPassword ? 'text' : 'password'}
                               autoComplete="current-password"
                               {...register('password')} error={errors.password?.message}/>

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
                        disabled={isSubmitting}
                        className="w-full py-3 rounded-lg bg-text text-bg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        {isSubmitting ? 'Trying to log in...' : 'Login'}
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