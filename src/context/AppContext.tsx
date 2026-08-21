import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  UserRole,
  FoodDonation,
  NGOProfile,
  VolunteerProfile,
  BeneficiaryCenter,
  FoodRequirementRequest,
  NotificationItem,
  DonationStatus,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_NGOS,
  INITIAL_VOLUNTEERS,
  INITIAL_BENEFICIARIES,
  INITIAL_DONATIONS,
  INITIAL_REQUIREMENTS,
  INITIAL_NOTIFICATIONS,
} from '../mockData';
import { analyzeFoodDonationAI, getSmartNgoRecommendation } from '../services/geminiService';
import confetti from 'canvas-confetti';

interface AppContextType {
  currentUser: User;
  currentRole: UserRole;
  users: User[];
  donations: FoodDonation[];
  ngos: NGOProfile[];
  volunteers: VolunteerProfile[];
  beneficiaries: BeneficiaryCenter[];
  requirements: FoodRequirementRequest[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  isAiProcessing: boolean;
  
  // Role & Auth management
  setCurrentRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  loginUser: (email: string, role: UserRole) => boolean;
  registerUser: (newUser: Omit<User, 'id' | 'createdAt'>) => User;
  
  // Donation actions
  createDonation: (donationData: Partial<FoodDonation>) => Promise<FoodDonation>;
  updateDonation: (id: string, updates: Partial<FoodDonation>) => void;
  deleteDonation: (id: string) => void;
  claimDonationByNGO: (donationId: string, ngoId: string, beneficiaryId?: string) => void;
  assignVolunteerToDonation: (donationId: string, volunteerId: string) => void;
  confirmPickupByVolunteer: (donationId: string, enteredOtp?: string) => { success: boolean; message: string };
  confirmDeliveryByVolunteer: (donationId: string) => void;
  confirmReceiptByBeneficiary: (donationId: string, rating: number, feedback: string) => void;
  cancelDonation: (donationId: string, reason?: string) => void;
  
  // NGO actions
  approveNGO: (ngoId: string) => void;
  rejectNGO: (ngoId: string) => void;
  
  // Volunteer actions
  updateVolunteerStatus: (volunteerId: string, status: 'Available' | 'Busy' | 'Offline', vehicle?: any) => void;
  
  // Beneficiary requirement requests
  createRequirementRequest: (reqData: Omit<FoodRequirementRequest, 'id' | 'createdAt' | 'status'>) => void;
  claimRequirementRequest: (reqId: string) => void;
  
  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => void;
  
  // System reset
  resetAllDataToDefault: () => void;
  
  // Computed stats
  totalMealsRescued: number;
  totalKgRescued: number;
  totalCo2AvoidedKg: number;
  activeDonationsCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load state from localStorage or initialize with seed data
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('foodwaste_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('foodwaste_currentUser');
    return saved ? JSON.parse(saved) : INITIAL_USERS[0]; // Default: Food Donor
  });

  const [currentRole, setCurrentRoleState] = useState<UserRole>(() => currentUser.role);

  const [donations, setDonations] = useState<FoodDonation[]>(() => {
    const saved = localStorage.getItem('foodwaste_donations');
    return saved ? JSON.parse(saved) : INITIAL_DONATIONS;
  });

  const [ngos, setNgos] = useState<NGOProfile[]>(() => {
    const saved = localStorage.getItem('foodwaste_ngos');
    return saved ? JSON.parse(saved) : INITIAL_NGOS;
  });

  const [volunteers, setVolunteers] = useState<VolunteerProfile[]>(() => {
    const saved = localStorage.getItem('foodwaste_volunteers');
    return saved ? JSON.parse(saved) : INITIAL_VOLUNTEERS;
  });

  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryCenter[]>(() => {
    const saved = localStorage.getItem('foodwaste_beneficiaries');
    return saved ? JSON.parse(saved) : INITIAL_BENEFICIARIES;
  });

