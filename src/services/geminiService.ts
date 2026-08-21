import { FoodCategory, NGOProfile } from '../types';

export interface AIAnalysisResponse {
  priorityLevel: 'High' | 'Medium' | 'Low';
  urgencyScore: number;
  safeConsumptionWindowHours: number;
  recommendedAction: string;
  temperaturePreservationAdvice: string;
  targetBeneficiaryType: string;
  engine?: string;
}

export interface AIRecoResponse {
  recommendedNgoId: string;
  matchScore: number;
  matchReason: string;
  estimatedPickupMinutes: number;
  engine?: string;
}

export interface AIDemandResponse {
  predictedSurplusMeals: number;
  predictedDemandMeals: number;
  riskLevel: string;
  peakHourWindow: string;
  recommendedPreparation: string;
  zoneInsights: string;
  engine?: string;
}

export async function analyzeFoodPriority(params: {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  quantityUnit: string;
  expiryTime: string;
  storageCondition: string;
  pickupLocation: string;
}): Promise<AIAnalysisResponse & { safetyReasoning?: string }> {
  const expiryHours = Math.max(1, Math.round((new Date(params.expiryTime).getTime() - Date.now()) / (3600 * 1000)));
  const result = await analyzeFoodDonationAI({
    foodName: params.foodName,
    category: params.category,
    quantity: params.quantity,
    quantityUnit: params.quantityUnit,
    expiryHours,
    storageCondition: params.storageCondition,
    pickupLocation: params.pickupLocation,
  });
  return {
    ...result,
    safetyReasoning: result.temperaturePreservationAdvice,
  };
}

export async function analyzeFoodDonationAI(params: {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  quantityUnit: string;
  expiryHours: number;
  storageCondition: string;
  pickupLocation: string;
}): Promise<AIAnalysisResponse> {
  try {
    const res = await fetch('/api/ai/analyze-food', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        return { ...data.data, engine: data.engine };
      }
    }
  } catch (err) {
    console.warn('Backend AI API offline, using intelligent client heuristics', err);
  }

  // Client-side fallback rule engine
  const hours = params.expiryHours || 4;
  let priorityLevel: 'High' | 'Medium' | 'Low' = 'Medium';
  let urgencyScore = 60;

  if (hours <= 3 || params.category === 'Cooked Meals' || params.category === 'Dairy & Eggs') {
    priorityLevel = 'High';
    urgencyScore = Math.min(96, Math.max(78, 100 - hours * 5));
  } else if (hours <= 8) {
    priorityLevel = 'Medium';
    urgencyScore = Math.min(74, Math.max(45, 80 - hours * 3.5));
  } else {
    priorityLevel = 'Low';
    urgencyScore = Math.min(44, Math.max(15, 50 - hours * 1.5));
  }

  return {
    priorityLevel,
    urgencyScore: Math.round(urgencyScore),
    safeConsumptionWindowHours: Math.max(1, hours - 0.5),
    recommendedAction:
      priorityLevel === 'High'
        ? 'High priority perishable surplus. AI system notifies nearby emergency NGOs & rapid couriers immediately.'
        : 'Stable item. AI matched with nearby scheduled food distribution route.',
    temperaturePreservationAdvice:
      params.category === 'Cooked Meals'
        ? 'Keep insulated in thermal catering containers above 60°C or refrigerate immediately.'
        : 'Store in dry shaded area protected from moisture.',
    targetBeneficiaryType:
      params.quantity >= 50 ? 'Kamrangirchar Slum Kitchen or Relief Camp' : 'Local Orphanage or Old-Age Home',
    engine: 'client-heuristic',
  };
}

