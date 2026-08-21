import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodDonation, FoodCategory } from '../../types';
import {
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Flame,
  Truck,
  Sparkles,
  Award,
  Trash2,
  Eye,
  ShieldCheck,
  Thermometer,
  Calendar,
  Utensils,
  Share2,
  ChevronRight,
  Download,
} from 'lucide-react';

export const DonorDashboard: React.FC = () => {
  const { currentUser, donations, createDonation, deleteDonation, isAiProcessing } = useApp();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<FoodDonation | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'impact'>('active');

  // Form State
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Meals');
  const [quantity, setQuantity] = useState(50);
  const [quantityUnit, setQuantityUnit] = useState<'servings' | 'kg' | 'boxes' | 'meals'>('servings');
  const [hoursUntilExpiry, setHoursUntilExpiry] = useState(3.5);
  const [storageCondition, setStorageCondition] = useState<'Insulated / Hot' | 'Room Temperature' | 'Refrigerated' | 'Frozen'>('Insulated / Hot');
  const [pickupLocation, setPickupLocation] = useState(currentUser.address || 'Gulshan 2, Dhaka');
  const [pickupZone, setPickupZone] = useState(currentUser.zone || 'Gulshan');
  const [description, setDescription] = useState('');
  const [dietaryInfo, setDietaryInfo] = useState('100% Halal, fresh hot cooked');
  const [selectedImage, setSelectedImage] = useState('https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=80');

  const foodImagePresets = [
    { label: 'Biryani / Hot Meals', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=80' },
    { label: 'Bakery & Bread', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80' },
    { label: 'Fresh Fruits / Produce', url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=80' },
    { label: 'Boxed Catering Packs', url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=500&auto=format&fit=crop&q=80' },
  ];

  const donorDonations = donations.filter((d) => d.userId === currentUser.id || d.donorName.includes(currentUser.name) || d.donorName.includes(currentUser.organizationName || ''));
  const activeDonations = donorDonations.filter((d) => d.status === 'Available' || d.status === 'Reserved' || d.status === 'Collected');
  const pastDonations = donorDonations.filter((d) => d.status === 'Delivered' || d.status === 'Cancelled');

  const totalMealsDonated = pastDonations.reduce((acc, curr) => acc + (curr.quantityUnit === 'kg' ? curr.quantity * 2.5 : curr.quantity), 850);
  const totalKgRescued = Math.round(totalMealsDonated * 0.4);
  const co2AvoidedKg = Math.round(totalKgRescued * 2.5);

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const expiryDate = new Date(Date.now() + hoursUntilExpiry * 3600 * 1000).toISOString();

    const created = await createDonation({
      foodName,
      category,
      quantity,
      quantityUnit,
      expiryTime: expiryDate,
      storageCondition,
      pickupLocation,
      pickupZone,
      description,
      dietaryInfo,
      image: selectedImage,
    });

    setIsCreateOpen(false);
    setSelectedDonation(created);
    // Reset form
    setFoodName('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Reserved':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Collected':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Delivered':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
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
      {/* Donor Overview Hero */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                Food Donor Portal
              </span>
              <span className="text-xs text-slate-400">Zone: {currentUser.zone}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {currentUser.organizationName || currentUser.name}
            </h1>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Publish surplus food inventory. Our AI engine analyzes perishable shelf-life, assigns collection urgency scores, and pairs nearest verified NGOs instantly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post Surplus Food</span>
            </button>
          </div>
        </div>

        {/* Quick KPI stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700/60">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Donations</p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-2xl font-bold text-white">{activeDonations.length}</span>
              <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">Live</span>
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700/60">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Meals Donated</p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-2xl font-bold text-white">{totalMealsDonated.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">+18%</span>
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700/60">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Food Rescued</p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-2xl font-bold text-white">{totalKgRescued.toLocaleString()} kg</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Saved</span>
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700/60">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">CO2 Avoided</p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-2xl font-bold text-emerald-400">{co2AvoidedKg.toLocaleString()} kg</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">ESG</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('active')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'active'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Active Surplus Posts ({activeDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Donation History ({pastDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('impact')}
          className={`pb-3 text-xs font-semibold tracking-tight border-b-2 transition-all cursor-pointer ${
            activeTab === 'impact'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Impact & ESG Certificate
        </button>
      </div>

      {/* Active Donations View */}
      {activeTab === 'active' && (
        <div>
          {activeDonations.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
              <Utensils className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No active surplus food posts</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Have leftover meals, buffet surplus, or bakery goods? Post them now to feed those in need before expiry.
              </p>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Create Food Post
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activeDonations.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img src={d.image} alt={d.foodName} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border backdrop-blur-xs ${getStatusBadge(
                          d.status
                        )}`}
                      >
                        {d.status === 'Available' ? 'Available' : d.status === 'Reserved' ? 'Claimed by NGO' : 'Picked Up'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getPriorityBadge(
                          d.priorityLevel
                        )}`}
                      >
                        {d.priorityLevel === 'High' ? 'High Urgency' : `${d.priorityLevel} Priority`}
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3 px-2 py-1 rounded bg-slate-900/90 backdrop-blur text-white text-xs font-mono font-bold">
                      OTP: {d.verificationOtp}
                    </div>
                  </div>

                  <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">{d.foodName}</h3>
                        <span className="shrink-0 px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {d.quantity} {d.quantityUnit}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mt-3">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            Expires:{' '}
                            {new Date(d.expiryTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Thermometer className="w-3.5 h-3.5 text-slate-400" />
                          <span>{d.storageCondition}</span>
                        </div>
                        <div className="flex items-center gap-1.5 col-span-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{d.pickupLocation}</span>
                        </div>
                      </div>

                      {/* AI Recommendation Snapshot */}
                      {d.aiRecommendation && (
                        <div className="mt-3 p-3 rounded-lg bg-indigo-50/60 border border-indigo-100 text-xs">
                          <div className="flex items-center justify-between text-indigo-950 font-semibold">
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> AI Matched NGO:
                            </span>
                            <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded text-[11px] font-bold">
                              {d.aiRecommendation.matchScore}% Match
                            </span>
                          </div>
                          <div className="text-slate-600 mt-1 text-[11px] leading-tight">
                            {d.assignedNgoName || d.aiRecommendation.recommendedNgoName}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedDonation(d)}
                        className="flex-1 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Track Live Status</span>
                      </button>
                      <button
                        onClick={() => deleteDonation(d.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                        title="Cancel food post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Donation History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Completed Food Donation Logs</h3>
            <span className="text-xs text-slate-500">{pastDonations.length} records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Food Description</th>
                  <th className="px-6 py-3 font-semibold">Quantity</th>
                  <th className="px-6 py-3 font-semibold">Handled By (NGO)</th>
                  <th className="px-6 py-3 font-semibold">Delivered Center</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {pastDonations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{d.foodName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">#{d.id}</div>
                    </td>
                    <td className="px-6 py-3.5 font-medium">
                      {d.quantity} {d.quantityUnit}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-indigo-700">{d.assignedNgoName || 'Bidyanondo'}</td>
                    <td className="px-6 py-3.5 text-slate-600">{d.assignedBeneficiaryName || 'Slum Kitchen'}</td>
                    <td className="px-6 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {d.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1 font-bold text-amber-500">
                        {'★'.repeat(d.rating || 5)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Impact & Certificate Tab */}
      {activeTab === 'impact' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
                Zero Waste Certified
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">Sustainability & ESG Impact Report</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Official food waste diversion certificate issued by IUB AI Food Rescue System
              </p>
            </div>
            <button
              onClick={() => alert('Certificate downloaded as PDF report.')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Certificate
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Meals Rescued</p>
              <div className="text-3xl font-bold text-slate-900">{totalMealsDonated}</div>
              <div className="text-xs text-slate-500 mt-2">Provided to orphanages and community kitchens</div>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Surplus Diverted</p>
              <div className="text-3xl font-bold text-slate-900">{totalKgRescued} kg</div>
              <div className="text-xs text-slate-500 mt-2">100% safe edible surplus redistributed</div>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Greenhouse Gases Avoided</p>
              <div className="text-3xl font-bold text-emerald-600">{co2AvoidedKg} kg CO2e</div>
              <div className="text-xs text-slate-500 mt-2">Methane reduction through organic waste rescue</div>
            </div>
          </div>
        </div>
      )}

      {/* Post Surplus Food Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Post Surplus Food for Donation</h3>
                  <p className="text-xs text-slate-400">AI automatically calculates urgency and matches nearest NGO</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDonation} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Food Item Name / Description *</label>
                <input
                  type="text"
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g. 50 Packets Mutton Kacchi Biryani & Roast"
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Food Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FoodCategory)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="Cooked Meals">Cooked Meals</option>
                    <option value="Bakery & Bread">Bakery & Bread</option>
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Buffet & Catering">Buffet & Catering</option>
                    <option value="Packaged & Canned">Packaged & Canned</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
                  <select
                    value={quantityUnit}
                    onChange={(e) => setQuantityUnit(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="servings">servings / meals</option>
                    <option value="kg">kg (kilograms)</option>
                    <option value="boxes">boxes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hours until Expiry</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={1}
                      max={24}
                      step={0.5}
                      value={hoursUntilExpiry}
                      onChange={(e) => setHoursUntilExpiry(Number(e.target.value))}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="text-xs font-bold text-slate-800 w-16 px-2 py-1 rounded bg-slate-100 text-center">
                      {hoursUntilExpiry} hrs
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {hoursUntilExpiry <= 3 ? '⚡ High Urgency Priority' : hoursUntilExpiry <= 8 ? '🟡 Medium Priority' : '🟢 Standard Priority'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current Storage State</label>
                  <select
                    value={storageCondition}
                    onChange={(e) => setStorageCondition(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="Insulated / Hot">Insulated / Hot (Catering warmers)</option>
                    <option value="Room Temperature">Room Temperature</option>
                    <option value="Refrigerated">Refrigerated (Cold storage)</option>
                    <option value="Frozen">Deep Frozen</option>
                  </select>
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Address</label>
                  <input
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Zone (Dhaka)</label>
                  <select
                    value={pickupZone}
                    onChange={(e) => setPickupZone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="Gulshan">Gulshan</option>
                    <option value="Banani">Banani</option>
                    <option value="Dhanmondi">Dhanmondi</option>
                    <option value="Bashundhara">Bashundhara</option>
                    <option value="Uttara">Uttara</option>
                    <option value="Mirpur">Mirpur</option>
                    <option value="Old Dhaka">Old Dhaka</option>
                  </select>
                </div>
              </div>

              {/* Photo Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Food Photo / Inspection Image</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {foodImagePresets.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(p.url)}
                      className={`relative rounded-lg overflow-hidden border-2 h-18 text-left transition-all ${
                        selectedImage === p.url ? 'border-indigo-600 ring-2 ring-indigo-400/20' : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 truncate">
                        {p.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Our AI Algorithm will analyze freshness parameters, assign an Urgency Score (0-100), and automatically dispatch an alert to verified NGOs within 5km radius.
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAiProcessing}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isAiProcessing ? (
                    <span>AI Analyzing & Publishing...</span>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Publish & Trigger AI Match</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Status Tracking Modal */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="font-semibold text-sm">Donation Live Lifecycle & Verification</h3>
                  <p className="text-xs text-slate-400">Tracking Code: #{selectedDonation.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDonation(null)}
                className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Stepper Timeline */}
              <div className="py-2">
                <div className="flex items-center justify-between relative">
                  <div className="absolute left-4 right-4 top-4 h-0.5 bg-slate-200 -z-0" />
                  {[
                    { key: 'Available', label: 'Posted' },
                    { key: 'Reserved', label: 'Claimed by NGO' },
                    { key: 'Collected', label: 'In-Transit' },
                    { key: 'Delivered', label: 'Delivered' },
                  ].map((step, idx) => {
                    const statusOrder = ['Available', 'Reserved', 'Collected', 'Delivered'];
                    const currentIdx = statusOrder.indexOf(selectedDonation.status);
                    const isDone = currentIdx >= idx;
                    const isCurrent = currentIdx === idx;
                    return (
                      <div key={step.key} className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isDone
                              ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <span
                          className={`text-[10px] font-semibold mt-1 text-center ${
                            isCurrent ? 'text-indigo-700' : 'text-slate-500'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Handover OTP Box */}
              <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Courier Handover OTP</div>
                  <div className="text-2xl font-mono font-bold text-indigo-400 tracking-widest mt-0.5">
                    {selectedDonation.verificationOtp || '7482'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Provide this code to the volunteer upon pickup</div>
                </div>
                <ShieldCheck className="w-8 h-8 text-indigo-400/80" />
              </div>

              {/* Details breakdown */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Assigned NGO</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {selectedDonation.assignedNgoName || 'Pending NGO match'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Volunteer Courier</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {selectedDonation.assignedVolunteerName || 'Awaiting assignment'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Target Beneficiary</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {selectedDonation.assignedBeneficiaryName || 'Sir Salimullah Orphanage'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">AI Urgency Score</span>
                  <span className="font-semibold text-rose-600 mt-0.5 block">
                    {selectedDonation.urgencyScore}/100 ({selectedDonation.priorityLevel})
                  </span>
                </div>
              </div>

              {selectedDonation.aiAnalysis && (
                <div className="p-3.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-indigo-900">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> AI Food Safety Advisory
                  </div>
                  <p className="text-slate-700 leading-relaxed">{selectedDonation.aiAnalysis.recommendedAction}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
