import React, { useState } from 'react';
import { Formik, Form } from 'formik';
import AuthBoard from '../../ui/AuthBoard';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';
import * as Yup from 'yup';
import { errorMessage, userApi } from '../../../api';
import { toast } from 'react-toastify';
import OtpComponent from './OtpComponent';
import { Link } from 'react-router-dom';
import { SignUpFormValues } from '../../../interfaces/interface';

const SignUp: React.FC = () => {
  const [otpPage, setOtpPage] = useState<boolean | null>(null);
  const [formValues, setFormValues] = useState<SignUpFormValues>({
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });

  const validationSchema = Yup.object({
    username: Yup.string()
      .trim() // Removes leading and trailing spaces
      .required('Username is required'),

    email: Yup.string()
      .email('Invalid email address') // Checks for valid email format
      .matches(
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Invalid email format, ensure it contains '@' and '.' without spaces",
      )
      .required('Email is required'),

    phoneNumber: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
      .required('Phone number is required'),

    password: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/^\S*$/, 'Password cannot contain blank spaces')
      .required('Password is required'),

    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password')], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const handleSubmit = async (values: SignUpFormValues) => {
    setFormValues(values);
    try {
      const data = await userApi.requestSignupCode({ email: values.email, name: values.username });
      if (data.message === 'success') {
        toast.success('We emailed you a 4-digit code');
        setOtpPage(true);
      } else if (data.message === 'UserExist') {
        toast.error('An account with this email already exists');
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
        otpPage ? (
          <>
            Check your <span className="text-marigold">email</span>
          </>
        ) : (
          <>
            Join the <span className="text-marigold">road</span>
          </>
        )
      }
      intro={
        otpPage
          ? `We sent a 4-digit code to ${formValues.email}. Enter it to finish creating your account.`
          : 'One account to find rides, publish your own, and talk to the people you travel with.'
      }
      notes={
        otpPage ? undefined : ['We confirm your email with a code', 'Verify your ID later to drive']
      }
    >
      {otpPage ? (
        <OtpComponent values={formValues} />
      ) : (
        <Formik
          initialValues={{
            username: '',
            email: '',
            phoneNumber: '',
            password: '',
            confirmPassword: '',
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form noValidate>
              <TextField
                name="username"
                label="Your name"
                placeholder="As on your ID"
                autoComplete="name"
              />
              <TextField
                name="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />
              <TextField
                name="phoneNumber"
                label="Phone"
                type="tel"
                inputMode="tel"
                placeholder="10-digit mobile number"
                autoComplete="tel-national"
              />
              <TextField
                name="password"
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />
              <TextField
                name="confirmPassword"
                label="Confirm password"
                type="password"
                placeholder="Type it again"
                autoComplete="new-password"
              />
              <Button
                type="submit"
                paint="vermilion"
                className="mt-2 w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending code…' : 'Sign Up'}
              </Button>
              <p className="mt-6 text-center text-tar/75">
                Already have an account?{' '}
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

export default SignUp;
