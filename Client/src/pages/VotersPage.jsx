import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Users } from 'lucide-react';
import { voterService } from '../services/voterService';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/LoadingSpinner';
import {
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../components/ui/Table';
import { SAMPLE_CITIES } from '../utils/constants';
import { formatDateTime, formatRelative } from '../utils/formatters';

const VotersPage = () => {
  const [voters, setVoters] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchVoters = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (cityFilter) params.city = cityFilter;
      if (statusFilter) params.status = statusFilter;

      const response = await voterService.list(params);
      setVoters(response.data || []);
      setPagination(response.pagination || { page: 1, pages: 1, total: 0, limit: 20 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [cityFilter, statusFilter]);

  useEffect(() => {
    fetchVoters(1);
  }, [fetchVoters]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Voter Management</h1>
          <p className="mt-1 text-slate-500">View registered voters and their biometric enrollment status</p>
        </div>
        <Button variant="secondary" onClick={() => fetchVoters(pagination.page)}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="flex flex-wrap gap-4">
        <div className="w-48">
          <Select
            label="City"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="All Cities"
            options={SAMPLE_CITIES.map((c) => ({ value: c, label: c }))}
          />
        </div>
        <div className="w-48">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All Statuses"
            options={[
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'deactivated', label: 'Deactivated' },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <PageLoader />
      ) : voters.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No voters found"
          description="Voters registered via IoT kiosks will appear here."
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table>
            <TableHead>
              <TableHeaderCell>Voter ID</TableHeaderCell>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>City</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Registered</TableHeaderCell>
              <TableHeaderCell>Last Auth</TableHeaderCell>
            </TableHead>
            <TableBody>
              {voters.map((voter) => (
                <TableRow key={voter._id}>
                  <TableCell className="font-mono text-xs font-medium">{voter.voterId}</TableCell>
                  <TableCell>
                    {voter.firstName} {voter.lastName}
                  </TableCell>
                  <TableCell className="text-xs">{voter.email}</TableCell>
                  <TableCell>{voter.city}</TableCell>
                  <TableCell>
                    <Badge status={voter.status === 'active' ? 'active' : voter.status} />
                  </TableCell>
                  <TableCell className="text-xs">{formatDateTime(voter.registrationDate)}</TableCell>
                  <TableCell className="text-xs">
                    {voter.lastAuthAt ? formatRelative(voter.lastAuthAt) : 'Never'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-4 pb-4">
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              total={pagination.total}
              onPageChange={fetchVoters}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VotersPage;
