import { useEffect, useRef, useState } from 'react';
import { Form, Formik } from 'formik';
import { FaCamera } from 'react-icons/fa';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { errorMessage, userApi } from '../../../api';
import { EditProfileProps, EditProfileValues } from '../../../interfaces/interface';
import { useAppDispatch, useAppSelector } from '../../../service/redux/hooks';
import { profileUpdated } from '../../../service/redux/slices/userAuthSlice';
import { avatarUrl } from '../../../utils/avatar';
import Button from '../../ui/Button';
import TextField from '../../ui/TextField';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const validationSchema = Yup.object().shape({
  name: Yup.string().trim().required('Name is required'),
  phoneNumber: Yup.string()
    .required('Phone number is required')
    .matches(/^\d{10}$/, 'Phone number must be 10 digits'),
});

const EditProfile: React.FC<EditProfileProps> = ({ onUpdate }) => {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.user);
  const initialValues: EditProfileValues = {
    name: currentUser.user || '',
    phoneNumber: currentUser.phoneNumber || '',
    userImage: null,
  };
  const [preview, setPreview] = useState(avatarUrl(currentUser.image));
  const fileRef = useRef<HTMLInputElement>(null);

  // Free the object URL of a picked photo.
  useEffect(
    () => () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const handleSubmit = async (values: EditProfileValues) => {
    const changed =
      values.name !== initialValues.name ||
      values.phoneNumber !== initialValues.phoneNumber ||
      !!values.userImage;
    if (!changed) {
      toast.info('No changes to update');
      return;
    }

    const formData = new FormData();
    formData.append('name', values.name.trim());
    formData.append('phoneNumber', values.phoneNumber);
    if (values.userImage) formData.append('userImage', values.userImage);

    try {
      const data = await userApi.updateProfile(currentUser.userId, formData);
      if (data.message === 'success') {
        // Only the edited fields change; verification status etc. are kept.
        dispatch(
          profileUpdated({ user: data.name, phoneNumber: data.phoneNumber, image: data.userImage }),
        );
        toast.success('Profile updated');
        onUpdate();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the profile'));
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ setFieldValue, isSubmitting }) => (
        <Form className="grid max-w-3xl gap-8 md:grid-cols-[12rem_1fr]">
          <div>
            <p className="field-label mb-2">Photo</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group relative block h-44 w-44 border-[3px] border-tar"
            >
              <img src={preview} alt="" className="h-full w-full object-cover" />
              <span className="letter absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-tar/85 pb-1 pt-2 text-letter-xs text-chalk transition-colors group-hover:bg-enamel">
                <FaCamera aria-hidden className="-mt-1" /> Change photo
              </span>
            </button>
            <input
              type="file"
              name="userImage"
              ref={fileRef}
              hidden
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > MAX_PHOTO_BYTES) {
                  toast.error('The photo must be under 2 MB');
                  return;
                }
                setFieldValue('userImage', file);
                setPreview(URL.createObjectURL(file));
              }}
            />
            <p className="mt-2 text-sm text-tar/70">A clear face, under 2 MB.</p>
          </div>

          <div className="panel p-5">
            <TextField name="name" label="Name" autoComplete="name" />
            <TextField
              name="phoneNumber"
              label="Mobile number"
              inputMode="tel"
              autoComplete="tel"
            />
            <div className="field-box mb-6 bg-chalk-deep">
              <span className="field-label block">Email</span>
              <span className="block py-1 text-tar/75">{currentUser.email}</span>
              <span className="text-sm text-tar/70">
                Your email is your sign-in and can't be changed.
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" paint="vermilion" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Update Profile'}
              </Button>
              <Button type="button" paint="outline-tar" onClick={onUpdate}>
                Cancel
              </Button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default EditProfile;
