export type AuthorityStatus = 'Approved' | 'Conditional' | 'Under Review' | 'Pending Submission' | 'Rejected' | 'N/A';

export interface AuthorityDetail {
  status: AuthorityStatus;
  refNo?: string;
  updatedDate?: string;
  remarks?: string;
}

export type AuthorityKey =
  | 'dewa'
  | 'sewerageRecycle'
  | 'agricultureIrrigation'
  | 'drainage'
  | 'du'
  | 'empowerEmicool'
  | 'etihadRail'
  | 'etisalat'
  | 'itsDept'
  | 'parking'
  | 'ptaPlanning'
  | 'railAgency'
  | 'roadFacilityMaint'
  | 'roadDept'
  | 'rtaRow'
  | 'environmental'
  | 'trafficDept'
  | 'tabreed'
  | 'dusup'
  | 'trafficEng';

export interface AuthorityMeta {
  key: AuthorityKey;
  label: string;
  shortLabel: string;
  category: 'Utilities' | 'RTA & Transport' | 'Environment & DM' | 'Telecom & Energy';
}

export const AUTHORITIES_LIST: AuthorityMeta[] = [
  { key: 'dewa', label: 'DEWA', shortLabel: 'DEWA', category: 'Utilities' },
  { key: 'sewerageRecycle', label: 'Sewerage & Recycle Water Projects', shortLabel: 'Sew/Recycle', category: 'Environment & DM' },
  { key: 'agricultureIrrigation', label: 'Agriculture and Irrigation Department', shortLabel: 'Agri/Irrig', category: 'Environment & DM' },
  { key: 'drainage', label: 'DRAINAGE PROJECT DEPT', shortLabel: 'Drainage', category: 'Environment & DM' },
  { key: 'du', label: 'DU', shortLabel: 'DU', category: 'Telecom & Energy' },
  { key: 'empowerEmicool', label: 'EMPOWER / EMICOOL', shortLabel: 'Empower', category: 'Utilities' },
  { key: 'etihadRail', label: 'ETIHAD RAIL', shortLabel: 'Etihad Rail', category: 'RTA & Transport' },
  { key: 'etisalat', label: 'ETISALAT', shortLabel: 'Etisalat', category: 'Telecom & Energy' },
  { key: 'itsDept', label: 'ITS DEPT', shortLabel: 'ITS', category: 'RTA & Transport' },
  { key: 'parking', label: 'PARKING', shortLabel: 'Parking', category: 'RTA & Transport' },
  { key: 'ptaPlanning', label: 'PTA PLANNING DEPT', shortLabel: 'PTA Plan', category: 'RTA & Transport' },
  { key: 'railAgency', label: 'RAIL AGENCY', shortLabel: 'Rail Agency', category: 'RTA & Transport' },
  { key: 'roadFacilityMaint', label: 'ROAD FACILITY MAINTENANCE DEPT', shortLabel: 'Road Maint', category: 'RTA & Transport' },
  { key: 'roadDept', label: 'ROAD DEPT', shortLabel: 'Road Dept', category: 'RTA & Transport' },
  { key: 'rtaRow', label: 'RTA ROW DEPT / NOC', shortLabel: 'RTA ROW', category: 'RTA & Transport' },
  { key: 'environmental', label: 'Environmental Planning & Studies Section', shortLabel: 'Environment', category: 'Environment & DM' },
  { key: 'trafficDept', label: 'TRAFFIC DEPT', shortLabel: 'Traffic', category: 'RTA & Transport' },
  { key: 'tabreed', label: 'TABREED', shortLabel: 'Tabreed', category: 'Utilities' },
  { key: 'dusup', label: 'DUSUP', shortLabel: 'DUSUP', category: 'Telecom & Energy' },
  { key: 'trafficEng', label: 'TRAFFIC ENGINEERING', shortLabel: 'Traffic Eng', category: 'RTA & Transport' },
];

export type OverallNocStatus = 'Approved' | 'In Progress' | 'Conditional' | 'Pending Submission' | 'Critical Delay' | 'Rejected';

export interface ActivityLog {
  id: string;
  timestamp: string;
  author: string;
  authorityKey?: AuthorityKey | 'OVERALL';
  previousStatus?: string;
  newStatus: string;
  comment: string;
}

export interface NOCRecord {
  id: string;
  nocNumber: string;
  projectCode: string;
  project: string;
  client: string;
  location: string;
  authorities: Record<AuthorityKey, AuthorityDetail>;
  overallStatus: OverallNocStatus;
  lastUpdated: string;
  generalRemarks?: string;
  history: ActivityLog[];
}

export interface CSVUploadRow {
  nocNumber: string;
  projectCode: string;
  project: string;
  client: string;
  location: string;
  [key: string]: string;
}
