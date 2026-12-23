import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi, errorMessage, type AccountStatus, type AdminUser as User } from '../../../api';
import { avatarUrl } from '../../../utils/avatar';
import ConfirmDialog from '../../ui/ConfirmDialog';
import DataTable, { type Column } from '../../ui/DataTable';
import Status from '../../ui/Status';
import AdminShell from '../AdminShell';
import { idWord } from '../shared/adminFormat';

const UserManage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<User | null>(null);

  const load = useCallback(async () => {
    try {
      setUsers(await adminApi.users());
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleBlock = async (user: User) => {
    setPending(null);
    const next: AccountStatus = user.accountStatus === 'UnBlocked' ? 'Blocked' : 'UnBlocked';
    try {
      const data = await adminApi.setAccountStatus(user._id, next);
      if (data.message === 'success') {
        toast.success(`${user.name} is ${next === 'Blocked' ? 'blocked' : 'unblocked'}.`);
        setUsers((list) =>
          list.map((u) => (u._id === user._id ? { ...u, accountStatus: next } : u)),
        );
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
      render: (u) => (
        <span className="flex items-center gap-3">
          <img
            src={avatarUrl(u.userImage)}
            alt=""
            className="h-9 w-9 border-2 border-tar object-cover"
          />
          <Link to={`/admin/users/${u._id}`} className="font-semibold hover:underline">
            {u.name}
          </Link>
        </span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sort: (a, b) => a.email.localeCompare(b.email),
      render: (u) => u.email,
    },
    {
      key: 'phone',
      header: 'Mobile',
      render: (u) => <span className="figures">{u.phoneNumber}</span>,
    },
    {
      key: 'id',
      header: 'ID',
      sort: (a, b) => idWord(a.isVerified).localeCompare(idWord(b.isVerified)),
      render: (u) => <Status word={idWord(u.isVerified)} />,
    },
    {
      key: 'account',
      header: 'Account',
      sort: (a, b) => a.accountStatus.localeCompare(b.accountStatus),
      render: (u) => <Status word={u.accountStatus === 'Blocked' ? 'blocked' : 'active'} />,
    },
    {
      key: 'action',
      header: 'Action',
      className: 'text-right',
      render: (u) => (
        <button
          type="button"
          onClick={() => (u.accountStatus === 'UnBlocked' ? setPending(u) : toggleBlock(u))}
          className={`letter w-24 border-[3px] pt-1 text-letter-xs transition-colors ${
            u.accountStatus === 'UnBlocked'
              ? 'border-tar hover:bg-vermilion hover:text-chalk'
              : 'border-enamel bg-enamel text-chalk hover:bg-enamel-deep'
          }`}
        >
          {u.accountStatus === 'UnBlocked' ? 'Block' : 'Unblock'}
        </button>
      ),
    },
  ];

  const blocked = users.filter((u) => u.accountStatus === 'Blocked').length;

  return (
    <AdminShell
      title="Users"
      intro={loading ? undefined : `${users.length} accounts · ${blocked} blocked`}
    >
      <DataTable
        label="Users"
        rows={users}
        columns={columns}
        rowKey={(u) => u._id}
        loading={loading}
        empty="No one has signed up yet."
        search={{
          placeholder: 'Search name, email or mobile',
          match: (u, q) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phoneNumber.includes(q),
        }}
      />
      <ConfirmDialog
        open={!!pending}
        title={`Block ${pending?.name ?? ''}?`}
        confirmLabel="Block account"
        cancelLabel="Cancel"
        onConfirm={() => pending && toggleBlock(pending)}
        onClose={() => setPending(null)}
      >
        They are signed out and can't sign in, book or publish until you unblock them.
      </ConfirmDialog>
    </AdminShell>
  );
};

export default UserManage;
