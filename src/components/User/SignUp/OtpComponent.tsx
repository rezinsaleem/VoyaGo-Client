import React from 'react';
import CodeStep from '../../ui/CodeStep';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { errorMessage, userApi } from '../../../api';
import { useAppDispatch } from '../../../service/redux/hooks';
import { startUserSession } from '../../../service/redux/session';
import { OtpComponentProps } from '../../../interfaces/interface';

const OtpComponent: React.FC<OtpComponentProps> = ({ values }) => {
  const handleResend = async () => {
    try {
      const data = await userApi.resendSignupCode({ email: values.email, name: values.username });
      if (data.message === 'success') toast.success('A new code has been sent');
      else toast.error(data.message || 'Failed to send the code');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const verifyOtp = async (otp: string) => {
    try {
      const data = await userApi.register({
        email: values.email,
        name: values.username,
        password: values.password,
        phoneNumber: values.phoneNumber,
        userImage: '',
        otp,
      });
      if (data.message === 'Success') {
        dispatch(startUserSession(data));
        toast.success('Welcome to VoyaGo!');
        navigate('/');
      } else if (data.message === 'UserExist') {
        toast.error('An account with this email already exists');
      } else {
        // e.g. wrong, expired or locked code: the server says which.
        toast.error(data.message || 'Registration failed');
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return <CodeStep onVerify={verifyOtp} onResend={handleResend} />;
};

export default OtpComponent;
