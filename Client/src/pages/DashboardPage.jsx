import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Plus,
  TrendingUp,
  Users,
  Vote,
} from 'lucide-react';
import { electionService } from '../services/electionService';
import { voterService } from '../services/voterService';
import { auditService } from '../services/auditService';
import { StatCard } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageLoader } from '../components/ui/LoadingSpinner';
import { Alert } from '../components/ui/Alert';
import { formatDateTime, formatNumber } from '../utils/formatters';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentElections, setRecentElections] = useState([]);
  const [recentFailures, setRecentFailures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [electionsRes, votersRes, auditStatsRes] = await Promise.all([
          electionService.list(),
          voterService.list({ limit: 1 }),
          auditService.getStats().catch(() => ({ data: { recentFailures: [] } })),
        ]);

        const elections = electionsRes.data || [];
        const activeCount = elections.filter((e) => e.status === 'active').length;
        const totalVotes = elections.reduce((sum, e) => sum + (e.totalVotes || 0), 0);

        setStats({
          totalElections: elections.length,
          activeElections: activeCount,
          totalVoters: votersRes.pagination?.total || 0,
          totalVotes,
        });

        setRecentElections(elections.slice(0, 5));
        setRecentFailures(auditStatsRes.data?.recentFailures || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-500">Overview of your e-voting system</p>
        </div>
        <Link to="/elections/create">
          <Button>
            <Plus className="h-4 w-4" />
            New Election
          </Button>
        </Link>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Elections"
          value={formatNumber(stats?.totalElections)}
          icon={Vote}
          color="primary"
        />
        <StatCard
          title="Active Elections"
          value={formatNumber(stats?.activeElections)}
          icon={Activity}
          color="emerald"
        />
        <StatCard
          title="Registered Voters"
          value={formatNumber(stats?.totalVoters)}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Votes Cast"
          value={formatNumber(stats?.totalVotes)}
          icon={TrendingUp}
          color="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Elections</h2>
          {recentElections.length === 0 ? (
            <p className="text-sm text-slate-500">No elections yet.</p>
          ) : (
            <div className="space-y-3">
              {recentElections.map((election) => (
                <div
                  key={election._id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{election.title}</p>
                    <p className="text-xs text-slate-500">{election.electionCode}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500">
                      {formatNumber(election.totalVotes)} votes
                    </span>
                    <Badge status={election.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-slate-900">Recent Failures</h2>
          </div>
          {recentFailures.length === 0 ? (
            <p className="text-sm text-slate-500">No recent failures detected.</p>
          ) : (
            <div className="space-y-3">
              {recentFailures.map((log) => (
                <div
                  key={log._id}
                  className="rounded-lg border border-red-100 bg-red-50/50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <Badge status="failure" />
                    <span className="text-xs text-slate-500">
                      {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {log.action?.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-slate-500">{log.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
