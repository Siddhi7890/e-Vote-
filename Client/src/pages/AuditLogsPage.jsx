import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import { auditService } from '../services/auditService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Card, StatCard } from '../components/ui/Card';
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
import { formatDateTime, formatNumber } from '../utils/formatters';

const ACTION_TYPES = [
  'ADMIN_LOGIN_SUCCESS',
  'ADMIN_LOGIN_FAILED',
  'VOTER_REGISTERED',
  'VOTER_AUTH_SUCCESS',
  'VOTER_AUTH_FAILED',
  'VOTE_CAST',
  'VOTE_REJECTED_DUPLICATE',
  'ELECTION_CREATED',
  'ELECTION_STATUS_CHANGED',
  'RESULTS_VIEWED',
];

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 50 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    action: '',
    city: '',
    status: '',
    from: '',
    to: '',
  });

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 50, ...filters };
      Object.keys(params).forEach((key) => {
        if (!params[key]) delete params[key];
      });

      const response = await auditService.getLogs(params);
      setLogs(response.data || []);
      setPagination(response.pagination || { page: 1, pages: 1, total: 0, limit: 50 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLogs(1);
  }, [fetchLogs]);

  useEffect(() => {
    auditService.getStats().then((res) => setStats(res.data)).catch(() => {});
  }, []);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
          <p className="mt-1 text-slate-500">Track all system activities and security events</p>
        </div>
        <Button variant="secondary" onClick={() => fetchLogs(pagination.page)}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && <Alert type="error" message={error} />}

      {stats && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Action Types"
            value={stats.byAction?.length || 0}
            icon={ScrollText}
            color="primary"
          />
          <StatCard
            title="Cities Tracked"
            value={stats.byCity?.length || 0}
            icon={ScrollText}
            color="blue"
          />
          <StatCard
            title="Recent Failures"
            value={stats.recentFailures?.length || 0}
            icon={ScrollText}
            color="red"
          />
        </div>
      )}

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Action"
            value={filters.action}
            onChange={(e) => updateFilter('action', e.target.value)}
            placeholder="All Actions"
            options={ACTION_TYPES.map((a) => ({
              value: a,
              label: a.replace(/_/g, ' '),
            }))}
          />
          <Select
            label="City"
            value={filters.city}
            onChange={(e) => updateFilter('city', e.target.value)}
            placeholder="All Cities"
            options={SAMPLE_CITIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
            placeholder="All Statuses"
            options={[
              { value: 'success', label: 'Success' },
              { value: 'failure', label: 'Failure' },
              { value: 'warning', label: 'Warning' },
            ]}
          />
          <Input
            label="From"
            type="date"
            value={filters.from}
            onChange={(e) => updateFilter('from', e.target.value)}
          />
          <Input
            label="To"
            type="date"
            value={filters.to}
            onChange={(e) => updateFilter('to', e.target.value)}
          />
        </div>
      </Card>

      {loading ? (
        <PageLoader />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No audit logs found"
          description="Try adjusting your filters."
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table>
            <TableHead>
              <TableHeaderCell>Timestamp</TableHeaderCell>
              <TableHeaderCell>Action</TableHeaderCell>
              <TableHeaderCell>Actor</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>City</TableHeaderCell>
              <TableHeaderCell>Message</TableHeaderCell>
            </TableHead>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {formatDateTime(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium">
                      {log.action?.replace(/_/g, ' ')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs">{log.actorIdentifier || '—'}</p>
                    <p className="text-xs text-slate-400 capitalize">{log.actorType}</p>
                  </TableCell>
                  <TableCell>
                    <Badge status={log.status} />
                  </TableCell>
                  <TableCell className="text-xs">{log.city || '—'}</TableCell>
                  <TableCell className="max-w-xs truncate text-xs">{log.message}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-4 pb-4">
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              total={pagination.total}
              onPageChange={fetchLogs}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
