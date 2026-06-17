import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw, Vote } from 'lucide-react';
import { electionService } from '../services/electionService';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/LoadingSpinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../components/ui/Table';
import { ELECTION_STATUSES } from '../utils/constants';
import { formatDate, formatNumber } from '../utils/formatters';

const ElectionsPage = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchElections = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await electionService.list(params);
      setElections(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchElections();
  }, [fetchElections]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    setError('');
    setSuccess('');
    try {
      await electionService.updateStatus(id, newStatus);
      setSuccess('Election status updated successfully');
      fetchElections();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Election Management</h1>
          <p className="mt-1 text-slate-500">Create, monitor, and manage elections</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={fetchElections}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Link to="/elections/create">
            <Button>
              <Plus className="h-4 w-4" />
              Create Election
            </Button>
          </Link>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All Statuses"
            options={ELECTION_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          />
        </div>
        <p className="text-sm text-slate-500">{elections.length} election(s)</p>
      </div>

      {loading ? (
        <PageLoader />
      ) : elections.length === 0 ? (
        <EmptyState
          icon={Vote}
          title="No elections found"
          description="Create your first election to get started."
          action={
            <Link to="/elections/create">
              <Button>Create Election</Button>
            </Link>
          }
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table>
            <TableHead>
              <TableHeaderCell>Title</TableHeaderCell>
              <TableHeaderCell>Code</TableHeaderCell>
              <TableHeaderCell>Cities</TableHeaderCell>
              <TableHeaderCell>Period</TableHeaderCell>
              <TableHeaderCell>Votes</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </TableHead>
            <TableBody>
              {elections.map((election) => (
                <TableRow key={election._id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{election.title}</p>
                    <p className="text-xs text-slate-500">{election.candidates?.length} candidates</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{election.electionCode}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {election.cities?.slice(0, 2).map((city) => (
                        <span key={city} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                          {city}
                        </span>
                      ))}
                      {election.cities?.length > 2 && (
                        <span className="text-xs text-slate-400">+{election.cities.length - 2}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs">{formatDate(election.startDate)}</p>
                    <p className="text-xs text-slate-400">to {formatDate(election.endDate)}</p>
                  </TableCell>
                  <TableCell>{formatNumber(election.totalVotes)}</TableCell>
                  <TableCell>
                    <Badge status={election.status} />
                  </TableCell>
                  <TableCell>
                    <select
                      value={election.status}
                      disabled={updatingId === election._id}
                      onChange={(e) => handleStatusChange(election._id, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs capitalize"
                    >
                      {ELECTION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default ElectionsPage;
