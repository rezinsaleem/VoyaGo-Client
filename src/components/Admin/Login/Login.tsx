import { Form, Formik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { adminApi, errorMessage } from '../../../api';
import { useAppDispatch } from '../../../service/redux/hooks';
import { startAdminSession } from '../../../service/redux/session';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';

const validationSchema = Yup.object().shape({
  email: Yup.string().trim().email('Invalid email').required('Email is required'),
  password: Yup.string().trim().required('Password is required'),
});

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (values: { email: string; password: string }) => {
    try {
      const data = await adminApi.login(values);
      if (data.message === 'Success') {
        dispatch(startAdminSession(data.name, data.token));
        toast.success('Signed in');
        navigate('/admin/dashboard');
      } else {
        toast.error(
          data.message === 'Invalid Credentials'
            ? 'Invalid email or password'
            : data.message || 'Sign-in failed',
        );
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-tar p-3 md:p-6">
      <div className="tape w-full max-w-md bg-chalk">
        <div className="p-6 md:p-8">
          <p className="flex items-center gap-2">
            <img src="/VOYAGO.png" alt="" className="h-9 w-9 border-2 border-tar" />
            <span className="letter pt-1 text-letter-sm leading-none tracking-[0.08em]">
              VoyaGo
            </span>
            <span className="letter ml-1 bg-marigold px-1.5 pt-0.5 text-letter-xs leading-tight">
              Admin
            </span>
          </p>
          <h1 className="letter mt-6 text-letter-lg leading-none text-enamel">Admin desk</h1>
          <p className="mt-2 text-tar/75">Users, rides and ID checks. Staff accounts only.</p>
          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="mt-6" noValidate>
                <TextField
                  name="email"
                  label="Email"
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                />
                <TextField
                  name="password"
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                />
                <Button
                  type="submit"
                  paint="vermilion"
                  size="md"
                  className="mt-2 w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Signing in…' : 'Sign In'}
                </Button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </main>
  );
};

export default Login;
