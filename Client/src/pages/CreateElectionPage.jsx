import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { electionService } from '../services/electionService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { SAMPLE_CITIES } from '../utils/constants';

const emptyCandidate = () => ({
  candidateId: '',
  name: '',
  party: 'Independent',
  city: '',
});

const CreateElectionPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    electionCode: '',
    startDate: '',
    endDate: '',
    allowCrossCityVoting: true,
    cities: [],
    candidates: [emptyCandidate(), emptyCandidate()],
  });

  const [cityInput, setCityInput] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateCandidate = (index, field, value) => {
    setForm((prev) => {
      const candidates = [...prev.candidates];
      candidates[index] = { ...candidates[index], [field]: value };
      return { ...prev, candidates };
    });
  };

  const addCandidate = () => {
    setForm((prev) => ({
      ...prev,
      candidates: [...prev.candidates, emptyCandidate()],
    }));
  };

  const removeCandidate = (index) => {
    if (form.candidates.length <= 2) return;
    setForm((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((_, i) => i !== index),
    }));
  };

  const addCity = (city) => {
    const trimmed = (city || cityInput).trim();
    if (!trimmed || form.cities.includes(trimmed)) return;
    setForm((prev) => ({ ...prev, cities: [...prev.cities, trimmed] }));
    setCityInput('');
  };

  const removeCity = (city) => {
    setForm((prev) => ({
      ...prev,
      cities: prev.cities.filter((c) => c !== city),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...form,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
        candidates: form.candidates.map((c, i) => ({
          ...c,
          candidateId: c.candidateId || `CAND-${String(i + 1).padStart(3, '0')}`,
        })),
      };

      await electionService.create(payload);
      navigate('/elections');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Election</h1>
        <p className="mt-1 text-slate-500">Set up a new election with candidates and eligible cities</p>
      </div>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader title="Basic Information" subtitle="Election title, code, and schedule" />
          <div className="space-y-4">
            <Input
              label="Election Title"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. 2026 General Election"
              required
            />
            <Input
              label="Election Code"
              value={form.electionCode}
              onChange={(e) => updateField('electionCode', e.target.value.toUpperCase())}
              placeholder="e.g. GE2026"
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                placeholder="Optional election description"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Start Date"
                type="datetime-local"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                required
              />
              <Input
                label="End Date"
                type="datetime-local"
                value={form.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                required
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.allowCrossCityVoting}
                onChange={(e) => updateField('allowCrossCityVoting', e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              Allow cross-city voting
            </label>
          </div>
        </Card>

        <Card>
          <CardHeader title="Eligible Cities" subtitle="Cities where voters can participate" />
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => addCity(city)}
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs hover:bg-slate-50"
                >
                  + {city}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Add custom city"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCity())}
              />
              <Button type="button" variant="secondary" onClick={() => addCity()}>
                Add
              </Button>
            </div>
            {form.cities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.cities.map((city) => (
                  <span
                    key={city}
                    className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-700"
                  >
                    {city}
                    <button type="button" onClick={() => removeCity(city)} className="hover:text-primary-900">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Candidates"
            subtitle="Minimum 2 candidates required"
            action={
              <Button type="button" variant="secondary" size="sm" onClick={addCandidate}>
                <Plus className="h-4 w-4" />
                Add Candidate
              </Button>
            }
          />
          <div className="space-y-4">
            {form.candidates.map((candidate, index) => (
              <div key={index} className="rounded-lg border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Candidate {index + 1}</span>
                  {form.candidates.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeCandidate(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Name"
                    value={candidate.name}
                    onChange={(e) => updateCandidate(index, 'name', e.target.value)}
                    required
                  />
                  <Input
                    label="Party"
                    value={candidate.party}
                    onChange={(e) => updateCandidate(index, 'party', e.target.value)}
                  />
                  <Input
                    label="Candidate ID"
                    value={candidate.candidateId}
                    onChange={(e) => updateCandidate(index, 'candidateId', e.target.value)}
                    placeholder={`Auto: CAND-${String(index + 1).padStart(3, '0')}`}
                  />
                  <Input
                    label="City"
                    value={candidate.city}
                    onChange={(e) => updateCandidate(index, 'city', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/elections')}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} disabled={form.cities.length === 0}>
            Create Election
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateElectionPage;
