import Papa from 'papaparse';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey, AuthorityStatus, OverallNocStatus } from '../types/noc';

// Map column names (normalized) to AuthorityKey
const COLUMN_LABEL_MAP: Record<string, AuthorityKey> = {
  'dewa': 'dewa',
  'sewerage & recycle water projects': 'sewerageRecycle',
  'sewerage & recycle water': 'sewerageRecycle',
  'sewerage': 'sewerageRecycle',
  'dm executive planning department': 'sewerageRecycle',
  'agriculture and irrigation department': 'agricultureIrrigation',
  'agriculture & irrigation': 'agricultureIrrigation',
  'agriculture': 'agricultureIrrigation',
  'draignage project dept': 'drainage',
  'drainage project dept': 'drainage',
  'drainage': 'drainage',
  'du': 'du',
  'empower / emicool': 'empowerEmicool',
  'empower': 'empowerEmicool',
  'emicool': 'empowerEmicool',
  'etihad rail': 'etihadRail',
  'etisalat': 'etisalat',
  'its dept': 'itsDept',
  'its': 'itsDept',
  'parking': 'parking',
  'pta panning dept': 'ptaPlanning',
  'pta planning dept': 'ptaPlanning',
  'pta planning': 'ptaPlanning',
  'rail agency': 'railAgency',
  'road facility maintenance dept': 'roadFacilityMaint',
  'road facility maintenance': 'roadFacilityMaint',
  'road maint': 'roadFacilityMaint',
  'road dept': 'roadDept',
  'rta row dept / noc': 'rtaRow',
  'rta row dept': 'rtaRow',
  'rta row': 'rtaRow',
  'environmental planning & studies section': 'environmental',
  'environmental planning & studies': 'environmental',
  'environmental': 'environmental',
  'traffic dept': 'trafficDept',
  'traffic': 'trafficDept',
  'tabreed': 'tabreed',
  'dusup': 'dusup',
  'traffic engineering': 'trafficEng',
  'traffic eng': 'trafficEng',
};

export function exportNocsToCsv(nocs: NOCRecord[]): string {
  const headers = [
    'NOC NUMBER',
    'PROJECT CODE',
    'PROJECT',
    'CLIENT',
    'LOCATION',
    ...AUTHORITIES_LIST.map((a) => a.label),
    'Approved Status',
    'NOC STATUS',
    'LAST UPDATED',
    'GENERAL REMARKS',
  ];

  const rows = nocs.map((noc) => {
    let approvedCount = 0;
    let applicableCount = 0;

    AUTHORITIES_LIST.forEach((auth) => {
      const detail = noc.authorities[auth.key];
      if (detail && detail.status !== 'N/A') {
        applicableCount++;
        if (detail.status === 'Approved') approvedCount++;
      }
    });

    const approvedStatusText = `${approvedCount}/${applicableCount} Approved (${applicableCount > 0 ? Math.round((approvedCount / applicableCount) * 100) : 0}%)`;

    const authorityStatuses = AUTHORITIES_LIST.map((auth) => {
      const detail = noc.authorities[auth.key];
      if (!detail) return 'Pending Submission';
      let val = detail.status;
      if (detail.refNo) val += ` [Ref: ${detail.refNo}]`;
      return val;
    });

    return [
      noc.nocNumber,
      noc.projectCode,
      noc.project,
      noc.client,
      noc.location,
      ...authorityStatuses,
      approvedStatusText,
      noc.overallStatus,
      noc.lastUpdated,
      noc.generalRemarks || '',
    ];
  });

  return Papa.unparse({
    fields: headers,
    data: rows,
  });
}

export function generateSampleCsvTemplate(): string {
  const headers = [
    'NOC NUMBER',
    'PROJECT CODE',
    'PROJECT',
    'CLIENT',
    'LOCATION',
    ...AUTHORITIES_LIST.map((a) => a.label),
    'NOC STATUS',
    'GENERAL REMARKS',
  ];

  const sampleRow = [
    'NOC/2026/2001',
    'INF-9900',
    'Sample Highway Pedestrian Bridge & Drainage Outfall',
    'RTA Dubai',
    'Al Wasl Road / Street 35',
    ...AUTHORITIES_LIST.map(() => 'Approved'),
    'Approved',
    'Daily update from contractor site team',
  ];

  return Papa.unparse({
    fields: headers,
    data: [sampleRow],
  });
}

