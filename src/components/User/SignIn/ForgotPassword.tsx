import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import AuthBoard from '../../ui/AuthBoard';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';
import { errorMessage, userApi } from '../../../api';
import { useState } from 'react';
import ForgotPassOtp from './ForgotPassOtp';

const ForgotPassword = () => {
  const [otpPage, setOtpPage] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .email('Invalid email address')
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email must contain "@" and "." without spaces')
      .required('Email is required'),
  });

  const handleSubmit = async ({ email }: { email: string }) => {
    try {
      const data = await userApi.requestResetCode(email);
      if (data.message === 'success') {
        // Same answer whether or not the email is registered.
        toast.success('If this email has an account, a code is on its way');
        setEmail(email);
        setOtpPage(true);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthBoard
      title={
        <>
          Reset your <span className="text-marigold">password</span>
        </>
      }
      intro={
        otpPage
          ? `If ${email} has an account, a 4-digit code is on its way. Enter it, then choose a new password.`
          : 'Enter the email you signed up with. We will send a code to confirm it is you.'
      }
    >
      {otpPage ? (
        <ForgotPassOtp email={email} />
      ) : (
        <Formik
          initialValues={{ email: '' }}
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
              <Button
                type="submit"
                paint="vermilion"
                className="mt-2 w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending…' : 'Send code'}
              </Button>
              <p className="mt-6 text-center text-tar/75">
                Remembered it?{' '}
                <Link to="/signin" className="font-semibold text-enamel underline">
                  Sign in
                </Link>
              </p>
            </Form>
          )}
        </Formik>
      )}
    </AuthBoard>
  );
};

export default ForgotPassword;
