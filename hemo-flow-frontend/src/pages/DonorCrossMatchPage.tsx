import React, { useEffect, useState } from 'react';
import { PortalShell } from '../components/PortalShell';
import { CrossMatchMatrixView } from '../components/CrossMatchMatrixView';
import { useAuth } from '../context/AuthContext';
import { donorApi, extractApiError } from '../services/api';
import type { CrossMatchMatrix } from '../types/hemoflow';

export const DonorCrossMatchPage: React.FC = () => {
  const { user } = useAuth();
  const [matrixData, setMatrixData] = useState<CrossMatchMatrix | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    donorApi
      .getCrossMatch(user.id)
      .then(setMatrixData)
      .catch((err) => setError(extractApiError(err, 'Unable to load compatibility matrix')));
  }, [user]);

  return (
    <PortalShell
      portal="DONOR"
      title="Blood Compatibility & Cross-Match Matrix"
      subtitle={`Highlighting compatible recipients for your verified ${user?.bloodGroup || 'O-'} donor profile`}
      direction="diagonal-up-left"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {matrixData && (
        <CrossMatchMatrixView data={matrixData} highlightBloodGroup={user?.bloodGroup} />
      )}
    </PortalShell>
  );
};
