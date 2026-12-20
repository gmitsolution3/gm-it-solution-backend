export type TSalaryRange = {
  min: number;
  max: number;
  currency: string;
  period: string;
};

export type TJobPosting = {
  title: string;
  department: string;
  location: string;
  employmentType: string;
  workplaceType: string;
  experienceLevel: string;
  experienceRequired: string;
  salaryRange: TSalaryRange;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  applicationDeadline: Date | string;
  openings: number;
  isActive: boolean;
  contactEmail: string;
};

export type TJobPostingQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  department?: string;
  status?: string;
  sort?: string;
};
