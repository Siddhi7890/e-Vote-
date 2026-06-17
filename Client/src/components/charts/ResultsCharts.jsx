import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_COLORS } from '../../utils/constants';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-sm font-medium text-slate-900">{label || payload[0]?.name}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm text-slate-600">
          {entry.name}: <span className="font-semibold">{entry.value}</span>
          {entry.payload?.percentage && ` (${entry.payload.percentage}%)`}
        </p>
      ))}
    </div>
  );
};

export const ResultsBarChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={320}>
    <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
      <XAxis
        dataKey="name"
        tick={{ fontSize: 12, fill: '#64748b' }}
        angle={-35}
        textAnchor="end"
        interval={0}
        height={80}
      />
      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="voteCount" name="Votes" radius={[6, 6, 0, 0]}>
        {data.map((_, index) => (
          <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

export const ResultsPieChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={320}>
    <PieChart>
      <Pie
        data={data}
        dataKey="voteCount"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={110}
        innerRadius={60}
        paddingAngle={2}
        label={({ name, percentage }) => `${name}: ${percentage}%`}
        labelLine={false}
      >
        {data.map((_, index) => (
          <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
        ))}
      </Pie>
      <Tooltip content={<CustomTooltip />} />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
);

export const CityBreakdownChart = ({ data }) => {
  const chartData = data.reduce((acc, item) => {
    const existing = acc.find((d) => d.city === item.city);
    if (existing) {
      existing[item.candidateName] = item.voteCount;
    } else {
      acc.push({ city: item.city, [item.candidateName]: item.voteCount });
    }
    return acc;
  }, []);

  const candidates = [...new Set(data.map((d) => d.candidateName))];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {candidates.map((candidate, index) => (
          <Bar
            key={candidate}
            dataKey={candidate}
            fill={CHART_COLORS[index % CHART_COLORS.length]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};
