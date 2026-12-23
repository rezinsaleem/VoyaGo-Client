import { useEffect, useState } from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi, errorMessage, type AdminUser as User } from '../../../api';
import { avatarUrl } from '../../../utils/avatar';
import Button from '../../ui/Button';
import ConfirmDialog from '../../ui/ConfirmDialog';
import Status from '../../ui/Status';
import AdminShell from '../AdminShell';
import { ID_TYPE_LABEL, documentUrl, idWord } from '../shared/adminFormat';

const UserDetails = () => {
  const [user, setUser] = useState<User | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    adminApi
      .user(id)
      .then(setUser)
      .catch((error) => toast.error(errorMessage(error)));
  }, [id]);

  const decide = async (action: 'accepted' | 'rejected') => {
    if (!id) return;
    setRejecting(false);
    setBusy(true);
    try {
      const data = await adminApi.decideVerification(
        id,
        action,
        action === 'rejected' ? reason.trim() : '',
      );
      if (data.message === 'verified' || data.message === 'rejected') {
        toast.success(data.message === 'verified' ? `${user?.name} is verified.` : 'ID rejected.');
        navigate('/admin/ID-approval');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const details = user?.verificationDetails;
  const doc = documentUrl(details?.document);

  return (
    <AdminShell
      title={user?.name ?? 'ID check'}
      intro={
        <Link
          to="/admin/ID-approval"
          className="inline-flex items-center gap-2 font-semibold text-enamel underline"
        >
          <FaArrowLeft aria-hidden className="text-sm" /> All ID checks
        </Link>
      }
    >
      {!user ? (
        <div
          className="h-64 animate-pulse bg-chalk-deep motion-reduce:animate-none"
          aria-label="Loading"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
          <div className="space-y-6">
            <section className="panel">
              <div className="flex items-center gap-4 border-b-[3px] border-tar p-5">
                <img
                  src={avatarUrl(user.userImage)}
                  alt=""
                  className="h-16 w-16 border-[3px] border-tar object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold">{user.name}</p>
                  <Status word={idWord(user.isVerified)} />
                </div>
              </div>
              <dl className="divide-y-2 divide-tar/10">
                {[
                  ['Email', user.email],
                  ['Mobile', user.phoneNumber],
                  ['Document', ID_TYPE_LABEL[details?.govIdType ?? ''] ?? '—'],
                  ['Number', details?.govIdNumber || '—'],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 px-5 py-3">
                    <dt className="field-label pt-0.5">{k}</dt>
                    <dd className="figures min-w-0 break-words font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {user.isVerified === 'pending' && (
              <section className="panel p-5">
                <h2 className="letter text-letter-sm text-enamel">Decision</h2>
                <p className="mt-1 text-sm text-tar/75">
                  Check that the name matches the account and the number matches the photo.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button paint="enamel" disabled={busy} onClick={() => decide('accepted')}>
                    Accept
                  </Button>
                  <Button paint="outline-tar" disabled={busy} onClick={() => setRejecting(true)}>
                    Reject
                  </Button>
                </div>
              </section>
            )}
          </div>

          <section aria-labelledby="doc-title">
            <h2 id="doc-title" className="field-label mb-2">
              Uploaded document
            </h2>
            {doc ? (
              <a href={doc} target="_blank" rel="noreferrer" className="panel block p-2">
                <img
                  src={doc}
                  alt={`${ID_TYPE_LABEL[details?.govIdType ?? ''] ?? 'ID document'} uploaded by ${user.name}`}
                  className="max-h-[70vh] w-full object-contain"
                />
                <span className="sr-only">(opens full size in a new tab)</span>
              </a>
            ) : (
              <p className="panel p-6 text-tar/70">No document uploaded.</p>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={rejecting}
        title="Reject this ID?"
        confirmLabel="Reject"
        cancelLabel="Cancel"
        confirmDisabled={!reason.trim()}
        onConfirm={() => decide('rejected')}
        onClose={() => setRejecting(false)}
      >
        <label className="block">
          <span className="mb-1 block">
            We email this reason to them, so they can fix it and try again.
          </span>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            required
            className="w-full border-[3px] border-tar bg-chalk p-2 focus:border-enamel focus:outline-none"
            placeholder="e.g. The photo is blurred and the number can't be read."
          />
        </label>
      </ConfirmDialog>
    </AdminShell>
  );
};

export default UserDetails;
