import { Link, useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { errorMessage, userApi } from '../../../api';

const validationSchema = Yup.object({
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/^\S*$/, 'Password cannot contain blank spaces')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Confirm password is required'),
});

const NewPassword = ({ email, resetToken }: { email: string; resetToken: string }) => {
  const navigate = useNavigate();
  const submit = async (values: { password: string; confirmPassword: string }) => {
    try {
      const data = await userApi.resetPassword({ email, password: values.password, resetToken });
      if (data.message === 'success') {
        toast.success('Password updated. Please sign in.');
        navigate('/signin');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Formik
      initialValues={{ password: '', confirmPassword: '' }}
      validationSchema={validationSchema}
      onSubmit={submit}
    >
      {({ isSubmitting }) => (
        <Form noValidate>
          <p className="letter mb-4 text-letter-sm text-enamel">Choose a new password</p>
          <TextField
            name="password"
            label="New password"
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
          <Button type="submit" paint="vermilion" className="mt-2 w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Update Password'}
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
  );
};

export default NewPassword;
