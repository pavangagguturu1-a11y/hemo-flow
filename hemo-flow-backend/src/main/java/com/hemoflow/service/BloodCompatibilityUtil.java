package com.hemoflow.service;

import com.hemoflow.dto.CrossMatchMatrixResponse;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class BloodCompatibilityUtil {

    public static final List<String> BLOOD_GROUPS = List.of(
            "O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"
    );

    /**
     * Checks RBC transfusion compatibility: can donorBloodGroup safely donate red cells to recipientBloodGroup?
     */
    public boolean isRbcCompatible(String donor, String recipient) {
        boolean donorRhPositive = donor.endsWith("+");
        boolean recipientRhPositive = recipient.endsWith("+");
        if (donorRhPositive && !recipientRhPositive) {
            return false;
        }
        String donorAbo = donor.substring(0, donor.length() - 1);
        String recipientAbo = recipient.substring(0, recipient.length() - 1);

        return switch (donorAbo) {
            case "O" -> true;
            case "A" -> recipientAbo.equals("A") || recipientAbo.equals("AB");
            case "B" -> recipientAbo.equals("B") || recipientAbo.equals("AB");
            case "AB" -> recipientAbo.equals("AB");
            default -> false;
        };
    }

    public CrossMatchMatrixResponse buildMatrixResponse() {
        Map<String, Map<String, Boolean>> matrix = new LinkedHashMap<>();
        for (String donor : BLOOD_GROUPS) {
            Map<String, Boolean> recipientMap = new LinkedHashMap<>();
            for (String recipient : BLOOD_GROUPS) {
                recipientMap.put(recipient, isRbcCompatible(donor, recipient));
            }
            matrix.put(donor, recipientMap);
        }

        List<CrossMatchMatrixResponse.SerologyApprovalDto> approvals = List.of(
                CrossMatchMatrixResponse.SerologyApprovalDto.builder()
                        .sampleId("XM-2026-8841")
                        .donorBloodGroup("O-")
                        .recipientBloodGroup("A+")
                        .compatible(true)
                        .antibodyScreen("Negative (IAT / Gel Card)")
                        .verifiedBy("DR MALLA PRAMOD")
                        .status("APPROVED")
                        .build(),
                CrossMatchMatrixResponse.SerologyApprovalDto.builder()
                        .sampleId("XM-2026-8842")
                        .donorBloodGroup("A-")
                        .recipientBloodGroup("AB-")
                        .compatible(true)
                        .antibodyScreen("Negative (DAT / Saline)")
                        .verifiedBy("DR MALLA PRAMOD")
                        .status("APPROVED")
                        .build(),
                CrossMatchMatrixResponse.SerologyApprovalDto.builder()
                        .sampleId("XM-2026-8843")
                        .donorBloodGroup("B+")
                        .recipientBloodGroup("O+")
                        .compatible(false)
                        .antibodyScreen("Anti-B Agglutination Detected")
                        .verifiedBy("DR MALLA PRAMOD")
                        .status("REJECTED")
                        .build(),
                CrossMatchMatrixResponse.SerologyApprovalDto.builder()
                        .sampleId("XM-2026-8844")
                        .donorBloodGroup("O-")
                        .recipientBloodGroup("O-")
                        .compatible(true)
                        .antibodyScreen("Negative (Emergency Trauma Release)")
                        .verifiedBy("DR MALLA PRAMOD")
                        .status("APPROVED")
                        .build()
        );

        return CrossMatchMatrixResponse.builder()
                .bloodGroups(BLOOD_GROUPS)
                .matrix(matrix)
                .recentApprovals(approvals)
                .build();
    }
}
