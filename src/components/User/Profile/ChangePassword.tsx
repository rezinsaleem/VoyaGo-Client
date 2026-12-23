import { Form, Formik } from 'formik';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { errorMessage, userApi } from '../../../api';
import { EditProfileProps, PasswordValues } from '../../../interfaces/interface';
import { useAppSelector } from '../../../service/redux/hooks';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';

const validationSchema = Yup.object({
  currentPassword: Yup.string().required('Current password is required'),
  newPassword: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .notOneOf([Yup.ref('currentPassword')], 'Choose a password different from the current one')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
    .required('Confirm password is required'),
});

const ChangePassword: React.FC<EditProfileProps> = ({ onUpdate }) => {
  const { userId } = useAppSelector((state) => state.user);

  const handleSubmit = async (values: PasswordValues) => {
    try {
      const data = await userApi.changePassword(userId, {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      if (data.message === 'success') {
        toast.success('Password changed');
        onUpdate();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="grid max-w-3xl gap-8 md:grid-cols-[12rem_1fr]">
      <p className="text-tar/75">
        At least 8 characters. Forgot the current one? Sign out and use "Forgot password" on the
        sign-in page.
      </p>
      <Formik
        initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="panel p-5">
            <TextField
              name="currentPassword"
              label="Current password"
              type="password"
              autoComplete="current-password"
            />
            <TextField
              name="newPassword"
              label="New password"
              type="password"
              autoComplete="new-password"
            />
            <TextField
              name="confirmPassword"
              label="New password again"
              type="password"
              autoComplete="new-password"
            />
            <Button type="submit" paint="vermilion" disabled={isSubmitting} className="mt-2">
              {isSubmitting ? 'Saving…' : 'Change Password'}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ChangePassword;
