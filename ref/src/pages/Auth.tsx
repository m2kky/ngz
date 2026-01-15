import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Mail, Loader2, ArrowRight, Sparkles, Lock, User, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

const emailSchema = z.string().email('Invalid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');
const nameSchema = z.string().min(2, 'Name must be at least 2 characters');
const otpSchema = z.string().length(8, 'Code must be 8 digits');

const springTransition = {
  type: "spring",
  stiffness: 260,
  damping: 40,
};

const BrandingPanel = ({ isLogin }: { isLogin: boolean }) => (
  <motion.div 
    layout
    transition={springTransition}
    className="hidden lg:flex lg:w-1/2 bg-foreground p-12 flex-col justify-between relative overflow-hidden"
  >
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.08),transparent_25%)]" />
    <div className="relative z-10">
      <div className="flex items-center gap-3">
        <span className="text-4xl">🚀</span>
        <span className="text-2xl font-semibold text-background">AngleGen</span>
      </div>
    </div>
    
    <div className="relative z-10 space-y-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={isLogin ? 'login-text' : 'signup-text'}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <h1 className="text-4xl font-bold text-background leading-tight mb-2">
            {isLogin ? 'Welcome Back!' : 'Join the Revolution'}
          </h1>
          <p className="text-lg text-background/70">
            {isLogin 
              ? 'Ready to generate more high-converting marketing angles?' 
              : 'Start creating psychologically-powered copy in seconds.'}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
    
    <div className="relative z-10 flex items-center gap-3 text-background/60 text-sm">
      <Sparkles className="h-4 w-4" />
      <span>Trusted by 1,000+ marketers</span>
    </div>
  </motion.div>
);

interface FormPanelProps {
  isLogin: boolean;
  setIsLogin: (val: boolean) => void;
  authMethod: 'password' | 'otp';
  setAuthMethod: (val: 'password' | 'otp') => void;
  step: 'form' | 'otp_verify';
  setStep: (val: 'form' | 'otp_verify') => void;
  loading: boolean;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  fullName: string;
  setFullName: (val: string) => void;
  otp: string;
  setOtp: (val: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleVerifyOtp: (e: React.FormEvent) => void;
  handleForgotPassword: () => void;
}

const FormPanel = ({
  isLogin,
  setIsLogin,
  authMethod,
  setAuthMethod,
  step,
  setStep,
  loading,
  email,
  setEmail,
  password,
  setPassword,
  fullName,
  setFullName,
  otp,
  setOtp,
  handleSubmit,
  handleVerifyOtp,
  handleForgotPassword
}: FormPanelProps) => (
  <motion.div 
    layout
    transition={springTransition}
    className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-background"
  >
    <div className="w-full max-w-sm">
      {/* Mobile Logo */}
      <div className="lg:hidden text-center mb-8">
        <span className="text-5xl mb-4 block">🚀</span>
        <h1 className="text-2xl font-bold text-foreground">AngleGen</h1>
      </div>

      {/* Form Header */}
      <div className="mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step + isLogin}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="text-2xl font-semibold text-foreground">
              {step === 'otp_verify' ? 'Check your inbox' : (isLogin ? 'Sign in' : 'Create Account')}
            </h2>
            <p className="text-muted-foreground mt-2">
              {step === 'otp_verify'
                ? `We sent an 8-digit code to ${email}`
                : (isLogin ? 'Enter your details to access your account' : 'Enter your details to get started for free')}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Form */}
      <AnimatePresence mode="wait">
        {step === 'form' ? (
          <motion.form
            key="main-form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* Sign Up: Full Name */}
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="fullname">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="fullname"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10"
                    disabled={loading}
                    autoComplete="name"
                    name="fullname"
                  />
                </div>
              </div>
            )}

