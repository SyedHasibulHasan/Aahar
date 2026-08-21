import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodDonation, PriorityLevel, FoodCategory } from '../../types';
import {
  Building2,
  CheckCircle,
  Clock,
  MapPin,
  Sparkles,
  Bike,
  HeartHandshake,
  Filter,
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Truck,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Package,
} from 'lucide-react';

export const NgoDashboard: React.FC = () => {
  const {
    currentUser,
    ngos,
    donations,
    volunteers,
    beneficiaries,
    requirements,
    claimDonationByNGO,
    assignVolunteerToDonation,
    claimRequirementRequest,
  } = useApp();

  const currentNgo = ngos.find((n) => n.userId === currentUser.id) || ngos[0];

  const [activeTab, setActiveTab] = useState<'available' | 'ongoing' | 'demands' | 'profile'>('available');
  const [selectedDonationToClaim, setSelectedDonationToClaim] = useState<FoodDonation | null>(null);
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState(beneficiaries[0]?.id || 'center-1');
  const [selectedVolunteerId, setSelectedVolunteerId] = useState(volunteers[0]?.id || 'vol-1');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<'All' | PriorityLevel>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');

  const availableDonations = donations.filter((d) => d.status === 'Available');
  const myClaimedDonations = donations.filter((d) => (d.assignedNgoId === currentNgo.id || !d.assignedNgoId) && (d.status === 'Reserved' || d.status === 'Collected'));
  const completedDeliveries = donations.filter((d) => (d.assignedNgoId === currentNgo.id) && d.status === 'Delivered');

  const filteredAvailable = availableDonations.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.pickupLocation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUrgency = urgencyFilter === 'All' || d.priorityLevel === urgencyFilter;
    const matchesCategory = categoryFilter === 'All' || d.category === categoryFilter;
    const matchesZone = zoneFilter === 'All' || d.pickupZone === zoneFilter;
    return matchesSearch && matchesUrgency && matchesCategory && matchesZone;
  });

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonationToClaim) return;

    // 1. Claim donation
    claimDonationByNGO(selectedDonationToClaim.id, currentNgo.id, selectedBeneficiaryId);

    // 2. Assign volunteer
    if (selectedVolunteerId) {
      assignVolunteerToDonation(selectedDonationToClaim.id, selectedVolunteerId);
    }

    setSelectedDonationToClaim(null);
    setActiveTab('ongoing');
  };

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* NGO Header Banner */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                NGO Distribution Hub
              </span>
              {currentNgo.verificationStatus === 'Verified' ? (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-xs flex items-center gap-1 border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified NGO
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold text-xs flex items-center gap-1 border border-amber-500/30">
                  Verification Pending
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{currentNgo.organizationName}</h1>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Connect surplus food from banquet halls & restaurants to verified orphanages and shelters using AI prioritization and smart volunteer routing.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-slate-800/80 p-4 rounded-lg border border-slate-700/60 shrink-0">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{availableDonations.length}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Surplus</p>
            </div>
            <div className="text-center border-x border-slate-700/60 px-3">
              <p className="text-2xl font-bold text-indigo-400">{myClaimedDonations.length}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Active</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-400">{volunteers.filter((v) => v.availabilityStatus === 'Available').length}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Couriers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('available')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'available'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Available Surplus Food ({availableDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('ongoing')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'ongoing'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Ongoing Pickups & Deliveries ({myClaimedDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('demands')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'demands'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Shelter & Orphanage Demands ({requirements.filter((r) => r.status === 'Open').length})
        </button>
      </div>

      {/* Tab: Available Food Donations */}
      {activeTab === 'available' && (
        <div className="space-y-4">
          {/* Search & Filter Row */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food by donor, name, or location..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value as any)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white font-medium text-slate-700"
              >
                <option value="All">All Urgency Levels</option>
                <option value="High">High Urgency (≤3 hrs)</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white font-medium text-slate-700"
              >
                <option value="All">All Zones</option>
                <option value="Gulshan">Gulshan</option>
                <option value="Banani">Banani</option>
                <option value="Dhanmondi">Dhanmondi</option>
                <option value="Bashundhara">Bashundhara</option>
                <option value="Uttara">Uttara</option>
                <option value="Mirpur">Mirpur</option>
                <option value="Old Dhaka">Old Dhaka</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white font-medium text-slate-700"
              >
                <option value="All">All Categories</option>
                <option value="Cooked Meals">Cooked Meals</option>
                <option value="Bakery & Bread">Bakery & Bread</option>
                <option value="Fresh Produce">Fresh Produce</option>
                <option value="Dairy & Eggs">Dairy & Eggs</option>
                <option value="Buffet & Catering">Buffet & Catering</option>
              </select>
            </div>
          </div>

          {/* Food Cards Grid */}
          {filteredAvailable.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No surplus food matching your filter</h3>
              <p className="text-xs text-slate-500 mt-1">Try resetting filters to view all available food donations.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAvailable.map((d) => {
                const isRecommendedForMe = d.aiRecommendation?.recommendedNgoId === currentNgo.id;
                return (
                  <div
                    key={d.id}
                    className={`bg-white rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                      isRecommendedForMe ? 'border-indigo-600 ring-1 ring-indigo-600/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="relative h-40 bg-slate-100">
                      <img src={d.image} alt={d.foodName} className="w-full h-full object-cover" />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getPriorityBadge(
                            d.priorityLevel
                          )}`}
                        >
                          {d.priorityLevel === 'High' ? 'High Urgency' : `${d.priorityLevel} Priority`}
                        </span>
                        {isRecommendedForMe && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-600 text-white flex items-center gap-1 shadow-xs">
                            <Sparkles className="w-3 h-3" /> AI Match ({d.aiRecommendation?.matchScore}%)
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-slate-900/90 text-white text-xs font-bold backdrop-blur">
                        {d.quantity} {d.quantityUnit}
                      </div>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                          {d.donorType} • {d.donorName}
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 mt-0.5 line-clamp-2">{d.foodName}</h3>

                        <div className="space-y-1.5 text-xs text-slate-600 mt-2.5">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span className="font-semibold text-rose-600">
                              Expires: {new Date(d.expiryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{d.pickupLocation}</span>
                          </div>
                        </div>

                        {d.aiAnalysis && (
                          <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-900">Target:</span> {d.aiAnalysis.targetBeneficiaryType}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => setSelectedDonationToClaim(d)}
                        className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      >
                        <HeartHandshake className="w-3.5 h-3.5" />
                        <span>Claim & Assign Courier</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Ongoing Deliveries */}
      {activeTab === 'ongoing' && (
        <div className="space-y-4">
          {myClaimedDonations.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
              <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No active ongoing deliveries</h3>
              <p className="text-xs text-slate-500 mt-1">Claim available surplus donations to coordinate with volunteers.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myClaimedDonations.map((d) => (
                <div key={d.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {d.status === 'Reserved' ? 'Volunteer Dispatched' : 'In-Transit to Beneficiary'}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-1.5">{d.foodName}</h4>
                      <p className="text-xs text-slate-500">From: {d.donorName}</p>
                    </div>
                    <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200">
                      OTP: {d.verificationOtp}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Assigned Courier:</span>
                      <span className="font-semibold text-slate-900 flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-indigo-600" /> {d.assignedVolunteerName || 'Rahim Courier'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Destination Center:</span>
                      <span className="font-semibold text-slate-900">{d.assignedBeneficiaryName || 'Sir Salimullah Orphanage'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Quantity:</span>
                      <span className="font-semibold text-slate-900">{d.quantity} {d.quantityUnit}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Real-time courier GPS route tracking active</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Beneficiary Requirements Demand Board */}
      {activeTab === 'demands' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Beneficiary Food Requirements</h3>
              <p className="text-xs text-slate-500 mt-0.5">Direct meal requests from orphanages, homeless shelters & elderly care</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {requirements.map((req) => (
              <div key={req.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{req.centerName}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        req.urgency === 'Critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {req.urgency} Urgency
                    </span>
                    <span className="text-xs text-slate-400">• Zone: {req.zone}</span>
                  </div>
                  <p className="text-xs text-slate-600">{req.dietaryNote}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">{req.mealsNeeded} meals</div>
                    <div className="text-[10px] text-slate-500">for {req.mealTime}</div>
                  </div>
                  {req.status === 'Open' ? (
                    <button
                      onClick={() => claimRequirementRequest(req.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
                    >
                      Fulfill Demand
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 font-semibold text-xs">
                      Claimed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Claim Donation Modal */}
      {selectedDonationToClaim && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Claim & Assign Food Logistics</h3>
                  <p className="text-xs text-slate-400">Donation #{selectedDonationToClaim.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDonationToClaim(null)}
                className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleClaimSubmit} className="p-6 space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div className="font-semibold text-slate-900">{selectedDonationToClaim.foodName}</div>
                <div className="text-slate-500 mt-1">
                  Quantity: {selectedDonationToClaim.quantity} {selectedDonationToClaim.quantityUnit} • From: {selectedDonationToClaim.donorName}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Target Beneficiary Destination *
                </label>
                <select
                  value={selectedBeneficiaryId}
                  onChange={(e) => setSelectedBeneficiaryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  {beneficiaries.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.centerName} ({b.centerType} • {b.zone} • {b.capacityPeople} people)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assign Available Volunteer Courier *
                </label>
                <select
                  value={selectedVolunteerId}
                  onChange={(e) => setSelectedVolunteerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.vehicleType} • {v.zone} • {v.availabilityStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDonationToClaim(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Confirm Claim & Dispatch Volunteer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
