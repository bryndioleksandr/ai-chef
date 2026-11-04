import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {registerSchema, type RegisterData} from '../schemas/register.schema';
import {FormField} from '../components/FormField';
import {authApi} from "../api/auth.ts";
import {useNavigate} from "react-router-dom";
import {parseApiError} from "../helpers/errors.ts";
import {useDispatch} from "../store/store.ts";
import {setUser} from "../store/slices/user.ts";

export const Register = () => {
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        register,
        handleSubmit,
        setError,
        formState: {errors, isSubmitting},
    } = useForm<RegisterData>({
        resolver: zodResolver(registerSchema),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const onSubmit = async ({ ...payload }: RegisterData) => {
        try {
            const result = await authApi.register(payload);
            dispatch(setUser(result.user))
            navigate('/');
        } catch (e) {
            const err = parseApiError(e);
            if (err.code === 'EMAIL_EXISTS') setError('email', { message: err.message });
            else if (err.code === 'USERNAME_EXISTS') setError('username', { message: err.message });
            else setError('root', { message: err.message });
        }
    };

    const pwType = showPassword ? 'text' : 'password';

    return (
        <div className="flex flex-col justify-center items-center min-h-[70vh]">
            <div
                className="w-full max-w-md p-6 rounded-xl border border-gray-700/50 shadow-xl bg-custom-bg/50 backdrop-blur-md">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    Register a new account
                </h1>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
                    {errors.root && (
                        <p className="text-sm text-red-400 text-center">{errors.root.message}</p>
                    )}
                    <FormField label="Name" autoFocus {...register('name')} error={errors.name?.message}/>
                    <FormField label="Surname" {...register('surname')} error={errors.surname?.message}/>
                    <FormField label="Username" autoComplete="username" {...register('username')}
                               error={errors.username?.message}/>
                    <FormField label="Email" type="email" autoComplete="email" {...register('email')}
                               error={errors.email?.message}/>
                    <FormField label="Password" type={pwType} autoComplete="new-password" {...register('password')}
                               error={errors.password?.message}/>
                    <FormField label="Confirm password" type={pwType}
                               autoComplete="new-password" {...register('confirmPassword')}
                               error={errors.confirmPassword?.message}/>

                    <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-gray-400">
                        <input type="checkbox" checked={showPassword}
                               onChange={(e) => setShowPassword(e.target.checked)}/>
                        Show passwords
                    </label>

                    <span className='text-sm text-[--neutral] text-right cursor-pointer hover:underline'>
                            Forgot password?
                        </span>

                    <button
                        type='submit'
                        disabled={isSubmitting}
                        className="w-full py-3 rounded-lg bg-text text-bg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        {isSubmitting ? 'Creating...' : 'Register'}
                    </button>
                    <p className='text-center text-xl'>or</p>
                    <button
                        type='button'
                        className="w-full py-3 rounded-lg bg-neutral text-bg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        <Link to='/login'>Login to existing account</Link>
                    </button>
                </form>
            </div>
        </div>
    );
};