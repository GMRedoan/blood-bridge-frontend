export type BloodGroup =
  | "A_POS"
  | "A_NEG"
  | "B_POS"
  | "B_NEG"
  | "AB_POS"
  | "AB_NEG"
  | "O_POS"
  | "O_NEG";

export const bloodGroupLabels: Record<BloodGroup, string> = {
  A_POS: "A+",
  A_NEG: "A-",
  B_POS: "B+",
  B_NEG: "B-",
  AB_POS: "AB+",
  AB_NEG: "AB-",
  O_POS: "O+",
  O_NEG: "O-",
};

export const getBloodGroupLabel = (value: unknown): string =>
  Object.entries(bloodGroupLabels).find(([group]) => group === value)?.[1] ??
  String(value ?? "Unknown");

export const formatBloodGroup = (bloodGroup?: BloodGroup | null): string => {
  if (!bloodGroup) return "N/A";

  return bloodGroupLabels[bloodGroup] ?? "N/A";
};

export const bloodGroups: { value: BloodGroup; label: string }[] = [
  { value: "A_POS", label: "A+" },
  { value: "A_NEG", label: "A-" },
  { value: "B_POS", label: "B+" },
  { value: "B_NEG", label: "B-" },
  { value: "AB_POS", label: "AB+" },
  { value: "AB_NEG", label: "AB-" },
  { value: "O_POS", label: "O+" },
  { value: "O_NEG", label: "O-" },
];

export interface IDonorProfile {
  bloodGroup: BloodGroup | null;
  isAvailable: boolean;
  lastDonationDate: Date | null;
  totalDonations: number;
}

export interface ICreateDonorResponse {
  success: boolean;
  message: string;
  data: IDonorProfile | null;
}

export interface ICreateDonation {
  id: string;
  requestId: string;
  donorId: string;
  status: string;
  notifiedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  request: {
    patientName: string;
    hospitalName: string;
    reason: string;
  };
  donation?: {
    status: string;
    scheduledAt: string;
    completedAt: string | null;
  };
}

export interface ICreateDonationResponse {
  success: boolean;
  message: string;
  data: ICreateDonation[];
}

export interface IDonationItem {
  id: string;
  date: string;
  units: number;
  hospital: string;
  status: string;
}

export interface IDonationRaw {
  id: string;
  donationDate?: string;
  donatedAt?: string;
  createdAt: string;
  units?: number;
  unitsDonated?: number;
  hospitalName?: string;
  status?: string;
  request?: { hospitalName?: string };
}

export interface IDonationItemResponse {
  success: boolean;
  message: string;
  data: IDonationRaw[];
}