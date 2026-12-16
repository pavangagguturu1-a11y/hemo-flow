import React, { useEffect, useState } from 'react';
import { PortalShell } from '../components/PortalShell';
import { CrossMatchMatrixView } from '../components/CrossMatchMatrixView';
import { doctorApi, extractApiError } from '../services/api';
import type { CrossMatchMatrix } from '../types/hemoflow';

export const DoctorCrossMatchPage: React.FC = () => {
  const [matrixData, setMatrixData] = useState<CrossMatchMatrix | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    doctorApi
      .getCrossMatch()
      .then(setMatrixData)
      .catch((err) => setError(extractApiError(err, 'Unable to load serology matrix')));
  }, []);

  return (
    <PortalShell
      portal="DOCTOR"
      title="Serology Cross-Matching Matrix & Lab Approvals"
      subtitle="Full 8x8 ABO/RhD compatibility verification and pre-transfusion approval audit"
      direction="spiral"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {matrixData && <CrossMatchMatrixView data={matrixData} />}
    </PortalShell>
  );
};
