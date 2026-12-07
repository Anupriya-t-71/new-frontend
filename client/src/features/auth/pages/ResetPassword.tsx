import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input, Button } from "@routeiq/ui";
import { useForgotPasswordMutation } from "@routeiq/api/rootApi"; 
export default function ResetPassword() {
    const navigate = useNavigate();
    const [orgCode, setOrgCode] = useState("");
    const [email, setEmail] = useState("");
    
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        try {
            
            await forgotPassword({ 
                organizationCode:orgCode, 
                email
             }).unwrap();

            navigate("/auth/verify-email", { state: { email } });
        } catch (error: any) {
            console.error("Password reset request failed:", error);
            alert("Failed to send reset link. Please check your Organization Code and Email.");
        }
    };

    return (
        <div className='min-h-[60vh] bg-white flex items-center justify-center px-6 py-8 rounded-2xl w-full max-w-[460px] shadow-2xl border border-slate-100 mx-auto'>
            <div className='w-full'>
                
                <Link to='/auth/login' className='inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium'>
                    &lt; Back to sign in
                </Link>

                <h1 className='text-2xl font-bold text-slate-900 mb-2'>
                    Reset your password
                </h1>
                <p className='text-sm text-slate-500 leading-relaxed mb-6'>
                    Enter your work email address and organization code to receive a reset link
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div>
                        <label htmlFor='orgCode' className='block text-xs font-bold tracking-wider text-slate-700 uppercase mb-1.5'>
                            ORGANIZATION CODE
                        </label>
                        <Input
                            id='orgCode'
                            type='text'
                            value={orgCode}
                            onChange={(e) => setOrgCode(e.target.value)}
                            placeholder='MAH-LOGIX'
                            required
                            size="md"
                            className="bg-white border-slate-200 text-slate-900 font-medium"
                        />
                    </div>

                    <div>
                        <label htmlFor='email' className='block text-xs font-bold tracking-wider text-slate-700 uppercase mb-1.5'>
                            WORK EMAIL
                        </label>
                        <Input
                            id='email'
                            type='email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder='rajesh.kumar@mahlogix.in'
                            required
                            size="md"
                            className="bg-white border-slate-200 text-slate-900 font-medium"
                        />
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={isLoading}
                        className="w-full mt-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl cursor-pointer flex items-center justify-center gap-2"
                    >
                        {isLoading ? "Sending..." : "Send recovery link"}
                    </Button>
                </form>

                <div className='mt-6 text-center border-t border-slate-100 pt-4'>
                    <p className='text-xs text-slate-400 leading-normal'>
                        Need immediate operations access? Contact your fleet hub admin or call <span className='font-semibold text-slate-600'>1800-ROUT-IQ</span>
                    </p>
                </div>
            </div>
        </div>
    );
}

