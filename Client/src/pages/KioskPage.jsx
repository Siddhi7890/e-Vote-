import { useEffect, useState } from 'react';
import {
  CheckCircle,
  Fingerprint,
  MapPin,
  Monitor,
  UserPlus,
  Vote,
} from 'lucide-react';
import { electionService } from '../services/electionService';
import { voterService } from '../services/voterService';
import { voteService } from '../services/voteService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Card, CardHeader } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { SAMPLE_CITIES, VOTER_KEY, VOTER_TOKEN_KEY } from '../utils/constants';
import { getItem, removeItem, setItem } from '../utils/storage';

const STEPS = {
  SETUP: 'setup',
  REGISTER: 'register',
  AUTH: 'auth',
  VOTE: 'vote',
  DONE: 'done',
};

const generateFingerprint = (seed) => {
  const base = seed || `FP-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return btoa(base.repeat(3)).slice(0, 64);
};

const KioskPage = () => {
  const [step, setStep] = useState(STEPS.SETUP);
  const [deviceId, setDeviceId] = useState('KIOSK-001');
  const [city, setCity] = useState(SAMPLE_CITIES[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [voter, setVoter] = useState(() => getItem(VOTER_KEY));
  const [voterToken, setVoterToken] = useState(() => getItem(VOTER_TOKEN_KEY));

  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [hasVoted, setHasVoted] = useState(false);

  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    nationalId: '',
  });

  const [authForm, setAuthForm] = useState({
    voterId: '',
    nationalId: '',
  });

  const [storedFingerprint, setStoredFingerprint] = useState(() =>
    localStorage.getItem('kiosk_fingerprint') || generateFingerprint('demo-voter')
  );

  useEffect(() => {
    localStorage.setItem('kiosk_fingerprint', storedFingerprint);
  }, [storedFingerprint]);

  const clearVoterSession = () => {
    setVoter(null);
    setVoterToken(null);
    removeItem(VOTER_KEY);
    removeItem(VOTER_TOKEN_KEY);
    setSelectedElection(null);
    setSelectedCandidate('');
    setHasVoted(false);
    setStep(STEPS.SETUP);
  };

  const fetchActiveElections = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await electionService.getActive(city);
      setElections(response.data || []);
      if (response.data?.length === 1) {
        setSelectedElection(response.data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await voterService.register({
        ...regForm,
        city,
        deviceId,
        fingerprintTemplate: storedFingerprint,
      });
      setSuccess(`Registered successfully! Voter ID: ${response.data.voterId}`);
      setAuthForm({ voterId: response.data.voterId, nationalId: '' });
      setStep(STEPS.AUTH);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthenticate = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await voterService.authenticate({
        voterId: authForm.voterId || undefined,
        nationalId: authForm.nationalId || undefined,
        fingerprintTemplate: storedFingerprint,
        deviceId,
        city,
      });

      const { token, voter: voterData } = response.data;
      setVoter(voterData);
      setVoterToken(token);
      setItem(VOTER_KEY, voterData);
      setItem(VOTER_TOKEN_KEY, token);
      setSuccess(`Welcome, ${voterData.firstName}! Match score: ${(voterData.matchScore * 100).toFixed(1)}%`);
      setStep(STEPS.VOTE);
      await fetchActiveElections();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVote = async (electionId) => {
    try {
      const response = await voteService.checkStatus(electionId);
      setHasVoted(response.data.hasVoted);
    } catch {
      setHasVoted(false);
    }
  };

  useEffect(() => {
    if (selectedElection?._id && voterToken) {
      handleCheckVote(selectedElection._id);
    }
  }, [selectedElection, voterToken]);

  const handleCastVote = async () => {
    if (!selectedElection || !selectedCandidate) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await voteService.cast({
        electionId: selectedElection._id,
        candidateId: selectedCandidate,
        fingerprintTemplate: storedFingerprint,
        deviceId,
        city,
      });
      setSuccess(`Vote cast for ${response.data.candidateName}!`);
      setHasVoted(true);
      setStep(STEPS.DONE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const simulateScan = () => {
    setStoredFingerprint(generateFingerprint(`scan-${Date.now()}`));
    setSuccess('Fingerprint scanned successfully');
    setTimeout(() => setSuccess(''), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kiosk Voting Simulation</h1>
        <p className="mt-1 text-slate-500">
          Simulate IoT biometric kiosk flow — register, authenticate, and cast votes
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="min-h-[500px]">
            <div className="mb-6 flex items-center gap-2">
              {[
                { key: STEPS.SETUP, label: 'Setup' },
                { key: STEPS.REGISTER, label: 'Register' },
                { key: STEPS.AUTH, label: 'Authenticate' },
                { key: STEPS.VOTE, label: 'Vote' },
                { key: STEPS.DONE, label: 'Done' },
              ].map((s, i) => (
                <div key={s.key} className="flex items-center gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      step === s.key
                        ? 'bg-primary-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className="hidden text-xs text-slate-500 sm:inline">{s.label}</span>
                  {i < 4 && <div className="h-px w-4 bg-slate-200" />}
                </div>
              ))}
            </div>

            {step === STEPS.SETUP && (
              <div className="space-y-6">
                <CardHeader
                  title="Kiosk Configuration"
                  subtitle="Configure the IoT device and location"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Device ID"
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                    placeholder="KIOSK-001"
                  />
                  <Select
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    options={SAMPLE_CITIES.map((c) => ({ value: c, label: c }))}
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={() => setStep(STEPS.REGISTER)}>
                    <UserPlus className="h-4 w-4" />
                    New Voter Registration
                  </Button>
                  <Button variant="secondary" onClick={() => setStep(STEPS.AUTH)}>
                    <Fingerprint className="h-4 w-4" />
                    Existing Voter Login
                  </Button>
                </div>
              </div>
            )}

            {step === STEPS.REGISTER && (
              <div className="space-y-6">
                <CardHeader title="Voter Registration" subtitle="Enroll biometric fingerprint" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="First Name"
                    value={regForm.firstName}
                    onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                    required
                  />
                  <Input
                    label="Last Name"
                    value={regForm.lastName}
                    onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    required
                  />
                  <Input
                    label="National ID"
                    value={regForm.nationalId}
                    onChange={(e) => setRegForm({ ...regForm, nationalId: e.target.value })}
                    required
                  />
                </div>
                <FingerprintScanner onScan={simulateScan} loading={loading} />
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(STEPS.SETUP)}>
                    Back
                  </Button>
                  <Button loading={loading} onClick={handleRegister}>
                    Register Voter
                  </Button>
                </div>
              </div>
            )}

            {step === STEPS.AUTH && (
              <div className="space-y-6">
                <CardHeader title="Biometric Authentication" subtitle="Scan fingerprint to verify identity" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Voter ID"
                    value={authForm.voterId}
                    onChange={(e) => setAuthForm({ ...authForm, voterId: e.target.value })}
                    placeholder="VTR-2026-000001"
                  />
                  <Input
                    label="National ID (alternative)"
                    value={authForm.nationalId}
                    onChange={(e) => setAuthForm({ ...authForm, nationalId: e.target.value })}
                  />
                </div>
                <FingerprintScanner onScan={simulateScan} loading={loading} />
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(STEPS.SETUP)}>
                    Back
                  </Button>
                  <Button
                    loading={loading}
                    onClick={handleAuthenticate}
                    disabled={!authForm.voterId && !authForm.nationalId}
                  >
                    Authenticate
                  </Button>
                </div>
              </div>
            )}

            {step === STEPS.VOTE && (
              <div className="space-y-6">
                <CardHeader
                  title="Cast Your Vote"
                  subtitle={voter ? `Voting as ${voter.firstName} ${voter.lastName}` : ''}
                />
                {elections.length === 0 ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    No active elections found for {city}. Ensure an election is set to &quot;active&quot;
                    status with valid dates.
                  </div>
                ) : (
                  <>
                    <Select
                      label="Select Election"
                      value={selectedElection?._id || ''}
                      onChange={(e) => {
                        const election = elections.find((el) => el._id === e.target.value);
                        setSelectedElection(election);
                        setSelectedCandidate('');
                      }}
                      options={elections.map((e) => ({
                        value: e._id,
                        label: `${e.title} (${e.electionCode})`,
                      }))}
                    />

                    {hasVoted ? (
                      <Alert type="info" message="You have already voted in this election." />
                    ) : (
                      selectedElection && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {selectedElection.candidates?.map((candidate) => (
                            <button
                              key={candidate.candidateId}
                              type="button"
                              onClick={() => setSelectedCandidate(candidate.candidateId)}
                              className={`rounded-xl border-2 p-4 text-left transition-all ${
                                selectedCandidate === candidate.candidateId
                                  ? 'border-primary-600 bg-primary-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <p className="font-semibold text-slate-900">{candidate.name}</p>
                              <p className="text-sm text-slate-500">{candidate.party}</p>
                              {candidate.city && (
                                <p className="mt-1 text-xs text-slate-400">{candidate.city}</p>
                              )}
                            </button>
                          ))}
                        </div>
                      )
                    )}

                    {!hasVoted && selectedCandidate && (
                      <>
                        <FingerprintScanner
                          onScan={simulateScan}
                          loading={loading}
                          label="Re-verify fingerprint to cast vote"
                        />
                        <Button loading={loading} onClick={handleCastVote} className="w-full" size="lg">
                          <Vote className="h-5 w-5" />
                          Confirm & Cast Vote
                        </Button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {step === STEPS.DONE && (
              <div className="flex flex-col items-center py-12 text-center">
                <div className="mb-4 rounded-full bg-emerald-100 p-4">
                  <CheckCircle className="h-12 w-12 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Vote Recorded</h2>
                <p className="mt-2 text-slate-500">Your vote has been securely recorded and audited.</p>
                <Button className="mt-8" onClick={clearVoterSession}>
                  Start New Session
                </Button>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Device Status" />
            <div className="space-y-3 text-sm">
              <StatusRow icon={Monitor} label="Device" value={deviceId} />
              <StatusRow icon={MapPin} label="Location" value={city} />
              <StatusRow
                icon={Fingerprint}
                label="Biometric"
                value="Ready"
                badge="active"
              />
            </div>
          </Card>

          {voter && (
            <Card>
              <CardHeader title="Authenticated Voter" />
              <div className="space-y-2 text-sm">
                <p className="font-medium">{voter.firstName} {voter.lastName}</p>
                <p className="font-mono text-xs text-slate-500">{voter.voterId}</p>
                <p className="text-slate-500">{voter.city}</p>
                <Button variant="ghost" size="sm" onClick={clearVoterSession}>
                  End Session
                </Button>
              </div>
            </Card>
          )}

          <Card className="bg-slate-50">
            <p className="text-xs text-slate-500">
              This simulation generates mock fingerprint templates for development.
              In production, templates come from IoT biometric scanners via the backend API.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

const FingerprintScanner = ({ onScan, loading, label = 'Place finger on scanner' }) => (
  <div className="rounded-xl border-2 border-dashed border-primary-200 bg-primary-50/50 p-8 text-center">
    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
      <Fingerprint className={`h-10 w-10 text-primary-600 ${loading ? 'animate-pulse' : ''}`} />
    </div>
    <p className="font-medium text-slate-900">{label}</p>
    <p className="mt-1 text-sm text-slate-500">Click below to simulate a biometric scan</p>
    <Button variant="secondary" className="mt-4" onClick={onScan} disabled={loading}>
      Simulate Scan
    </Button>
  </div>
);

const StatusRow = ({ icon: Icon, label, value, badge }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2 text-slate-500">
      <Icon className="h-4 w-4" />
      {label}
    </div>
    {badge ? <Badge status={badge} /> : <span className="font-medium text-slate-900">{value}</span>}
  </div>
);

export default KioskPage;
