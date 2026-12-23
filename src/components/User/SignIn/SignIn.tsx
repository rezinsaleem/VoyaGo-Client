import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthBoard from '../../ui/AuthBoard';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { errorMessage, userApi, type Session } from '../../../api';
import { useAppDispatch } from '../../../service/redux/hooks';
import { startUserSession } from '../../../service/redux/session';

const SignIn = () => {
  const navigate = useNavigate();
  // A search started while signed out continues here after sign-in.
  const next = (useLocation().state as { next?: { pathname: string; state?: unknown } } | null)
    ?.next;
  const dispatch = useAppDispatch();

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .email('Invalid email address')
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email must contain "@" and "." without spaces')
      .required('Email is required'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/^\S*$/, 'Password cannot contain blank spaces')
      .required('Password is required'),
  });

  /** Shared by password and Google sign-in. */
  const finishSignIn = (data: Session, notRegistered: string) => {
    switch (data.message) {
      case 'Success':
        dispatch(startUserSession(data));
        toast.success('Signed in');
        navigate(next?.pathname ?? '/', { state: next?.state, replace: true });
        break;
      case 'InvalidCredentials':
        toast.error('Invalid email or password');
        break;
      case 'blocked':
        toast.info('Your account is blocked');
        break;
      case 'UserNotFound':
        toast.error(notRegistered);
        break;
      default:
        toast.error(data.message || 'Sign-in failed');
    }
  };

  const handleSubmit = async (values: { email: string; password: string }) => {
    try {
      finishSignIn(await userApi.login(values), 'User is not registered, please sign up.');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const googleLogin = async ({ credential }: CredentialResponse) => {
    if (!credential) return;
    try {
      // The signed ID token itself; the server verifies it with Google.
      finishSignIn(
        await userApi.googleLogin(credential),
        'Not registered. Please sign up to continue.',
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthBoard
      title={
        <>
          Welcome <span className="text-marigold">back</span>
        </>
      }
      intro={
        next
          ? 'Sign in and we will take you straight to the drivers on your route.'
          : 'Pick up where you left off: your rides, your messages, your next trip.'
      }
      notes={['ID-checked drivers', 'Chat before you book', 'Payments verified']}
    >
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <TextField
              name="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
            <TextField
              name="password"
              label="Password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
            />
            <p className="-mt-1 mb-6 text-sm">
              <Link to="/forgot-password" className="font-medium text-enamel underline">
                Forgot password?
              </Link>
            </p>
            <Button
              type="submit"
              paint="vermilion"
              size="md"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </Form>
        )}
      </Formik>
      <div className="my-6 flex items-center gap-3 text-sm text-tar/70" aria-hidden>
        <span className="h-[2px] flex-1 bg-tar/20" />
        or
        <span className="h-[2px] flex-1 bg-tar/20" />
      </div>
      <div className="flex justify-center">
        <GoogleLogin ux_mode="popup" onSuccess={googleLogin} size="large" shape="rectangular" />
      </div>
      <p className="mt-6 text-center text-tar/75">
        New to VoyaGo?{' '}
        <Link to="/signup" className="font-semibold text-enamel underline">
          Create an account
        </Link>
      </p>
    </AuthBoard>
  );
};

export default SignIn;
