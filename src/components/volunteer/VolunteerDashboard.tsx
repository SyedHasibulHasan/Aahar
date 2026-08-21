import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodDonation, VolunteerAvailability, VehicleType } from '../../types';
import {
  Bike,
  Navigation,
  MapPin,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Award,
  AlertCircle,
  Sparkles,
  Package,
  Check,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

export const VolunteerDashboard: React.FC = () => {
  const {
    currentUser,
    volunteers,
    donations,
    updateVolunteerStatus,
    confirmPickupByVolunteer,
    confirmDeliveryByVolunteer,
  } = useApp();

  const currentVolunteer =
    volunteers.find((v) => v.userId === currentUser.id) || volunteers[0];

  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [errorMsgs, setErrorMsgs] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'tasks' | 'completed' | 'stats'>('tasks');

  // Tasks assigned to this volunteer or pending pickup
  const assignedTasks = donations.filter(
    (d) =>
      (d.assignedVolunteerId === currentVolunteer.id || (!d.assignedVolunteerId && d.status === 'Reserved')) &&
      (d.status === 'Reserved' || d.status === 'Collected')
  );

  const completedTasks = donations.filter(
    (d) => d.assignedVolunteerId === currentVolunteer.id && d.status === 'Delivered'
  );

  const handleStatusToggle = (status: VolunteerAvailability) => {
    updateVolunteerStatus(currentVolunteer.id, status);
  };

  const handleVehicleChange = (vehicle: VehicleType) => {
    updateVolunteerStatus(currentVolunteer.id, currentVolunteer.availabilityStatus, vehicle);
  };

  const handleConfirmPickup = (donation: FoodDonation) => {
    const enteredOtp = otpInputs[donation.id] || '';
    const res = confirmPickupByVolunteer(donation.id, enteredOtp);
    if (!res.success) {
      setErrorMsgs((prev) => ({ ...prev, [donation.id]: res.message }));
    } else {
      setErrorMsgs((prev) => ({ ...prev, [donation.id]: '' }));
    }
  };

  const handleConfirmDelivery = (donationId: string) => {
    confirmDeliveryByVolunteer(donationId);
  };

  return (
    <div className="space-y-6">
      {/* Volunteer Profile Banner */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                Volunteer Courier Command
              </span>
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  currentVolunteer.availabilityStatus === 'Available'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                ● {currentVolunteer.availabilityStatus}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {currentVolunteer.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>Location: {currentVolunteer.currentLocation}</span>
              <span>•</span>
              <span>Vehicle: {currentVolunteer.vehicleType}</span>
              <span>•</span>
              <span className="text-amber-400 font-semibold">★ {currentVolunteer.rating} Rating</span>
            </div>
          </div>

          {/* Quick Status Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-800/80 p-3.5 rounded-lg border border-slate-700/60 shrink-0">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mb-1">Status:</div>
              <div className="flex items-center gap-1">
                {(['Available', 'Busy', 'Offline'] as VolunteerAvailability[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusToggle(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      currentVolunteer.availabilityStatus === st
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-l border-slate-700 pl-3">
              <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mb-1">Vehicle:</div>
              <select
                value={currentVolunteer.vehicleType}
                onChange={(e) => handleVehicleChange(e.target.value as VehicleType)}
                className="px-2 py-1 text-xs rounded-md bg-slate-700 text-white font-medium border border-slate-600 focus:outline-none"
              >
                <option value="Motorcycle">Motorcycle</option>
                <option value="Bicycle">Bicycle (Eco)</option>
                <option value="Car / Van">Car / Van (Cargo)</option>
                <option value="Walking">Walking</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'tasks'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Active Tasks & Routing ({assignedTasks.length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'completed'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Completed Deliveries ({completedTasks.length})
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'stats'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Courier Badges & Achievements
        </button>
      </div>

      {/* Active Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {assignedTasks.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">All pickups cleared!</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No active delivery tasks in queue. Stay in "Available" mode to receive AI pickup dispatches.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {assignedTasks.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          t.status === 'Reserved'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-emerald-400 text-slate-950'
                        }`}
                      >
                        {t.status === 'Reserved' ? 'Step 1: Pickup from Donor' : 'Step 2: Deliver to Center'}
                      </span>
                      <span className="font-mono text-xs text-slate-400">#{t.id}</span>
                    </div>
                    <span className="text-xs font-semibold text-amber-300">
                      {t.priorityLevel} Urgency
                    </span>
                  </div>

                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{t.foodName}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.quantity} {t.quantityUnit} • {t.storageCondition}
                      </p>

                      {/* Visual Routing Assistant Waypoints */}
                      <div className="mt-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                          <span className="flex items-center gap-1 text-indigo-600">
                            <Navigation className="w-3.5 h-3.5" /> AI Route Optimization
                          </span>
                          <span className="text-[11px] text-slate-500 font-normal">Est. 18 mins (4.2 km)</span>
                        </div>

                        {/* Waypoints line */}
                        <div className="space-y-2 text-xs">
                          <div className="flex items-start gap-2">
                            <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                              A
                            </div>
                            <div>
                              <div className="font-semibold text-slate-800">Pickup: {t.donorName}</div>
                              <div className="text-slate-500 text-[11px]">{t.pickupLocation}</div>
                              <div className="text-indigo-600 font-medium text-[11px] flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3" /> {t.donorPhone}
                              </div>
                            </div>
                          </div>

                          <div className="ml-2.5 border-l-2 border-dashed border-slate-300 h-3" />

                          <div className="flex items-start gap-2">
                            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                              B
                            </div>
                            <div>
                              <div className="font-semibold text-slate-800">
                                Dropoff: {t.assignedBeneficiaryName || 'Sir Salimullah Muslim Orphanage'}
                              </div>
                              <div className="text-slate-500 text-[11px]">
                                Azimpur Road, Lalbagh, Old Dhaka
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step Actions: Pickup vs Delivery Handover */}
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {t.status === 'Reserved' ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              maxLength={4}
                              placeholder="Enter Donor OTP (4 digits)"
                              value={otpInputs[t.id] || ''}
                              onChange={(e) =>
                                setOtpInputs((prev) => ({ ...prev, [t.id]: e.target.value }))
                              }
                              className="flex-1 px-3 py-2 text-xs font-mono font-bold rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                            />
                            <button
                              onClick={() => handleConfirmPickup(t)}
                              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
                            >
                              Verify & Collect
                            </button>
                          </div>
                          {errorMsgs[t.id] && (
                            <div className="text-[11px] text-rose-600 font-semibold">
                              {errorMsgs[t.id]}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400">
                            * Ask donor for the 4-digit code (e.g. {t.verificationOtp}) to confirm pickup hygiene.
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleConfirmDelivery(t.id)}
                          className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Arrived & Hand Over to Beneficiary</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Completed Deliveries Tab */}
      {activeTab === 'completed' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Delivery Log & Audit History</h3>
            <span className="text-xs text-slate-500">{completedTasks.length} missions completed</span>
          </div>

          <div className="divide-y divide-slate-100">
            {completedTasks.map((t) => (
              <div key={t.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-900">{t.foodName}</span>
                    <span className="font-mono text-[10px] text-slate-400">#{t.id}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    From {t.donorName} → Delivered to {t.assignedBeneficiaryName}
                  </p>
                  {t.feedbackNote && (
                    <p className="text-[11px] text-emerald-700 italic">
                      "{t.feedbackNote}" ({'★'.repeat(t.rating || 5)})
                    </p>
                  )}
                </div>

                <div className="text-right text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Delivered
                  </span>
                  <div className="text-slate-400 text-[10px] mt-1">
                    {t.deliveryTimestamp
                      ? new Date(t.deliveryTimestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Today'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Courier Badges Tab */}
      {activeTab === 'stats' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Volunteer Hero Badges</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Achievements earned by rescuing surplus meals and preventing organic landfill waste
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xl shrink-0">
                🏆
              </div>
              <div>
                <div className="font-semibold text-xs text-slate-900">Zero Food Waste Hero</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Completed 40+ deliveries</div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xl shrink-0">
                ⚡
              </div>
              <div>
                <div className="font-semibold text-xs text-slate-900">Rapid Responder</div>
                <div className="text-[11px] text-slate-500 mt-0.5">&lt;25 min average pickup time</div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl shrink-0">
                🌱
              </div>
              <div>
                <div className="font-semibold text-xs text-slate-900">Cold Chain Guardian</div>
                <div className="text-[11px] text-slate-500 mt-0.5">100% thermal safety verified</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
