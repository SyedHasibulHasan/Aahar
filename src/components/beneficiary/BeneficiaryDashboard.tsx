import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodDonation, BeneficiaryType } from '../../types';
import {
  HeartHandshake,
  CheckCircle2,
  Clock,
  MapPin,
  Utensils,
  Star,
  PlusCircle,
  ShieldCheck,
  AlertCircle,
  Truck,
  MessageSquare,
  Award,
} from 'lucide-react';

export const BeneficiaryDashboard: React.FC = () => {
  const {
    currentUser,
    beneficiaries,
    donations,
    requirements,
    confirmReceiptByBeneficiary,
    createRequirementRequest,
  } = useApp();

  const currentCenter =
    beneficiaries.find((b) => b.userId === currentUser.id) || beneficiaries[0];

  const [activeTab, setActiveTab] = useState<'incoming' | 'requests' | 'history'>('incoming');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [confirmingDonation, setConfirmingDonation] = useState<FoodDonation | null>(null);

  // Receipt feedback state
  const [rating, setRating] = useState(5);
  const [feedbackNote, setFeedbackNote] = useState('The food was warm, fresh and highly nutritious. Thank you!');

  // New Demand Request State
  const [mealsNeeded, setMealsNeeded] = useState(80);
  const [mealTime, setMealTime] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Immediate'>('Dinner');
  const [urgency, setUrgency] = useState<'Normal' | 'High' | 'Critical'>('High');
  const [dietaryNote, setDietaryNote] = useState('Halal nutritious cooked meals for children.');

  const incomingDonations = donations.filter(
    (d) =>
      (d.assignedBeneficiaryId === currentCenter.id || !d.assignedBeneficiaryId) &&
      (d.status === 'Reserved' || d.status === 'Collected')
  );

  const receivedDonations = donations.filter(
    (d) =>
      (d.assignedBeneficiaryId === currentCenter.id || !d.assignedBeneficiaryId) &&
      d.status === 'Delivered'
  );

  const myRequirements = requirements.filter(
    (r) => r.centerId === currentCenter.id || r.centerName === currentCenter.centerName
  );

  const handleConfirmReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingDonation) return;

    confirmReceiptByBeneficiary(confirmingDonation.id, rating, feedbackNote);
    setConfirmingDonation(null);
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    createRequirementRequest({
      centerId: currentCenter.id,
      centerName: currentCenter.centerName,
      centerType: currentCenter.centerType,
      zone: currentCenter.zone,
      mealsNeeded,
      mealTime,
      urgency,
      dietaryNote,
    });
    setIsRequestModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Beneficiary Header Banner */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                Beneficiary Center Portal
              </span>
              <span className="text-xs text-slate-400">Type: {currentCenter.centerType}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {currentCenter.centerName}
            </h1>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Capacity: {currentCenter.capacityPeople} residents • Daily demand: {currentCenter.dailyDemandMeals} meals. Real-time food delivery confirmation & direct surplus requirement requests.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit Meal Requirement</span>
            </button>
          </div>
        </div>

        {/* Quick KPI stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Incoming</div>
            <div className="text-2xl font-bold text-white mt-0.5">{incomingDonations.length}</div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Meals Received</div>
            <div className="text-2xl font-bold text-indigo-400 mt-0.5">
              {currentCenter.totalMealsReceived.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Active Demands</div>
            <div className="text-2xl font-bold text-white mt-0.5">{myRequirements.length}</div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Center Rating</div>
            <div className="text-2xl font-bold text-amber-400 mt-0.5">★ {currentCenter.rating}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'incoming'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Incoming Deliveries ({incomingDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'requests'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          My Meal Requirements ({myRequirements.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Received Meals History ({receivedDonations.length})
        </button>
      </div>

      {/* Tab: Incoming Deliveries */}
      {activeTab === 'incoming' && (
        <div className="space-y-4">
          {incomingDonations.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
              <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No incoming food shipments right now</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Surplus food claimed by partner NGOs will appear here in real-time as couriers transport it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {incomingDonations.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden p-5 space-y-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {d.status === 'Reserved' ? 'Volunteer Dispatched' : 'En Route (In-Transit)'}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-400">#{d.id}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 mt-2">{d.foodName}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Quantity: <span className="font-semibold text-slate-900">{d.quantity} {d.quantityUnit}</span> • From: {d.donorName}
                    </p>

                    <div className="mt-3.5 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-medium">Partner NGO:</span>
                        <span className="font-semibold text-indigo-600">{d.assignedNgoName || 'Bidyanondo Foundation'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-medium">Volunteer Courier:</span>
                        <span className="font-semibold text-slate-900">{d.assignedVolunteerName || 'Rahim Courier'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-medium">Temperature State:</span>
                        <span className="font-semibold text-slate-900">{d.storageCondition}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setConfirmingDonation(d)}
                    className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Receipt & Rate Quality</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Requirements Requests */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Active Center Meal Requirements</h3>
              <p className="text-xs text-slate-500 mt-0.5">Demands broadcasted to all local food donors & NGOs</p>
            </div>
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
            >
              + New Requirement
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {myRequirements.map((req) => (
              <div key={req.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{req.mealsNeeded} Meals for {req.mealTime}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        req.urgency === 'Critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {req.urgency} Urgency
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{req.dietaryNote}</p>
                </div>

                <span
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    req.status === 'Open'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {req.status === 'Open' ? 'Open for Donors / NGOs' : 'Claimed by NGO'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Received Meals History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Received Food Distribution History</h3>
            <span className="text-xs text-slate-500">{receivedDonations.length} deliveries logged</span>
          </div>

          <div className="divide-y divide-slate-100">
            {receivedDonations.map((d) => (
              <div key={d.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="font-semibold text-xs text-slate-900">{d.foodName}</div>
                  <p className="text-xs text-slate-500">
                    {d.quantity} {d.quantityUnit} from {d.donorName} via {d.assignedNgoName || 'NGO'}
                  </p>
                  {d.feedbackNote && (
                    <p className="text-[11px] text-emerald-700 italic">"{d.feedbackNote}"</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 font-bold text-amber-500 justify-end">
                    {'★'.repeat(d.rating || 5)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Confirmed</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirm Receipt & Rate Modal */}
      {confirmingDonation && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm">Confirm Food Receipt & Rate</h3>
              </div>
              <button
                onClick={() => setConfirmingDonation(null)}
                className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmReceipt} className="p-6 space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div className="font-semibold text-slate-900">{confirmingDonation.foodName}</div>
                <div className="text-slate-500 mt-1">
                  {confirmingDonation.quantity} {confirmingDonation.quantityUnit} from {confirmingDonation.donorName}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Food Quality & Freshness Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-transform cursor-pointer ${
                        star <= rating ? 'text-amber-400 scale-110' : 'text-slate-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-semibold text-slate-700 ml-2">{rating} of 5 stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Feedback / Thank You Note for Donor & NGO
                </label>
                <textarea
                  rows={3}
                  required
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDonation(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Submit Confirmation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Requirement Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm">Submit Food Requirement</h3>
              </div>
              <button
                onClick={() => setIsRequestModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Meals Needed</label>
                  <input
                    type="number"
                    min={5}
                    required
                    value={mealsNeeded}
                    onChange={(e) => setMealsNeeded(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Meal Time</label>
                  <select
                    value={mealTime}
                    onChange={(e) => setMealTime(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="Dinner">Dinner</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Immediate">Immediate / Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Urgency Level</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High Urgency</option>
                  <option value="Critical">Critical Need</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Dietary / Nutrition Notes</label>
                <textarea
                  rows={2}
                  required
                  value={dietaryNote}
                  onChange={(e) => setDietaryNote(e.target.value)}
                  placeholder="e.g. Halal cooked food for 80 orphan children, mild spices."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Broadcast Requirement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
