import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Trophy } from 'lucide-react';
import { electionService } from '../services/electionService';
import { voteService } from '../services/voteService';
import { Select } from '../components/ui/Select';
import { Card, CardHeader, StatCard } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/LoadingSpinner';
import {
  CityBreakdownChart,
  ResultsBarChart,
  ResultsPieChart,
} from '../components/charts/ResultsCharts';
import { formatDate, formatNumber } from '../utils/formatters';

const ResultsPage = () => {
  const [elections, setElections] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await electionService.list();
        const list = response.data || [];
        setElections(list);
        if (list.length > 0) {
          setSelectedId(list[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchElections();
  }, []);

  const fetchResults = useCallback(async () => {
    if (!selectedId) return;
    setResultsLoading(true);
    setError('');
    try {
      const response = await voteService.getResults(selectedId);
      setResults(response.data);
    } catch (err) {
      setError(err.message);
      setResults(null);
    } finally {
      setResultsLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Results Analytics</h1>
        <p className="mt-1 text-slate-500">Visualize election outcomes and city-level breakdowns</p>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="w-full max-w-md">
        <Select
          label="Select Election"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          options={elections.map((e) => ({
            value: e._id,
            label: `${e.title} (${e.electionCode})`,
          }))}
        />
      </div>

      {elections.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No elections available"
          description="Create an election and collect votes to view results."
        />
      ) : resultsLoading ? (
        <PageLoader />
      ) : results ? (
        <>
          <div className="grid gap-6 sm:grid-cols-3">
            <StatCard
              title="Total Votes"
              value={formatNumber(results.totalVotes)}
              icon={BarChart3}
              color="primary"
            />
            <StatCard
              title="Candidates"
              value={results.results?.length || 0}
              icon={BarChart3}
              color="blue"
            />
            <StatCard
              title="Winner"
              value={results.winner?.name || '—'}
              icon={Trophy}
              color="amber"
              trend={results.winner ? `${results.winner.percentage}% of votes` : undefined}
            />
          </div>

          <Card>
            <CardHeader
              title={results.election?.title}
              subtitle={`${results.election?.electionCode} · ${formatDate(results.election?.startDate)} – ${formatDate(results.election?.endDate)}`}
              action={<Badge status={results.election?.status} />}
            />

            <div className="mb-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-slate-500">
                    <th className="pb-3 pr-4">Rank</th>
                    <th className="pb-3 pr-4">Candidate</th>
                    <th className="pb-3 pr-4">Party</th>
                    <th className="pb-3 pr-4">Votes</th>
                    <th className="pb-3">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {results.results?.map((candidate, index) => (
                    <tr key={candidate.candidateId}>
                      <td className="py-3 pr-4 font-medium">{index + 1}</td>
                      <td className="py-3 pr-4 font-medium text-slate-900">{candidate.name}</td>
                      <td className="py-3 pr-4 text-slate-500">{candidate.party}</td>
                      <td className="py-3 pr-4">{formatNumber(candidate.voteCount)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-primary-600"
                              style={{ width: `${candidate.percentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500">{candidate.percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Vote Distribution" subtitle="Bar chart by candidate" />
              <ResultsBarChart data={results.results || []} />
            </Card>
            <Card>
              <CardHeader title="Vote Share" subtitle="Percentage breakdown" />
              <ResultsPieChart data={results.results || []} />
            </Card>
          </div>

          {results.cityBreakdown?.length > 0 && (
            <Card>
              <CardHeader title="City Breakdown" subtitle="Votes by city and candidate" />
              <CityBreakdownChart data={results.cityBreakdown} />
            </Card>
          )}
        </>
      ) : null}
    </div>
  );
};

export default ResultsPage;
