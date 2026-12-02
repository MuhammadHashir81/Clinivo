import { Plus, Mail, Lock, Eye, EyeOff, Loader2, CalendarCheck, UserPlus, ListChecks } from 'lucide-react';
import { NavLink } from 'react-router';
import { useEffect } from 'react';
import { useForm } from "react-hook-form"
import toast, { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import { api } from '../../../services/api';
import { useDispatch, useSelector } from 'react-redux';
import { staffLogin } from '../../../src/store/slices/authSlice';
import { clearError } from '../../../src/store/slices/authSlice';

const Signin = () => {
    const dispatch = useDispatch()

    const { loading, error, success } = useSelector((state) => state.auth)

    // UI-only state (password show/hide)
    const [showPassword, setShowPassword] = useState(false)

    const {
        register,
        formState: { errors },
        handleSubmit,
        reset
    } = useForm()

    const onSubmit = async (data) => {
        const loginData = {
            ...data,
            role:'receptionist'
        }
        try {
            const result = await dispatch(staffLogin(loginData))
            console.log(result)

        } catch (error) {
            console.log(error)
        }

    }


    useEffect(()=>{

        if(success){
            toast.success(success)
            dispatch(clearError())
            reset()
            setTimeout(() => {
                window.location.href = '/receptionist'
            }, 2000);
        }
        else if (error){
            toast.error(error)
            dispatch(clearError())
        }

    },[error,success])

    return (
        <div className='min-h-screen grid lg:grid-cols-2 bg-background'>
            <Toaster/>

            {/* ---------- Left: Brand panel (desktop only) ---------- */}
            <div className='hidden lg:flex relative flex-col justify-between bg-primary text-white p-12 overflow-hidden'>

                {/* decorative shapes */}
                <div className='absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10' />
                <div className='absolute -bottom-32 -left-20 w-[28rem] h-[28rem] rounded-full bg-white/5' />

                <NavLink to='/' className='relative flex gap-2 items-center w-fit'>
                    <div className='bg-white/20 backdrop-blur w-fit p-1.5 rounded-lg'>
                        <Plus color='white' />
                    </div>
                    <span className='font-roboto font-bold tracking-tight text-xl'>Clinivo</span>
                </NavLink>

                <div className='relative flex flex-col gap-8 max-w-md'>
                    <div className='flex flex-col gap-3'>
                        <h2 className='font-inter font-bold text-4xl tracking-tight leading-tight'>
                            Keep the front desk running smoothly.
                        </h2>
                        <p className='font-inter text-white/80 text-base leading-relaxed'>
                            Book appointments, register patients, and manage the daily queue, all from one place.
                        </p>
                    </div>

                    <ul className='flex flex-col gap-4'>
                        <li className='flex items-center gap-3 font-inter text-sm'>
                            <span className='bg-white/15 p-2 rounded-lg'><CalendarCheck size={18} /></span>
                            Book and manage appointments quickly
                        </li>
                        <li className='flex items-center gap-3 font-inter text-sm'>
                            <span className='bg-white/15 p-2 rounded-lg'><UserPlus size={18} /></span>
                            Register new patients in seconds
                        </li>
                        <li className='flex items-center gap-3 font-inter text-sm'>
                            <span className='bg-white/15 p-2 rounded-lg'><ListChecks size={18} /></span>
                            Keep the OPD queue organized
                        </li>
                    </ul>
                </div>

                <p className='relative font-inter text-xs text-white/60'>
                    © {new Date().getFullYear()} Clinivo. All rights reserved.
                </p>
            </div>

            {/* ---------- Right: Form ---------- */}
            <div className='flex items-center justify-center px-6 py-12'>
                <div className='flex flex-col gap-8 w-full max-w-[420px]'>

                    {/* Logo (mobile only, since the brand panel is hidden) */}
                    <NavLink to='/' className='flex lg:hidden gap-2 items-center justify-center cursor-pointer'>
                        <div className='bg-primary w-fit px-1 py-1 rounded-lg'>
                            <Plus color='white' />
                        </div>
                        <h2 className='font-roboto font-bold tracking-tight text-xl text-foreground'>Clinivo</h2>
                    </NavLink>

                    <div className='flex flex-col gap-2'>
                        <h1 className='font-inter font-bold text-3xl text-foreground tracking-tight'>Welcome back, Receptionist</h1>
                        <p className='font-inter text-sm text-muted-foreground'>
                            Sign in to your Clinivo account to continue.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-5' noValidate>

                        {/* Email */}
                        <div className='flex flex-col gap-1.5'>
                            <label htmlFor='email' className='font-inter text-sm font-medium text-foreground'>
                                Email
                            </label>
                            <div className='relative'>
                                <Mail size={18} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none' />
                                <input
                                    id='email'
                                    type='email'
                                    autoComplete='email'
                                    placeholder='receptionist@gmail.com'
                                    aria-invalid={errors.email ? 'true' : 'false'}
                                    className={`w-full font-inter text-sm pl-11 pr-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-ring focus:border-primary ${errors.email ? 'border-red-500' : 'border-border'}`}
                                    {...register("email", { required: 'email is required' })}
                                />
                            </div>
                            {errors.email && (
                                <p role='alert' className='font-inter text-xs text-red-500'>{errors.email?.message}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className='flex flex-col gap-1.5'>
                            <label htmlFor='password' className='font-inter text-sm font-medium text-foreground'>
                                Password
                            </label>
                            <div className='relative'>
                                <Lock size={18} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none' />
                                <input
                                    id='password'
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete='current-password'
                                    placeholder='••••••••'
                                    aria-invalid={errors.password ? 'true' : 'false'}
                                    className={`w-full font-inter text-sm pl-11 pr-12 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-ring focus:border-primary ${errors.password ? 'border-red-500' : 'border-border'}`}
                                    {...register("password", { required: 'password is required' })}
                                />
                                <button
                                    type='button'
                                    onClick={() => setShowPassword(prev => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className='absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer'
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && (
                                <p role='alert' className='font-inter text-xs text-red-500'>{errors.password?.message}</p>
                            )}
                        </div>

                        <button
                            type='submit'
                            disabled={loading}
                            className={`mt-2 flex items-center justify-center gap-2 bg-primary text-white font-semibold font-inter text-sm rounded-xl px-5 py-3.5 shadow-sm transition hover:opacity-90 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading && <Loader2 size={16} className='animate-spin' />}
                            {!loading ? 'Sign in' : 'Signing in...'}
                        </button>

                    </form>

                    <p className='font-inter text-sm text-muted-foreground text-center'>
                        Did not sign up yet?{' '}
                        <a href='/admin/sign-up' className='text-primary font-semibold hover:underline'>Sign up</a>
                    </p>

                </div>
            </div>
        </div>
    )
}

export default Signin