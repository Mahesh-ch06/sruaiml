import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/useFirebaseAuth';
import { toast } from 'sonner';

const EmailVerificationPage = () => {
  const [loading, setLoading] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const { currentUser, sendVerificationEmail, logout } = useAuth();
  const navigate = useNavigate();

  // Check verification status every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      if (currentUser) {
        await currentUser.reload();
        if (currentUser.emailVerified) {
          toast.success('Email verified successfully!');
          navigate('/dashboard');
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [currentUser, navigate]);

  const handleResendVerification = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      await sendVerificationEmail();
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send verification email');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!currentUser) return;

    setCheckingVerification(true);
    try {
      await currentUser.reload();
      if (currentUser.emailVerified) {
        toast.success('Email verified successfully!');
        navigate('/dashboard');
      } else {
        toast.info('Email not verified yet. Please check your inbox and click the verification link.');
      }
    } catch (error: any) {
      toast.error('Failed to check verification status');
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error: any) {
      toast.error('Failed to sign out');
    }
  };

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Mail className="h-16 w-16 text-primary" />
              <div className="absolute -top-1 -right-1 h-6 w-6 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Verify Your Email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">
              We've sent a verification email to:
            </p>
            <p className="font-semibold text-primary">{currentUser.email}</p>
            <p className="text-sm text-muted-foreground">
              Please click the verification link in your email to activate your account and access the dashboard.
            </p>
          </div>

          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Check your spam folder</strong> if you don't see the email in your inbox.
              The verification link will expire in 24 hours.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <Button
              onClick={handleCheckVerification}
              className="w-full"
              disabled={checkingVerification}
            >
              {checkingVerification ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  I've Verified My Email
                </>
              )}
            </Button>

            <Button
              onClick={handleResendVerification}
              variant="outline"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Resend Verification Email
                </>
              )}
            </Button>
          </div>

          <div className="text-center pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-3">
              Need to use a different email address?
            </p>
            <Button
              onClick={handleSignOut}
              variant="ghost"
              size="sm"
            >
              <ArrowRight className="mr-2 h-4 w-4" />
              Sign Out & Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerificationPage;
