import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FaFacebook, FaGoogle, FaMicrosoft } from "react-icons/fa";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import AuthService, { type LoginRequest } from "../../api/auth";
import { type ApiError } from "../../api/index";

const loginSchema = z.object({
    first_name: z.string(),
    last_name: z.string(),
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
})

type TLoginSchema = z.infer<typeof loginSchema>

export default function LoginForm() {
    const [swapToRegistration, setSwapToRegistration] = useState<boolean>(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const toggleRegistration = () => setSwapToRegistration((pv) => !pv);

    const { register, control, handleSubmit, formState: { errors } } = useForm<TLoginSchema>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            first_name: '',
            last_name: '',
            email: '',
            password: ''
        }
    })

    const handleLogin = async (data: Omit<TLoginSchema, 'first_name' | 'last_name'>) => {
        setIsLoading(true);
        setError('');

        try {
            console.log('page login');
            const result = await AuthService.login({
                email: data.email,
                password: data.password,
            });

            // Login successful - redirect to dashboard
            window.location.href = '/admin';
        } catch (err) {
            const apiError = err as ApiError;
            setError(apiError.message || 'Login failed');

            // Log additional error details for debugging
            console.error('Login error:', {
                message: apiError.message,
                status: apiError.status,
                code: apiError.code,
            });
        } finally {
            setIsLoading(false);
        }
    }

    const handleRegistration = (data: TLoginSchema) => {
        console.log('registration data: ', data)
    }

    return (
        <>
            {!swapToRegistration ? (
                <form onSubmit={handleSubmit(handleLogin)} className="bg-transparent">
                    <div className="flex flex-col">
                        <h2 className="text-[42px] mb-6">Sign In</h2>
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                                {error}
                            </div>
                        )}
                        <div className="flex flex-col gap-2 mb-4">
                            <Input
                                {...register('email')}
                                placeholder="Email"
                                type="email"
                                disabled={isLoading}
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}

                            <Input
                                {...register('password')}
                                placeholder="Password"
                                type="password"
                                disabled={isLoading}
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                        </div>
                        <div className="flex items-center justify-end">
                            <Button type="submit" color="red" disabled={isLoading}>
                                {isLoading ? 'Signing In...' : 'Login'}
                            </Button>
                        </div>
                        <div className="flex items-center justify-center gap-6">
                        <FaGoogle className="cursor-pointer" />
                        <FaFacebook className="cursor-pointer" />
                        <FaMicrosoft className="cursor-pointer" />
                        </div>
                        <div className="flex items-center justify-end">
                        <span onClick={toggleRegistration} className="text-xs cursor-pointer">Register</span>
                        </div>
                    </div>

                </form>
            ) : (
                <form onSubmit={handleSubmit(handleLogin)} className="bg-transparent">
                    <div className="flex flex-col">
                        <h2 className="text-[42px] mb-6">Registration</h2>
                        <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 w-full">
                            <Input {...register('first_name')} placeholder="First Name" />
                            <Input {...register('last_name')} placeholder="Last Name" />
                        </div>
                        <Input {...register('email')} />
                        <Input {...register('password')} />
                        <div className="flex items-center justify-end py-2">
                            <Button type="submit" color="red">Register</Button>
                        </div>
                        </div>
                        <div className="flex items-center justify-end pt-4">
                        <span onClick={toggleRegistration} className="text-xs cursor-pointer">Sign In</span>
                        </div>
                    </div>

                </form>
            )}
        </>
    )

}