export function parseCsvDailyUpdates(csvText: string, currentNocs: NOCRecord[]): { updatedNocs: NOCRecord[]; logSummary: string; updateCount: number } {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error('Failed to parse CSV file. Please ensure it is a valid CSV format.');
  }

  const today = new Date().toISOString().split('T')[0];
  const updatedNocs = [...currentNocs];
  let updateCount = 0;

  result.data.forEach((row, index) => {
    // Find NOC Number or Project Code
    const rawNocNumber = row['NOC NUMBER'] || row['nocNumber'] || row['Noc Number'] || row['NOC Number'];
    const rawProjectCode = row['PROJECT CODE'] || row['projectCode'] || row['Project Code'];

    if (!rawNocNumber && !rawProjectCode) return;

    // Search for existing record
    let existingIndex = updatedNocs.findIndex(
      (n) =>
        (rawNocNumber && n.nocNumber.toLowerCase().trim() === rawNocNumber.toLowerCase().trim()) ||
        (rawProjectCode && n.projectCode.toLowerCase().trim() === rawProjectCode.toLowerCase().trim())
    );

    if (existingIndex >= 0) {
      // Update existing record
      const target = { ...updatedNocs[existingIndex] };
      target.lastUpdated = today;
      let changesInRow = 0;

      if (row['PROJECT'] || row['Project']) target.project = row['PROJECT'] || row['Project'];
      if (row['CLIENT'] || row['Client']) target.client = row['CLIENT'] || row['Client'];
      if (row['LOCATION'] || row['Location']) target.location = row['LOCATION'] || row['Location'];
      if (row['NOC STATUS'] || row['Noc Status']) {
        const rawStatus = row['NOC STATUS'] || row['Noc Status'];
        target.overallStatus = normalizeOverallStatus(rawStatus);
      }
      if (row['GENERAL REMARKS'] || row['General Remarks']) target.generalRemarks = row['GENERAL REMARKS'] || row['General Remarks'];

      // Process Authority Columns
      Object.keys(row).forEach((colHeader) => {
        const cleanHeader = colHeader.toLowerCase().trim();
        const mappedKey = COLUMN_LABEL_MAP[cleanHeader];
        if (mappedKey) {
          const val = row[colHeader];
          if (val && val.trim() !== '') {
            const parsedStatus = parseAuthorityStatusValue(val);
            const prevStatus = target.authorities[mappedKey]?.status;
            if (prevStatus !== parsedStatus) {
              target.authorities[mappedKey] = {
                ...target.authorities[mappedKey],
                status: parsedStatus,
                updatedDate: today,
                remarks: val.includes('[') ? val : target.authorities[mappedKey]?.remarks,
              };

              target.history = [
                {
                  id: `h-upload-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                  timestamp: `${today} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
                  author: 'Daily CSV Upload',
                  authorityKey: mappedKey,
                  previousStatus: prevStatus || 'Pending Submission',
                  newStatus: parsedStatus,
                  comment: `Status updated via daily CSV upload (${colHeader}: ${val})`,
                },
                ...target.history,
              ];
              changesInRow++;
            }
          }
        }
      });

      if (changesInRow > 0) {
        updateCount++;
      }
      updatedNocs[existingIndex] = target;
    } else {
      // Create new NOC record from row
      const newNoc: NOCRecord = {
        id: `noc-csv-${Date.now()}-${index}`,
        nocNumber: rawNocNumber || `NOC/${new Date().getFullYear()}/${1000 + index}`,
        projectCode: rawProjectCode || `PROJ-${100 + index}`,
        project: row['PROJECT'] || row['Project'] || 'New Infrastructure Project',
        client: row['CLIENT'] || row['Client'] || 'RTA / Local Authority',
        location: row['LOCATION'] || row['Location'] || 'Project Corridor',
        overallStatus: normalizeOverallStatus(row['NOC STATUS'] || row['Noc Status'] || 'In Progress'),
        lastUpdated: today,
        generalRemarks: row['GENERAL REMARKS'] || row['General Remarks'] || 'Created via CSV Upload',
        history: [
          {
            id: `h-init-${Date.now()}`,
            timestamp: `${today} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            author: 'Daily CSV Upload',
            authorityKey: 'OVERALL',
            newStatus: 'Created',
            comment: 'New NOC record created via Daily Status Upload',
          },
        ],
        authorities: createEmptyAuthorityRecord(),
      };

      // Populate authorities from row
      Object.keys(row).forEach((colHeader) => {
        const cleanHeader = colHeader.toLowerCase().trim();
        const mappedKey = COLUMN_LABEL_MAP[cleanHeader];
        if (mappedKey) {
          const val = row[colHeader];
          if (val && val.trim() !== '') {
            newNoc.authorities[mappedKey] = {
              status: parseAuthorityStatusValue(val),
              updatedDate: today,
              remarks: val,
            };
          }
        }
      });

      updatedNocs.unshift(newNoc);
      updateCount++;
    }
  });

  return {
    updatedNocs,
    logSummary: `Processed ${result.data.length} row(s). Updated/Added ${updateCount} NOC record(s).`,
    updateCount,
  };
}

function createEmptyAuthorityRecord(): Record<AuthorityKey, { status: AuthorityStatus; updatedDate?: string; remarks?: string }> {
  const records: Partial<Record<AuthorityKey, { status: AuthorityStatus }>> = {};
  AUTHORITIES_LIST.forEach((auth) => {
    records[auth.key] = { status: 'Pending Submission' };
  });
  return records as Record<AuthorityKey, { status: AuthorityStatus }>;
}

function parseAuthorityStatusValue(val: string): AuthorityStatus {
  const clean = val.toLowerCase().trim();
  if (clean.includes('approved') || clean === 'yes' || clean === 'ok' || clean === 'cleared') return 'Approved';
  if (clean.includes('conditional')) return 'Conditional';
  if (clean.includes('review') || clean.includes('process') || clean.includes('submitted')) return 'Under Review';
  if (clean.includes('reject') || clean.includes('objection') || clean.includes('no')) return 'Rejected';
  if (clean.includes('n/a') || clean.includes('na') || clean.includes('not applicable')) return 'N/A';
  return 'Pending Submission';
}

function normalizeOverallStatus(val: string): OverallNocStatus {
  const clean = val.toLowerCase().trim();
  if (clean.includes('approved')) return 'Approved';
  if (clean.includes('conditional')) return 'Conditional';
  if (clean.includes('critical') || clean.includes('delay') || clean.includes('blocked')) return 'Critical Delay';
  if (clean.includes('reject')) return 'Rejected';
  if (clean.includes('pending')) return 'Pending Submission';
  return 'In Progress';
}
