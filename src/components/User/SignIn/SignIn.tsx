import { Formik, Field, Form, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../Home/Navbar';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { errorMessage, userApi, type Session } from '../../../api';
import { useAppDispatch } from '../../../service/redux/hooks';
import { startUserSession } from '../../../service/redux/session';

const SignIn = () => {
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
  };
  const navigate = useNavigate();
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
        navigate('/');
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
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-blue-100 to-gray-200">
        {/* Heading */}
        <h2 className="text-4xl font-bold text-gray-700 my-10 text-center">
          Welcome Back to <span style={{ color: 'rgb(129, 190, 91)' }}>Voya</span>
          <span className="text-gray-600">Go</span>!
        </h2>

        {/* Main Container */}
        <div className="flex w-full max-w-6xl mx-auto relative">
          {/* Left Image Section */}
          <div className="hidden md:block w-1/3 fixed left-0 top-2/5 h-screen items-center justify-center">
            <img src="/signup.svg" alt="Left Image" className="w-full" />
          </div>

          {/* Center Section: Sign In */}
          <div className="w-full md:w-1/3 bg-white mx-auto bg-opacity-30 backdrop-blur-md p-8 rounded-lg relative shadow-lg mb-4 z-20 min-h-[400px] flex flex-col justify-center">
            <Formik
              initialValues={{
                email: '',
                password: '',
              }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <>
                  <Form>
                    <div className="mb-4">
                      <label className="block text-gray-700 font-medium mb-1">Email</label>
                      <Field
                        type="email"
                        name="email"
                        className="w-full p-2 border rounded-md shadow-sm focus:outline-none focus:border-slate-700"
                        placeholder="Enter your email"
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    <div className="mb-4 relative">
                      <label className="block text-gray-700 font-medium mb-1">Password</label>
                      <div className="relative">
                        <Field
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          className="w-full p-2 pr-10 border rounded-md shadow-sm focus:outline-none focus:border-slate-700"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          onClick={togglePasswordVisibility}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        >
                          <img
                            src={showPassword ? '/hide.png' : '/show.png'}
                            alt={showPassword ? 'Hide password' : 'Show password'}
                            className="w-5 h-5"
                          />
                        </button>
                      </div>
                      <ErrorMessage
                        name="password"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                    <div className="-mt-3 mb-5 ml-1 text-sm">
                      <Link to={'/forgot-password'} className="text-blue-600 hover:underline">
                        Forgot Password?
                      </Link>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-800 hover:bg-black text-white font-semibold py-2 px-4 rounded-md shadow-md mb-6"
                      disabled={isSubmitting}
                    >
                      Sign In
                    </button>
                  </Form>
                  <div className="mt-4 flex items-center justify-center">
                    <span className="text-gray-400">or</span>
                  </div>

                  <div className="w-full mt-3 flex items-center justify-center">
                    <GoogleLogin
                      ux_mode="popup"
                      onSuccess={googleLogin}
                      size="large"
                      shape="pill"
                      theme="filled_black"
                    />
                  </div>
                  <p className="mt-6 text-center text-gray-600">
                    Don't have an account?{' '}
                    <Link to={'/signup'} className="text-blue-600 hover:underline">
                      Sign Up
                    </Link>
                  </p>
                </>
              )}
            </Formik>
          </div>

          {/* Right Image Section */}
          <div className="hidden md:block w-1/3 fixed right-0 top-2/5 h-screen items-center justify-center">
            <img src="/signup1.svg" alt="Right Image" className="w-full" />
          </div>
        </div>
      </div>
    </>
  );
};

export default SignIn;
