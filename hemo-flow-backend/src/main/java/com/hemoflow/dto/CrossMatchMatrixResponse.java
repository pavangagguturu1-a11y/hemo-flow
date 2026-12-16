package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class CrossMatchMatrixResponse {
    private List<String> bloodGroups;
    private Map<String, Map<String, Boolean>> matrix;
    private List<SerologyApprovalDto> recentApprovals;

    @Data
    @Builder
    public static class SerologyApprovalDto {
        private String sampleId;
        private String donorBloodGroup;
        private String recipientBloodGroup;
        private boolean compatible;
        private String antibodyScreen;
        private String verifiedBy;
        private String status;
    }
}
