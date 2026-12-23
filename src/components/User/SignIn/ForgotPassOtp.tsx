import { useState } from 'react';
import CodeStep from '../../ui/CodeStep';
import { toast } from 'react-toastify';
import { errorMessage, userApi } from '../../../api';
import NewPassword from './NewPassword';

const ForgotPassOtp = ({ email }: { email: string | null }) => {
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  // Issued by the server once the OTP is verified; required to set the new password.
  const [resetToken, setResetToken] = useState<string>('');
  const handleResend = async () => {
    try {
      // A new reset code (the old one stops working).
      const data = await userApi.requestResetCode(email ?? '');
      if (data.message === 'success') toast.success('A new code has been sent');
      else toast.error(data.message);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const verifyOtp = async (otp: string) => {
    try {
      const data = await userApi.verifyResetCode({ email: email ?? '', otp });
      if (data.message === 'success' && data.resetToken) {
        setResetToken(data.resetToken);
        setShowNewPassword(true);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return showNewPassword ? (
    <NewPassword email={email || ''} resetToken={resetToken} />
  ) : (
    <CodeStep onVerify={verifyOtp} onResend={handleResend} />
  );
};

export default ForgotPassOtp;
