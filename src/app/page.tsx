'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface PingResult {
  timestamp: string;
  status: 'success' | 'failed';
  responseTime?: number;
  error?: string;
}

interface ChartData {
  time: string;
  responseTime: number;
  status: 'success' | 'failed';
}

export default function Home() {
  const [logs, setLogs] = useState<PingResult[]>([]);
  const [currentStatus, setCurrentStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [lastPing, setLastPing] = useState<string>('');
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [statusChartData, setStatusChartData] = useState<{time: string, status: number}[]>([]);
  const [uptimePieData, setUptimePieData] = useState<{name: string, value: number, color: string}[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/logs');
      const data = await response.json();
      setLogs(data.reverse()); // Show latest first

      // Transform data for response time chart
      const chartFormatted = data.slice(-50).reverse().map((log: PingResult) => ({
        time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        responseTime: log.responseTime || 0,
        status: log.status
      }));
      setChartData(chartFormatted);

      // Transform data for connection status chart (bar chart - 1 for online, 0 for offline)
      const statusFormatted = data.slice(-24).reverse().map((log: PingResult) => ({
        time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: log.status === 'success' ? 1 : 0
      }));
      setStatusChartData(statusFormatted);

      // Calculate uptime for pie chart
      const successCount = data.filter((log: PingResult) => log.status === 'success').length;
      const failedCount = data.filter((log: PingResult) => log.status === 'failed').length;
      setUptimePieData([
        { name: 'Online', value: successCount, color: '#10B981' },
        { name: 'Offline', value: failedCount, color: '#EF4444' }
      ]);

      if (data.length > 0) {
        const latest = data[0];
        setCurrentStatus(latest.status === 'success' ? 'online' : 'offline');
        setLastPing(new Date(latest.timestamp).toLocaleString());
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const pingNow = async () => {
    setCurrentStatus('checking');
    try {
      const response = await fetch('/api/ping', { method: 'POST' });
      const result = await response.json();
      setCurrentStatus(result.status === 'success' ? 'online' : 'offline');
      setLastPing(new Date().toLocaleString());
      fetchLogs(); // Refresh logs
    } catch (error) {
      setCurrentStatus('offline');
      console.error('Error pinging:', error);
    }
  };

  useEffect(() => {
    fetchLogs();

    // Ping every 10 seconds
    const interval = setInterval(() => {
      pingNow();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (currentStatus) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-red-500';
      case 'checking': return 'bg-yellow-500 animate-pulse';
    }
  };

  const averageResponseTime = logs
    .filter(log => log.status === 'success' && log.responseTime)
    .reduce((acc, log) => acc + (log.responseTime || 0), 0) /
    logs.filter(log => log.status === 'success').length || 0;

  const uptime = logs.length > 0 ?
    (logs.filter(log => log.status === 'success').length / logs.length * 100).toFixed(1) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ping monitor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Internet Monitor</h1>
              <p className="text-gray-600 mt-1 text-sm sm:text-base">Real-time connection monitoring</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full ${getStatusColor()}`}></div>
                <span className="text-gray-700 font-medium capitalize text-sm sm:text-base">{currentStatus}</span>
              </div>
              <button
                onClick={pingNow}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                Ping Now
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm">Average Response</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  {averageResponseTime > 0 ? `${Math.round(averageResponseTime)} ms` : 'N/A'}
                </p>
              </div>
              <div className="bg-blue-100 rounded-lg p-2 sm:p-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg sm:rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm">Uptime (24h)</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">{uptime}%</p>
              </div>
              <div className="bg-green-100 rounded-lg p-2 sm:p-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg sm:rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm">Total Pings</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">{logs.length}</p>
              </div>
              <div className="bg-purple-100 rounded-lg p-2 sm:p-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Response Time Chart</h2>
          <div className="w-full overflow-x-auto">
            <ResponsiveContainer width="100%" height={250} minWidth={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis
                  dataKey="time"
                  stroke="#666"
                  tick={{ fontSize: 10 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  stroke="#666"
                  tick={{ fontSize: 10 }}
                  label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #ccc',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="responseTime"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                  name="Response Time"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Connection Status Chart - Bar Chart for Uptime/Downtime */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Connection Status (Last 24 Pings)</h2>
            <div className="w-full overflow-x-auto">
              <ResponsiveContainer width="100%" height={200} minWidth={300}>
                <BarChart data={statusChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis
                    dataKey="time"
                    stroke="#666"
                    tick={{ fontSize: 10 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    stroke="#666"
                    tick={{ fontSize: 10 }}
                    domain={[0, 1]}
                    ticks={[0, 1]}
                    tickFormatter={(value) => value === 1 ? 'Online' : 'Offline'}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #ccc',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [value === 1 ? 'Online' : 'Offline', 'Status']}
                  />
                  <Bar dataKey="status" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.status === 1 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* U Pie Chart */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Uptime Distribution</h2>
            <div className="w-full overflow-x-auto">
              <ResponsiveContainer width="100%" height={200} minWidth={300}>
                <PieChart>
                  <Pie
                    data={uptimePieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {uptimePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #ccc',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [value, 'Pings']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        </div>
    </div>
  );
}