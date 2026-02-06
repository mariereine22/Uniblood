export interface Appointment {
  id?: string;
  donorId: string;
  donorName: string;
  date: any; // Using any for Firestore Timestamp compatibility
  status: 'scheduled' | 'cancelled' | 'completed';
  location: string;
  questionnaire: QuestionnaireResult;
  createdAt: any;
}

export interface QuestionnaireResult {
  isFeelingWell: boolean;
  hasAntibiotics: boolean;
  hasTattoo: boolean;
  hasTravelled: boolean;
  hasSurgery: boolean;
  isFirstTime: boolean;
  understandsTesting: boolean;
}