  const [requirements, setRequirements] = useState<FoodRequirementRequest[]>(() => {
    const saved = localStorage.getItem('foodwaste_requirements');
    return saved ? JSON.parse(saved) : INITIAL_REQUIREMENTS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('foodwaste_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('foodwaste_users', JSON.stringify(users));
    localStorage.setItem('foodwaste_currentUser', JSON.stringify(currentUser));
    localStorage.setItem('foodwaste_donations', JSON.stringify(donations));
    localStorage.setItem('foodwaste_ngos', JSON.stringify(ngos));
    localStorage.setItem('foodwaste_volunteers', JSON.stringify(volunteers));
    localStorage.setItem('foodwaste_beneficiaries', JSON.stringify(beneficiaries));
    localStorage.setItem('foodwaste_requirements', JSON.stringify(requirements));
    localStorage.setItem('foodwaste_notifications', JSON.stringify(notifications));
  }, [users, currentUser, donations, ngos, volunteers, beneficiaries, requirements, notifications]);

  // Keep currentRole synchronized
  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    // Find a matching user for this role or keep profile
    const matchingUser = users.find((u) => u.role === role);
    if (matchingUser) {
      setCurrentUser(matchingUser);
    }
  };

  const switchUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUser(target);
      setCurrentRoleState(target.role);
    }
  };

  const loginUser = (email: string, role: UserRole): boolean => {
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (user) {
      setCurrentUser(user);
      setCurrentRoleState(user.role);
      return true;
    }
    // Auto-create user if not found
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0].toUpperCase(),
      email,
      phone: '+880 1700-000000',
      role,
      address: 'Dhaka, Bangladesh',
      zone: 'Gulshan',
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setCurrentRoleState(role);
    return true;
  };

  const registerUser = (newUserData: Omit<User, 'id' | 'createdAt'>): User => {
    const newUser: User = {
      ...newUserData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setCurrentRoleState(newUser.role);

    // If NGO or Volunteer or Beneficiary, register corresponding profile
    if (newUser.role === 'ngo') {
      const newNgo: NGOProfile = {
        id: `ngo-${Date.now()}`,
        userId: newUser.id,
        organizationName: newUser.organizationName || newUser.name,
        registrationNumber: `REG-${Date.now().toString().slice(-6)}`,
        contactPerson: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        address: newUser.address,
        zone: newUser.zone,
        coordinates: { lat: 23.78, lng: 90.41 },
        capacityMeals: 250,
        acceptedFoodTypes: ['Cooked Meals', 'Fresh Produce', 'Bakery & Bread'],
        hasColdStorage: true,
        verificationStatus: 'Pending',
        activeVolunteersCount: 4,
        rating: 5.0,
        totalDonationsClaimed: 0,
        createdAt: new Date().toISOString(),
      };
      setNgos((prev) => [newNgo, ...prev]);
    } else if (newUser.role === 'volunteer') {
      const newVol: VolunteerProfile = {
        id: `vol-${Date.now()}`,
        userId: newUser.id,
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        currentLocation: newUser.address,
        zone: newUser.zone,
        coordinates: { lat: 23.78, lng: 90.41 },
        availabilityStatus: 'Available',
        vehicleType: 'Motorcycle',
        rating: 5.0,
        deliveriesCompleted: 0,
        badges: ['New Volunteer'],
        createdAt: new Date().toISOString(),
      };
      setVolunteers((prev) => [newVol, ...prev]);
    } else if (newUser.role === 'beneficiary') {
      const newBen: BeneficiaryCenter = {
        id: `center-${Date.now()}`,
        userId: newUser.id,
        centerName: newUser.organizationName || newUser.name,
        centerType: 'Orphanage',
        address: newUser.address,
        zone: newUser.zone,
        coordinates: { lat: 23.78, lng: 90.41 },
        contactPerson: newUser.name,
        phone: newUser.phone,
        capacityPeople: 80,
        dailyDemandMeals: 150,
        dietaryRequirementsNote: 'Standard balanced meals.',
        totalMealsReceived: 0,
        rating: 5.0,
        createdAt: new Date().toISOString(),
      };
      setBeneficiaries((prev) => [newBen, ...prev]);
    }

    addNotification({
      title: 'Welcome to AI Food Waste Donation System',
      message: `Account created successfully for ${newUser.name} with role ${newUser.role.toUpperCase()}.`,
      type: 'Info',
    });

    return newUser;
  };

  const addNotification = (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    const item: NotificationItem = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Create Donation with AI Analysis & NGO Recommendation
  const createDonation = async (donationData: Partial<FoodDonation>): Promise<FoodDonation> => {
    setIsAiProcessing(true);
    const donationId = `DON-2026-${Math.floor(100 + Math.random() * 900)}`;
    const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const expiryDate = new Date(donationData.expiryTime || Date.now() + 4 * 3600 * 1000);
    const hoursRemaining = Math.max(1, (expiryDate.getTime() - Date.now()) / (3600 * 1000));

    // Call AI analysis
    const aiAnalysis = await analyzeFoodDonationAI({
      foodName: donationData.foodName || 'Surplus Meals',
      category: donationData.category || 'Cooked Meals',
      quantity: Number(donationData.quantity) || 50,
      quantityUnit: donationData.quantityUnit || 'servings',
      expiryHours: hoursRemaining,
      storageCondition: donationData.storageCondition || 'Room Temperature',
      pickupLocation: donationData.pickupLocation || currentUser.address,
    });

    // Call AI smart NGO recommendation
    const aiReco = await getSmartNgoRecommendation(
      {
        foodName: donationData.foodName || 'Surplus Meals',
        category: donationData.category || 'Cooked Meals',
        quantity: Number(donationData.quantity) || 50,
        pickupZone: donationData.pickupZone || currentUser.zone,
        priorityLevel: aiAnalysis.priorityLevel,
      },
      ngos
    );

    const fullDonation: FoodDonation = {
      id: donationId,
      userId: currentUser.id,
      donorName: currentUser.organizationName || currentUser.name,
      donorType: (currentUser.organizationName?.toLowerCase().includes('hotel')
        ? 'Hotel'
        : currentUser.organizationName?.toLowerCase().includes('cafeteria')
        ? 'Cafeteria'
        : 'Restaurant') as any,
      foodName: donationData.foodName || 'Surplus Cooked Meals',
      category: donationData.category || 'Cooked Meals',
      quantity: Number(donationData.quantity) || 50,
      quantityUnit: donationData.quantityUnit || 'servings',
      expiryTime: donationData.expiryTime || new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
      preparedTime: donationData.preparedTime || new Date().toISOString(),
      storageCondition: donationData.storageCondition || 'Room Temperature',
      pickupLocation: donationData.pickupLocation || currentUser.address,
      pickupZone: donationData.pickupZone || currentUser.zone,
      coordinates: donationData.coordinates || { lat: 23.78, lng: 90.41 },
      donorPhone: donationData.donorPhone || currentUser.phone,
      image:
        donationData.image ||
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80',
      description: donationData.description || 'Surplus food in safe, hygienic condition.',
      dietaryInfo: donationData.dietaryInfo || '100% Halal and fresh',
      status: 'Available',
      priorityLevel: aiAnalysis.priorityLevel,
      urgencyScore: aiAnalysis.urgencyScore,
      aiAnalysis: {
        safeConsumptionWindowHours: aiAnalysis.safeConsumptionWindowHours,
        recommendedAction: aiAnalysis.recommendedAction,
        temperatureAdvice: aiAnalysis.temperaturePreservationAdvice,
        targetBeneficiaryType: aiAnalysis.targetBeneficiaryType,
        analyzedAt: new Date().toISOString(),
      },
      aiRecommendation: {
        recommendedNgoId: aiReco.recommendedNgoId,
        recommendedNgoName: ngos.find((n) => n.id === aiReco.recommendedNgoId)?.organizationName || 'Bidyanondo Foundation',
        matchScore: aiReco.matchScore,
        matchReason: aiReco.matchReason,
        estimatedPickupMinutes: aiReco.estimatedPickupMinutes,
      },
      verificationOtp: randomOtp,
      createdAt: new Date().toISOString(),
    };

    setDonations((prev) => [fullDonation, ...prev]);
    setIsAiProcessing(false);

    // Trigger urgent alert if High priority
    addNotification({
      title: `${aiAnalysis.priorityLevel === 'High' ? '⚡ Urgent' : '🍲 New'} Donation Posted: ${fullDonation.foodName}`,
      message: `${fullDonation.donorName} posted ${fullDonation.quantity} ${fullDonation.quantityUnit} in ${fullDonation.pickupZone}. AI Urgency Priority: ${fullDonation.priorityLevel} (${fullDonation.urgencyScore}/100).`,
      type: fullDonation.priorityLevel === 'High' ? 'Urgent' : 'Info',
      relatedDonationId: fullDonation.id,
    });

    return fullDonation;
  };

  const updateDonation = (id: string, updates: Partial<FoodDonation>) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  };

  const deleteDonation = (id: string) => {
    setDonations((prev) => prev.filter((d) => d.id !== id));
    addNotification({
      title: 'Donation Cancelled/Removed',
      message: `Donation record #${id} was deleted.`,
      type: 'Reminder',
    });
  };

  const claimDonationByNGO = (donationId: string, ngoId: string, beneficiaryId?: string) => {
    const targetNgo = ngos.find((n) => n.id === ngoId);
    const targetBeneficiary = beneficiaryId
      ? beneficiaries.find((b) => b.id === beneficiaryId)
      : beneficiaries[0];

    setDonations((prev) =>
      prev.map((d) => {
        if (d.id === donationId) {
          return {
            ...d,
            status: 'Reserved',
            assignedNgoId: ngoId,
            assignedNgoName: targetNgo?.organizationName || 'Verified NGO',
            assignedBeneficiaryId: targetBeneficiary?.id,
            assignedBeneficiaryName: targetBeneficiary?.centerName,
          };
        }
        return d;
      })
    );

    // Update NGO stats
    setNgos((prev) =>
      prev.map((n) => (n.id === ngoId ? { ...n, totalDonationsClaimed: n.totalDonationsClaimed + 1 } : n))
    );

    addNotification({
      title: '✅ Donation Claimed by NGO',
      message: `${targetNgo?.organizationName || 'An NGO'} has accepted donation #${donationId} for destination ${targetBeneficiary?.centerName || 'Beneficiary'}.`,
      type: 'Update',
      relatedDonationId: donationId,
    });
  };

  const assignVolunteerToDonation = (donationId: string, volunteerId: string) => {
    const vol = volunteers.find((v) => v.id === volunteerId);

    setDonations((prev) =>
      prev.map((d) => {
        if (d.id === donationId) {
          return {
            ...d,
            assignedVolunteerId: volunteerId,
            assignedVolunteerName: vol?.name || 'Volunteer Courier',
          };
        }
        return d;
      })
    );

    // Set volunteer busy
    setVolunteers((prev) =>
      prev.map((v) => (v.id === volunteerId ? { ...v, availabilityStatus: 'Busy', activeTaskId: donationId } : v))
    );

    addNotification({
      title: '🛵 Volunteer Dispatched',
      message: `${vol?.name || 'Volunteer'} assigned to pick up donation #${donationId}. Navigation route generated.`,
      type: 'Info',
      relatedDonationId: donationId,
    });
  };

  const confirmPickupByVolunteer = (donationId: string, enteredOtp?: string) => {
    const donation = donations.find((d) => d.id === donationId);
    if (!donation) return { success: false, message: 'Donation not found.' };

    if (enteredOtp && donation.verificationOtp && enteredOtp.trim() !== donation.verificationOtp.trim()) {
      return { success: false, message: 'Invalid Verification OTP code. Please verify with the food donor.' };
    }

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Collected',
              pickupTimestamp: new Date().toISOString(),
            }
          : d
      )
    );

    addNotification({
      title: '📦 Food Picked Up & In-Transit',
      message: `Courier ${donation.assignedVolunteerName || 'Volunteer'} confirmed pickup for #${donationId}. Food is safely on the way to ${donation.assignedBeneficiaryName || 'beneficiary center'}.`,
      type: 'Update',
      relatedDonationId: donationId,
    });

    return { success: true, message: 'Pickup verified and marked In-Transit!' };
  };

  const confirmDeliveryByVolunteer = (donationId: string) => {
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Delivered',
              deliveryTimestamp: new Date().toISOString(),
            }
          : d
      )
    );

    addNotification({
      title: '🏁 Food Delivered at Destination',
      message: `Donation #${donationId} arrived at beneficiary center. Awaiting final receipt confirmation.`,
      type: 'Update',
      relatedDonationId: donationId,
    });
  };

  const confirmReceiptByBeneficiary = (donationId: string, rating: number, feedback: string) => {
    const donation = donations.find((d) => d.id === donationId);

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Delivered',
              rating,
              feedbackNote: feedback,
            }
          : d
      )
    );

    // Free up volunteer
    if (donation?.assignedVolunteerId) {
      setVolunteers((prev) =>
        prev.map((v) =>
          v.id === donation.assignedVolunteerId
            ? {
                ...v,
                availabilityStatus: 'Available',
                activeTaskId: undefined,
                deliveriesCompleted: v.deliveriesCompleted + 1,
              }
            : v
        )
      );
    }

    // Update Beneficiary meals received
    if (donation?.assignedBeneficiaryId) {
      setBeneficiaries((prev) =>
        prev.map((b) =>
          b.id === donation.assignedBeneficiaryId
            ? {
                ...b,
                totalMealsReceived: b.totalMealsReceived + (donation.quantityUnit === 'kg' ? donation.quantity * 2.5 : donation.quantity),
              }
            : b
        )
      );
    }

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    addNotification({
      title: '🌟 Delivery Confirmed & Rated!',
      message: `${donation?.assignedBeneficiaryName || 'Beneficiary'} confirmed receipt with ${rating} stars! "${feedback || 'Thank you for saving surplus food!'}"`,
      type: 'Update',
      relatedDonationId: donationId,
    });
  };

  const cancelDonation = (donationId: string, reason?: string) => {
    setDonations((prev) =>
      prev.map((d) => (d.id === donationId ? { ...d, status: 'Cancelled', feedbackNote: reason || 'Cancelled' } : d))
    );
    addNotification({
      title: 'Donation Cancelled',
      message: `Donation #${donationId} has been marked as cancelled.`,
      type: 'Alert',
      relatedDonationId: donationId,
    });
  };

  const approveNGO = (ngoId: string) => {
    setNgos((prev) => prev.map((n) => (n.id === ngoId ? { ...n, verificationStatus: 'Verified' } : n)));
    addNotification({
      title: '🏛️ NGO Verified',
      message: `NGO #${ngoId} has been approved and verified by System Administrator.`,
      type: 'Info',
    });
  };

  const rejectNGO = (ngoId: string) => {
    setNgos((prev) => prev.map((n) => (n.id === ngoId ? { ...n, verificationStatus: 'Rejected' } : n)));
    addNotification({
      title: 'NGO Verification Rejected',
      message: `NGO #${ngoId} verification was rejected.`,
      type: 'Alert',
    });
  };

  const updateVolunteerStatus = (volunteerId: string, status: 'Available' | 'Busy' | 'Offline', vehicle?: any) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === volunteerId ? { ...v, availabilityStatus: status, ...(vehicle ? { vehicleType: vehicle } : {}) } : v))
    );
  };

  const createRequirementRequest = (reqData: Omit<FoodRequirementRequest, 'id' | 'createdAt' | 'status'>) => {
    const newReq: FoodRequirementRequest = {
      ...reqData,
      id: `REQ-2026-${Math.floor(10 + Math.random() * 90)}`,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    setRequirements((prev) => [newReq, ...prev]);
    addNotification({
      title: '📢 New Food Demand Request',
      message: `${newReq.centerName} requested ${newReq.mealsNeeded} meals for ${newReq.mealTime} in ${newReq.zone}.`,
      type: newReq.urgency === 'Critical' ? 'Urgent' : 'Info',
    });
  };

  const claimRequirementRequest = (reqId: string) => {
    setRequirements((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: 'Claimed' } : r)));
  };

  const resetAllDataToDefault = () => {
    setUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[0]);
    setCurrentRoleState('donor');
    setDonations(INITIAL_DONATIONS);
    setNgos(INITIAL_NGOS);
    setVolunteers(INITIAL_VOLUNTEERS);
    setBeneficiaries(INITIAL_BENEFICIARIES);
    setRequirements(INITIAL_REQUIREMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.clear();
    addNotification({
      title: 'System Reset',
      message: 'All system entities, demo personas, and donation records reset to default state.',
      type: 'Info',
    });
  };

  // Compute stats
  const totalMealsRescued = donations
    .filter((d) => d.status === 'Delivered' || d.status === 'Collected')
    .reduce((sum, d) => sum + (d.quantityUnit === 'kg' ? Math.round(d.quantity * 2.5) : d.quantity), 12500);

  const totalKgRescued = Math.round(totalMealsRescued * 0.4);
  const totalCo2AvoidedKg = Math.round(totalKgRescued * 2.5);
  const activeDonationsCount = donations.filter((d) => d.status === 'Available' || d.status === 'Reserved' || d.status === 'Collected').length;
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        users,
        donations,
        ngos,
        volunteers,
        beneficiaries,
        requirements,
        notifications,
        unreadNotificationCount,
        isAiProcessing,
        setCurrentRole,
        switchUser,
        loginUser,
        registerUser,
        createDonation,
        updateDonation,
        deleteDonation,
        claimDonationByNGO,
        assignVolunteerToDonation,
        confirmPickupByVolunteer,
        confirmDeliveryByVolunteer,
        confirmReceiptByBeneficiary,
        cancelDonation,
        approveNGO,
        rejectNGO,
        updateVolunteerStatus,
        createRequirementRequest,
        claimRequirementRequest,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        resetAllDataToDefault,
        totalMealsRescued,
        totalKgRescued,
        totalCo2AvoidedKg,
        activeDonationsCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