            {/* Email (Always visible) */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  disabled={loading}
                  autoComplete="email"
                  name="email"
                />
              </div>
            </div>

            {/* Password (Login: if method=password, SignUp: always) */}
            {( (!isLogin) || (isLogin && authMethod === 'password') ) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {isLogin && (
                    <button
                       type="button"
                       onClick={handleForgotPassword}
                       className="text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    disabled={loading}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    name="password"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <Button type="submit" disabled={loading} className="w-full h-11">
               {loading ? <Loader2 className="animate-spin" /> : (
                 <span className="flex items-center gap-2">
                   {isLogin 
                     ? (authMethod === 'password' ? 'Sign In' : 'Send Login Code')
                     : 'Create Account'
                   }
                   <ArrowRight className="h-4 w-4" />
                 </span>
               )}
            </Button>

            {/* Login Method Toggle */}
            {isLogin && (
              <div className="text-center pt-2">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or</span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => setAuthMethod(authMethod === 'password' ? 'otp' : 'password')}
                >
                  {authMethod === 'password' ? (
                     <>
                       <KeyRound className="mr-2 h-4 w-4" /> Sign in with Code (OTP)
                     </>
                  ) : (
                     <>
                       <Lock className="mr-2 h-4 w-4" /> Sign in with Password
                     </>
                  )}
                </Button>
              </div>
            )}

          </motion.form>
        ) : (
          <motion.form
            key="otp-form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleVerifyOtp}
            className="space-y-6"
          >
            <div className="space-y-2 flex flex-col items-center">
              <Label htmlFor="otp" className="sr-only">One-Time Password</Label>
              <InputOTP
                maxLength={8}
                value={otp}
                onChange={(value) => setOtp(value)}
                disabled={loading}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
                <div className="w-2" /> 
                <InputOTPGroup>
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                  <InputOTPSlot index={6} />
                  <InputOTPSlot index={7} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button type="submit" disabled={loading || otp.length !== 8} className="w-full h-11">
              {loading ? <Loader2 className="animate-spin" /> : 'Verify & Go'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Back to login options
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Login/Signup Switcher */}
      <div className="mt-8 pt-6 border-t border-border text-center">
        <p className="text-sm text-muted-foreground mb-2">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
        </p>
        <Button
          variant="ghost"
          onClick={() => setIsLogin(!isLogin)}
          className="font-medium text-foreground hover:bg-muted"
        >
          {isLogin ? 'Create an account' : 'Sign in to your account'}
        </Button>
      </div>
    </div>
  </motion.div>
);

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  const [step, setStep] = useState<'form' | 'otp_verify'>('form');
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  
  const { signIn, signUp, sendOtp, verifyOtp, resetPassword } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Reset state on mode switch
  useEffect(() => {
    setStep('form');
    setAuthMethod('password'); // Default to password
    setOtp('');
    setPassword('');
  }, [isLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validation
      const emailResult = emailSchema.safeParse(email);
      if (!emailResult.success) throw new Error(emailResult.error.errors[0].message);

      if (isLogin) {
        if (authMethod === 'password') {
          const passResult = passwordSchema.safeParse(password);
          if (!passResult.success) throw new Error(passResult.error.errors[0].message);

          const { error } = await signIn(email, password);
          if (error) throw error;
          
          toast({ title: 'Welcome back!', description: 'You successfully logged in.' });
          navigate('/dashboard');
        } else {
          // OTP Login - Send Code
          const { error } = await sendOtp(email);
          if (error) throw error;
          
          setStep('otp_verify');
          toast({ title: 'Code Sent', description: 'Check your email for the login code.' });
        }
      } else {
        // Sign Up
        const nameResult = nameSchema.safeParse(fullName);
        if (!nameResult.success) throw new Error(nameResult.error.errors[0].message);
        
        const passResult = passwordSchema.safeParse(password);
        if (!passResult.success) throw new Error(passResult.error.errors[0].message);

        const { data, error } = await signUp(email, password, fullName);
        if (error) throw error;

        // If session is null, email confirmation is required.
        // User requested to enter OTP after signup.
        if (!data.session) {
           setStep('otp_verify');
           toast({ title: 'Account Created', description: 'Please enter the verification code sent to your email.' });
        } else {
           // Auto-login success (if email confirmation disabled)
           toast({ title: 'Account Created!', description: 'Welcome to AngleGen.' });
           navigate('/dashboard'); 
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = otpSchema.safeParse(otp);
      if (!result.success) throw new Error(result.error.errors[0].message);

      // Determine verification type: 'email' (login) or 'signup' (new account)
      const type = isLogin ? 'email' : 'signup';
      const { error } = await verifyOtp(email, otp, type);
      if (error) throw error;

      toast({ title: 'Success!', description: isLogin ? 'You are now logged in.' : 'Email verified successfully.' });
      navigate('/dashboard');
    } catch (error) {
      // Handle Token has expired or is invalid
      let message = error instanceof Error ? error.message : 'Invalid code';
      if (message.includes('Token has expired') || message.includes('Signups not allowed for this instance')) {
         message = "Invalid code or expired. Please try sending a new one.";
      }
      
      toast({
        title: 'Verification Failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({ title: 'Email Required', description: 'Please enter your email address first.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const { error } = await resetPassword(email);
      if (error) throw error;
      toast({ title: 'Email Sent', description: 'Check your inbox for password reset instructions.' });
    } catch (error) {
       toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to send reset email', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <motion.div 
        layout
        transition={springTransition}
        className="hidden lg:flex w-full min-h-screen"
        style={{ flexDirection: isLogin ? 'row' : 'row-reverse' }}
      >
        <BrandingPanel isLogin={isLogin} />
        <FormPanel
          isLogin={isLogin}
          setIsLogin={setIsLogin}
          authMethod={authMethod}
          setAuthMethod={setAuthMethod}
          step={step}
          setStep={setStep}
          loading={loading}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          fullName={fullName}
          setFullName={setFullName}
          otp={otp}
          setOtp={setOtp}
          handleSubmit={handleSubmit}
          handleVerifyOtp={handleVerifyOtp}
          handleForgotPassword={handleForgotPassword}
        />
      </motion.div>

      <div className="lg:hidden flex flex-col min-h-screen">
        <FormPanel
          isLogin={isLogin}
          setIsLogin={setIsLogin}
          authMethod={authMethod}
          setAuthMethod={setAuthMethod}
          step={step}
          setStep={setStep}
          loading={loading}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          fullName={fullName}
          setFullName={setFullName}
          otp={otp}
          setOtp={setOtp}
          handleSubmit={handleSubmit}
          handleVerifyOtp={handleVerifyOtp}
          handleForgotPassword={handleForgotPassword}
        />
      </div>
    </div>
  );
};

export default AuthPage;