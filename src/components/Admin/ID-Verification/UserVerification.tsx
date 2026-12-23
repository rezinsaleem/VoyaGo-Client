import { useEffect, useState } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi, errorMessage, type AdminUser as User } from '../../../api';
import DataTable, { type Column } from '../../ui/DataTable';
import Status from '../../ui/Status';
import AdminShell from '../AdminShell';
import { ID_TYPE_LABEL, idWord } from '../shared/adminFormat';

const ORDER = { pending: 0, rejected: 1, true: 2 } as Record<string, number>;

const UserVerification = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .users()
      .then((data) =>
        setUsers(
          data
            .filter((u) => u.isVerified in ORDER)
            // Waiting reviews first.
            .sort((a, b) => ORDER[a.isVerified] - ORDER[b.isVerified]),
        ),
      )
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const waiting = users.filter((u) => u.isVerified === 'pending').length;

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
      render: (u) => (
        <span>
          <span className="block font-semibold">{u.name}</span>
          <span className="text-sm text-tar/65">{u.email}</span>
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Document',
      render: (u) => ID_TYPE_LABEL[u.verificationDetails?.govIdType ?? ''] ?? '—',
    },
    {
      key: 'number',
      header: 'Number',
      render: (u) => <span className="figures">{u.verificationDetails?.govIdNumber || '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sort: (a, b) => ORDER[a.isVerified] - ORDER[b.isVerified],
      render: (u) => <Status word={idWord(u.isVerified)} />,
    },
    {
      key: 'open',
      header: '',
      className: 'text-right',
      render: (u) => (
        <Link
          to={`/admin/users/${u._id}`}
          className="inline-flex items-center gap-2 font-semibold text-enamel underline"
          aria-label={`${u.isVerified === 'pending' ? 'Review' : 'View'} ${u.name}`}
        >
          {u.isVerified === 'pending' ? 'Review' : 'View'}{' '}
          <FaArrowRight aria-hidden className="text-sm" />
        </Link>
      ),
    },
  ];

  return (
    <AdminShell
      title="ID checks"
      intro={
        loading
          ? undefined
          : waiting
            ? `${waiting} waiting for review. Past decisions are listed below.`
            : 'Nothing is waiting. Earlier decisions are listed for reference.'
      }
    >
      <DataTable
        label="ID checks"
        rows={users}
        columns={columns}
        rowKey={(u) => u._id}
        loading={loading}
        empty="No one has sent an ID yet."
        search={{
          placeholder: 'Search name or email',
          match: (u, q) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
        }}
      />
    </AdminShell>
  );
};

export default UserVerification;
