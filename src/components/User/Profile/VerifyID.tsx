import { useEffect, useState } from 'react';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import { FaFileUpload } from 'react-icons/fa';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { errorMessage, userApi } from '../../../api';
import { useAppDispatch, useAppSelector } from '../../../service/redux/hooks';
import { profileUpdated } from '../../../service/redux/slices/userAuthSlice';
import Button from '../../ui/Button';
import Status from '../../ui/Status';
import { idStatus } from './idStatus';

type GovIdType = 'passport' | 'aadhaar' | 'driver-license' | 'voter-id' | 'pan-card';

interface VerifyFormValues {
  govIdType: GovIdType | '';
  govIdNumber: string;
  document: File | null;
}

const ID_TYPES: { value: GovIdType; label: string; hint: string; pattern: RegExp }[] = [
  { value: 'aadhaar', label: 'Aadhaar card', hint: '12 digits', pattern: /^\d{12}$/ },
  {
    value: 'driver-license',
    label: "Driver's licence",
    hint: '5 to 15 letters or digits',
    pattern: /^[a-zA-Z0-9]{5,15}$/,
  },
  {
    value: 'pan-card',
    label: 'PAN card',
    hint: 'e.g. ABCDE1234F',
    pattern: /^[A-Z]{5}\d{4}[A-Z]{1}$/,
  },
  {
    value: 'voter-id',
    label: 'Voter ID',
    hint: 'Up to 15 letters or digits',
    pattern: /^[a-zA-Z0-9]{1,15}$/,
  },
  {
    value: 'passport',
    label: 'Passport',
    hint: '5 to 17 letters or digits',
    pattern: /^[a-zA-Z0-9]{5,17}$/,
  },
];

const ACCEPTED = ['image/jpg', 'image/jpeg', 'image/png', 'image/avif', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

const verificationSchema = Yup.object().shape({
  govIdType: Yup.string().required('Choose the type of ID'),
  govIdNumber: Yup.string()
    .required('Enter the number on the document')
    .test('matches-pattern', 'That number does not match the chosen ID', function (value) {
      const type = ID_TYPES.find((t) => t.value === this.parent.govIdType);
      return !!value && !!type && type.pattern.test(value);
    }),
  document: Yup.mixed<File>()
    .required('Upload a photo of the document')
    .test('fileSize', 'The photo must be under 5 MB', (value) => !!value && value.size <= MAX_BYTES)
    .test(
      'fileType',
      'Use a JPG, PNG, WebP or AVIF image',
      (value) => !!value && ACCEPTED.includes(value.type),
    ),
});

const FieldError = ({ name }: { name: string }) => (
  <ErrorMessage name={name}>
    {(msg) => (
      <p role="alert" className="mt-1.5 text-sm font-medium text-vermilion">
        {msg}
      </p>
    )}
  </ErrorMessage>
);

const VerifyID = () => {
  const user = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const status = idStatus(user.isVerified);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const handleVerifySubmit = async (values: VerifyFormValues) => {
    try {
      const formData = new FormData();
      formData.append('govIdType', values.govIdType);
      formData.append('govIdNumber', values.govIdNumber);
      if (values.document) formData.append('document', values.document);
      const data = await userApi.submitVerification(user.userId, formData);
      if (data.message === 'success') {
        dispatch(profileUpdated({ isVerified: 'pending' }));
        toast.success('Sent. An admin will review your ID.');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (status === 'verified' || status === 'pending') {
    return (
      <div className="panel max-w-2xl p-6">
        <Status word={status} />
        <h2 className="letter mt-3 text-letter-md text-enamel">
          {status === 'verified' ? 'Your ID is checked' : 'Your ID is with an admin'}
        </h2>
        <p className="mt-2 text-tar/75">
          {status === 'verified'
            ? 'Everyone you ride with sees "verified" next to your name.'
            : 'You will see "verified" here once it is approved. You can keep using VoyaGo meanwhile.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid max-w-4xl gap-8 md:grid-cols-[14rem_1fr]">
      <div className="text-tar/75">
        <p>
          An admin compares the number with the photo and your name. Only admins see the document;
          other people only see whether you are verified.
        </p>
        {status === 'rejected' && (
          <p className="mt-4 border-l-[6px] border-vermilion pl-3 text-tar">
            Your last upload was not accepted. Check the photo is sharp and the number matches.
          </p>
        )}
      </div>
      <Formik<VerifyFormValues>
        initialValues={{ govIdType: '', govIdNumber: '', document: null }}
        validationSchema={verificationSchema}
        onSubmit={handleVerifySubmit}
      >
        {({ setFieldValue, setFieldTouched, values, isSubmitting }) => {
          const type = ID_TYPES.find((t) => t.value === values.govIdType);
          return (
            <Form className="panel p-5">
              <div className="mb-4">
                <div className="field-box">
                  <label htmlFor="gov-id-type" className="field-label block">
                    Type of ID
                  </label>
                  <Field
                    as="select"
                    id="gov-id-type"
                    name="govIdType"
                    className="field-input cursor-pointer"
                  >
                    <option value="">Choose one</option>
                    {ID_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Field>
                </div>
                <FieldError name="govIdType" />
              </div>

              <div className="mb-4">
                <div className="field-box">
                  <label htmlFor="gov-id-number" className="field-label block">
                    ID number
                  </label>
                  <Field
                    id="gov-id-number"
                    name="govIdNumber"
                    autoComplete="off"
                    placeholder={type?.hint ?? 'The number printed on the document'}
                    className="field-input figures"
                  />
                </div>
                <FieldError name="govIdNumber" />
              </div>

              <div className="mb-6">
                <label
                  htmlFor="document"
                  className="flex cursor-pointer items-center gap-4 border-[3px] border-dashed border-tar/50 p-4 transition-colors hover:border-tar hover:bg-chalk-deep focus-within:border-tar"
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt=""
                      className="h-16 w-24 border-2 border-tar object-cover"
                    />
                  ) : (
                    <FaFileUpload aria-hidden className="h-8 w-8 text-enamel" />
                  )}
                  <span>
                    <span className="block font-semibold">
                      {values.document ? values.document.name : 'Photo of the document'}
                    </span>
                    <span className="text-sm text-tar/70">JPG, PNG, WebP or AVIF, under 5 MB</span>
                  </span>
                  <input
                    type="file"
                    id="document"
                    name="document"
                    accept={ACCEPTED.join(',')}
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (!file) return;
                      setFieldValue('document', file);
                      setFieldTouched('document', true, false);
                      setPreview(URL.createObjectURL(file));
                    }}
                  />
                </label>
                <FieldError name="document" />
              </div>

              <Button type="submit" paint="vermilion" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Verify ID'}
              </Button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default VerifyID;