export async function getSmartNgoRecommendation(
  food: {
    foodName: string;
    category: FoodCategory;
    quantity: number;
    pickupZone: string;
    priorityLevel: string;
  },
  ngos: NGOProfile[]
): Promise<AIRecoResponse> {
  try {
    const res = await fetch('/api/ai/recommend-ngo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodDetails: food, ngosList: ngos }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        return { ...data.data, engine: data.engine };
      }
    }
  } catch (err) {
    console.warn('Backend AI Recommendation offline, using client matching algorithm', err);
  }

  // Client-side smart matching algorithm
  const verifiedNgos = ngos.filter((n) => n.verificationStatus === 'Verified');
  const candidateNgos = verifiedNgos.length > 0 ? verifiedNgos : ngos;

  // Score NGOs based on zone match, capacity, and cold storage
  let bestNgo = candidateNgos[0];
  let bestScore = 80;

  if (!bestNgo) {
    return {
      recommendedNgoId: 'ngo-1',
      matchScore: 88,
      matchReason: 'Bidyanondo Foundation has active couriers across Dhaka.',
      estimatedPickupMinutes: 20,
      engine: 'client-heuristic',
    };
  }

  for (const ngo of candidateNgos) {
    let score = 70;
    if (ngo.zone && food.pickupZone && ngo.zone.toLowerCase() === food.pickupZone.toLowerCase()) score += 15;
    if (ngo.capacityMeals >= food.quantity) score += 10;
    if (ngo.hasColdStorage) score += 5;
    if (ngo.acceptedFoodTypes && ngo.acceptedFoodTypes.includes(food.category)) score += 5;

    if (score > bestScore) {
      bestScore = score;
      bestNgo = ngo;
    }
  }

  return {
    recommendedNgoId: bestNgo.id,
    matchScore: Math.min(99, bestScore),
    matchReason: `${bestNgo.organizationName} has ${bestNgo.activeVolunteersCount || 8} active couriers in ${bestNgo.zone || 'Dhaka'} and high capacity (${bestNgo.capacityMeals || 500} meals).`,
    estimatedPickupMinutes: 15 + Math.floor(Math.random() * 15),
    engine: 'client-heuristic',
  };
}

export async function predictZoneDemand(zone: string, dayOfWeek: string): Promise<AIDemandResponse> {
  try {
    const res = await fetch('/api/ai/predict-demand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone, dayOfWeek }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        return { ...data.data, engine: data.engine };
      }
    }
  } catch (err) {
    console.warn('Demand prediction fallback', err);
  }

  return {
    predictedSurplusMeals: 450,
    predictedDemandMeals: 580,
    riskLevel: 'Surplus Warning',
    peakHourWindow: '14:00 - 16:30 & 20:30 - 23:00',
    recommendedPreparation: 'Pre-allocate 6 motorcycle volunteers near banquet hubs.',
    zoneInsights: 'Commercial catering and hotel buffet surplus peaks expected during evening.',
    engine: 'client-heuristic',
  };
}

export async function askAIAssistant(
  message: string,
  role: string,
  currentContext?: any
): Promise<{ reply: string; engine: string }> {
  try {
    const res = await fetch('/api/ai/chat-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, role, currentContext }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.reply) {
        return { reply: data.reply, engine: data.engine };
      }
    }
  } catch (err) {
    console.warn('Chat assistant fallback', err);
  }

  const query = message.toLowerCase();
  if (query.includes('safety') || query.includes('temp') || query.includes('store')) {
    return {
      reply:
        '🛡️ **Food Safety Protocol**: Cooked meals must stay above 60°C or below 4°C. Donated surplus should be packed within 2 hours of meal preparation. Always verify packaging integrity and temperature before handing over to couriers.',
      engine: 'client-heuristic',
    };
  }
  if (query.includes('urgent') || query.includes('priority')) {
    return {
      reply:
        '⚡ **Priority Engine**: Donations with ≤3 hours remaining receive High Urgency flags. Our AI automatically dispatches priority notifications to the nearest verified NGO and fleet volunteers.',
      engine: 'client-heuristic',
    };
  }
  if (query.includes('volunteer') || query.includes('pickup')) {
    return {
      reply:
        '🚚 **Volunteer Pickup Flow**: Once an NGO accepts a donation, nearby volunteers receive navigation route waypoints and an OTP token for digital verification upon arrival.',
      engine: 'client-heuristic',
    };
  }
  return {
    reply:
      '👋 Hello! I am Aahar AI, your intelligent assistant for the AI-Based Food Waste Donation System. You can ask me about safe food transit, NGO matching, demand predictions, or donation tracking.',
    engine: 'client-heuristic',
  };
}
