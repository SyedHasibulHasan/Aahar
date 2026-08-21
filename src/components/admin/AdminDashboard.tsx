import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  Building2,
  Users,
  Utensils,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  DollarSign,
  Download,
  Filter,
  Search,
  RefreshCw,
  Cpu,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { analyzeFoodPriority } from '../../services/geminiService';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    ngos,
    donations,
    volunteers,
    beneficiaries,
    verifyNgoStatus,
    deleteDonation,
    kpiStats,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'kpi' | 'ngos' | 'donations' | 'ai_engine' | 'roi'>('kpi');

  // AI Sandbox Simulator State
  const [testFood, setTestFood] = useState('Chicken Biryani & Borhani (120 servings)');
  const [testStorage, setTestStorage] = useState('Insulated / Hot');
  const [testExpiryHours, setTestExpiryHours] = useState(2.5);
  const [simResult, setSimResult] = useState<any>(null);
  const [simLoading, setSimLoading] = useState(false);

  // Donation Search & Filter
  const [donationFilter, setDonationFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDonations = donations.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = donationFilter === 'All' || d.status === donationFilter;
    return matchesSearch && matchesStatus;
  });

  const handleTestAI = async () => {
    setSimLoading(true);
    try {
      const expiryIso = new Date(Date.now() + testExpiryHours * 3600 * 1000).toISOString();
      const res = await analyzeFoodPriority({
        foodName: testFood,
        category: 'Cooked Meals',
        quantity: 120,
        quantityUnit: 'servings',
        expiryTime: expiryIso,
        storageCondition: testStorage as any,
        pickupLocation: 'Gulshan 2, Dhaka',
      });
      setSimResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Header Banner */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                System Administrator Console
              </span>
              <span className="text-xs text-slate-400">Aahar AI Neural Oversight v2.4</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Executive Platform Oversight & Analytics
            </h1>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Real-time monitoring of food surplus diversion, NGO compliance, volunteer routing nodes, and Gemini 3.7 Flash AI priority engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => alert('Full platform audit log generated and downloaded.')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Audit Report</span>
            </button>
          </div>
        </div>

        {/* Top KPI row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Total Rescued</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              {kpiStats.totalKgRescued.toLocaleString()} kg
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Meals Served</div>
            <div className="text-xl font-bold text-white mt-0.5">
              {kpiStats.totalMealsProvided.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">CO2 Prevented</div>
            <div className="text-xl font-bold text-teal-400 mt-0.5">
              {kpiStats.totalCo2PreventedKg.toLocaleString()} kg
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Verified NGOs</div>
            <div className="text-xl font-bold text-amber-300 mt-0.5">
              {ngos.filter((n) => n.verificationStatus === 'Verified').length} / {ngos.length}
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Active Users</div>
            <div className="text-xl font-bold text-indigo-300 mt-0.5">{users.length}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab('kpi')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'kpi'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Executive Summary & Metrics
        </button>
        <button
          onClick={() => setActiveTab('ngos')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ngos'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          NGO Verification ({ngos.filter((n) => n.verificationStatus === 'Pending').length} Pending)
        </button>
        <button
          onClick={() => setActiveTab('donations')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'donations'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          All Donations Oversight ({donations.length})
        </button>
        <button
          onClick={() => setActiveTab('ai_engine')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ai_engine'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          AI Diagnostics & Simulator
        </button>
        <button
          onClick={() => setActiveTab('roi')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'roi'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          5-Year Social & Financial ROI
        </button>
      </div>

      {/* Tab: Executive Summary & Metrics */}
      {activeTab === 'kpi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Active Donations</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Utensils className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-2">
                {donations.filter((d) => d.status !== 'Delivered' && d.status !== 'Cancelled').length}
              </div>
              <p className="text-xs text-slate-500 mt-1">Currently in food rescue pipeline</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Volunteer Fleet Ready</span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-2">
                {volunteers.filter((v) => v.availabilityStatus === 'Available').length} / {volunteers.length}
              </div>
              <p className="text-xs text-slate-500 mt-1">Ready for pickup dispatches</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Beneficiary Centers</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-2">{beneficiaries.length}</div>
              <p className="text-xs text-slate-500 mt-1">Shelters, orphanages & community care homes</p>
            </div>
          </div>

          {/* Environmental Impact Chart breakdown */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Food Waste Diversion by Dhaka Zone</h3>
                <p className="text-xs text-slate-500 mt-0.5">Monthly surplus rescued vs landfill diversion targets</p>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                87.4% Efficiency
              </span>
            </div>

            <div className="space-y-3.5 pt-2">
              {[
                { zone: 'Gulshan & Banani (Diplomatic Zone)', kg: 4200, target: 5000, color: 'bg-emerald-500' },
                { zone: 'Dhanmondi (Restaurant Corridor)', kg: 3150, target: 3500, color: 'bg-teal-500' },
                { zone: 'Old Dhaka (Catering & Community Centers)', kg: 3800, target: 4000, color: 'bg-indigo-600' },
                { zone: 'Uttara & Airport Hub', kg: 1900, target: 2500, color: 'bg-amber-500' },
                { zone: 'Bashundhara & Baridhara', kg: 1400, target: 2000, color: 'bg-blue-500' },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{item.zone}</span>
                    <span>
                      {item.kg} kg / {item.target} kg ({Math.round((item.kg / item.target) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${(item.kg / item.target) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: NGO Verification Center */}
      {activeTab === 'ngos' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Registered NGOs & Verification Compliance</h3>
              <p className="text-xs text-slate-500 mt-0.5">Verify NGO legal credentials, food handling licenses, and cold chain capacity</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {ngos.map((n) => (
              <div key={n.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{n.organizationName}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        n.verificationStatus === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {n.verificationStatus}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Reg: {n.registrationNumber}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Contact: {n.contactPerson} ({n.phone}) • Zones: {n.operationalZones.join(', ')}
                  </p>
                  <p className="text-xs text-slate-600">
                    Daily Capacity: <span className="font-semibold">{n.storageCapacityKg} kg</span> • Cold Chain:{' '}
                    <span className="font-semibold text-slate-900">{n.hasColdStorage ? 'Active Cold Storage' : 'Ambient Only'}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {n.verificationStatus === 'Pending' ? (
                    <>
                      <button
                        onClick={() => verifyNgoStatus(n.id, 'Verified')}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve NGO
                      </button>
                      <button
                        onClick={() => verifyNgoStatus(n.id, 'Rejected')}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs flex items-center gap-1 border border-rose-200 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                      <ShieldCheck className="w-4 h-4" /> Verified Partner
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: All Donations Oversight */}
      {activeTab === 'donations' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm space-y-4">
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by food, donor, or ID..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={donationFilter}
                onChange={(e) => setDonationFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Collected">Collected</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Food Description</th>
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 font-semibold">Qty</th>
                  <th className="px-4 py-3 font-semibold">Urgency</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned NGO</th>
                  <th className="px-4 py-3 font-semibold">Courier</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDonations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{d.foodName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">#{d.id}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{d.donorName}</td>
                    <td className="px-4 py-3 font-medium">
                      {d.quantity} {d.quantityUnit}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.priorityLevel === 'High'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : d.priorityLevel === 'Medium'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {d.priorityLevel} ({d.urgencyScore})
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-xs">{d.status}</td>
                    <td className="px-4 py-3 text-indigo-600 font-medium">{d.assignedNgoName || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{d.assignedVolunteerName || '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteDonation(d.id)}
                        className="text-rose-600 hover:text-rose-800 font-semibold text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: AI Engine Diagnostics & Simulator */}
      {activeTab === 'ai_engine' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Neural Priority Tester */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <div className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
              <h3>Gemini 3.7 Flash AI Priority Classifier Sandbox</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Test how the neural network analyzes shelf-life factors, food temperature state, and assigns an Urgency Score (0-100).
            </p>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Food Item Name & Details</label>
                <input
                  type="text"
                  value={testFood}
                  onChange={(e) => setTestFood(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Storage Condition</label>
                  <select
                    value={testStorage}
                    onChange={(e) => setTestStorage(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="Insulated / Hot">Insulated / Hot</option>
                    <option value="Room Temperature">Room Temperature</option>
                    <option value="Refrigerated">Refrigerated</option>
                    <option value="Frozen">Frozen</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hours to Expiry: {testExpiryHours} hrs
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={12}
                    step={0.5}
                    value={testExpiryHours}
                    onChange={(e) => setTestExpiryHours(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={handleTestAI}
                disabled={simLoading}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{simLoading ? 'Running Gemini AI Inference...' : 'Execute AI Classification'}</span>
              </button>
            </div>

            {simResult && (
              <div className="mt-4 p-4 rounded-lg bg-indigo-50/70 border border-indigo-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-950">AI Inference Output</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                    Score: {simResult.urgencyScore}/100 ({simResult.priorityLevel})
                  </span>
                </div>
                <div className="text-slate-700">
                  <span className="font-semibold text-slate-900">Reasoning:</span> {simResult.safetyReasoning}
                </div>
                <div className="text-slate-700">
                  <span className="font-semibold text-slate-900">Recommended Action:</span> {simResult.recommendedAction}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">Engine: {simResult.engine}</div>
              </div>
            )}
          </div>

          {/* AI Demand Prediction Model */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <div className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3>Dhaka Food Surplus & Demand Forecast Model</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Predictive AI model calculating surplus spikes during weekend wedding seasons and festive periods.
            </p>

            <div className="space-y-3 pt-1">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-slate-900">Friday / Saturday Banquet Peak</div>
                  <div className="text-[11px] text-slate-500">Gulshan, Banani, Uttara Convention Centers</div>
                </div>
                <span className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                  +180% Surplus Projected
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-slate-900">Old Dhaka Community Centers</div>
                  <div className="text-[11px] text-slate-500">Evening Mezban & Wedding Biryani</div>
                </div>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  +120% Surplus Projected
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-slate-900">Corporate Cafeterias (Dhanmondi/Mohakhali)</div>
                  <div className="text-[11px] text-slate-500">Weekday Lunch Surplus</div>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Stable +40% Baseline
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: 5-Year Social & Financial ROI Model */}
      {activeTab === 'roi' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-xs">
                SRS Financial Feasibility Analysis
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-1.5">5-Year Social & Economic ROI Projection</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Data modeling: System investment vs Social food value generated
              </p>
            </div>
            <button
              onClick={() => alert('ROI projection spreadsheet exported.')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold text-xs shadow-sm hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export ROI Report
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[
              { year: 'Year 1', cost: '$12,500', value: '$28,000', roi: '124% ROI', meals: '45,000 meals' },
              { year: 'Year 2', cost: '$18,000', value: '$65,000', roi: '261% ROI', meals: '110,000 meals' },
              { year: 'Year 3', cost: '$24,000', value: '$120,000', roi: '400% ROI', meals: '220,000 meals' },
              { year: 'Year 4', cost: '$30,000', value: '$195,000', roi: '550% ROI', meals: '380,000 meals' },
              { year: 'Year 5', cost: '$36,000', value: '$280,000', roi: '677% ROI', meals: '600,000 meals' },
            ].map((y, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="text-xs font-semibold text-indigo-900">{y.year}</div>
                <div className="text-base font-bold text-emerald-600">{y.value}</div>
                <div className="text-[10px] text-slate-500">OpCost: {y.cost}</div>
                <div className="text-xs font-semibold text-indigo-600 pt-1 border-t border-slate-200">{y.roi}</div>
                <div className="text-[10px] text-slate-400">{y.meals}</div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 leading-relaxed">
            <span className="font-semibold">Projected Net Social Benefit:</span> Over 5 years, every $1 invested in the AI Food Waste Donation System delivers approximately <span className="font-semibold">$7.20 in equivalent hot meal nutritional value</span> to vulnerable populations in Dhaka while preventing over 1,200 tons of landfill methane emissions.
          </div>
        </div>
      )}
    </div>
  );
};
