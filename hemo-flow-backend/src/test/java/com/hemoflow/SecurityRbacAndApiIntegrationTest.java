package com.hemoflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hemoflow.entity.User;
import com.hemoflow.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SecurityRbacAndApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    private JsonNode loginAs(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    @Test
    void unauthenticatedRequestsAreRejectedWith401() throws Exception {
        mockMvc.perform(get("/api/v1/doctor/inventory"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/donor/2/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void donorTokenCannotAccessDoctorEndpointsAndGets403Forbidden() throws Exception {
        JsonNode donorAuth = loginAs("vishal@hemoflow.org", "Donor@2026");
        String donorToken = donorAuth.get("token").asText();
        assertThat(donorAuth.get("role").asText()).isEqualTo("DONOR");

        mockMvc.perform(get("/api/v1/doctor/inventory")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/doctor/donors")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/doctor/dispatch")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/doctor/telemetry")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/doctor/cross-match")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void doctorTokenCannotAccessDonorEndpointsAndGets403Forbidden() throws Exception {
        JsonNode doctorAuth = loginAs("malla.pramod@hemoflow.org", "Doctor@2026");
        String doctorToken = doctorAuth.get("token").asText();
        assertThat(doctorAuth.get("role").asText()).isEqualTo("DOCTOR");

        User vishal = userRepository.findByEmailIgnoreCase("vishal@hemoflow.org").orElseThrow();

        mockMvc.perform(get("/api/v1/donor/" + vishal.getId() + "/profile")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void donorCanRegisterViewProfileHistoryEligibilityAndScheduleAppointment() throws Exception {
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Maya Lin",
                                "email", "maya.lin@hemoflow.org",
                                "password", "SecurePass@2026",
                                "bloodGroup", "B+"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("DONOR"))
                .andExpect(jsonPath("$.bloodGroup").value("B+"))
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        long mayaId = regJson.get("id").asLong();
        String mayaToken = regJson.get("token").asText();

        User savedUser = userRepository.findById(mayaId).orElseThrow();
        assertThat(savedUser.getPasswordHash()).startsWith("$2a$");
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("SecurePass@2026");

        mockMvc.perform(get("/api/v1/donor/" + mayaId + "/profile")
                        .header("Authorization", "Bearer " + mayaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Maya Lin"))
                .andExpect(jsonPath("$.bloodGroup").value("B+"));

        mockMvc.perform(post("/api/v1/donor/" + mayaId + "/schedule")
                        .header("Authorization", "Bearer " + mayaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "centerName", "Chennai Central Hematology Hub",
                                "appointmentDate", LocalDate.now().plusDays(5).toString(),
                                "timeSlot", "10:30 AM",
                                "donationType", "Whole Blood"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.centerName").value("Chennai Central Hematology Hub"));

        JsonNode vishalAuth = loginAs("vishal@hemoflow.org", "Donor@2026");
        long vishalId = vishalAuth.get("id").asLong();
        String vishalToken = vishalAuth.get("token").asText();

        mockMvc.perform(get("/api/v1/donor/" + vishalId + "/history")
                        .header("Authorization", "Bearer " + vishalToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalDonations").value(4))
                .andExpect(jsonPath("$.totalLiters").value(1.8));
    }

    @Test
    void doctorCanInspectInventoryCriticalThresholdDispatchAndTelemetry() throws Exception {
        JsonNode doctorAuth = loginAs("malla.pramod@hemoflow.org", "Doctor@2026");
        String doctorToken = doctorAuth.get("token").asText();

        mockMvc.perform(get("/api/v1/doctor/inventory")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.criticalThresholdMl").value(1800))
                .andExpect(jsonPath("$.criticalCount").value(0))
                .andExpect(jsonPath("$.items[0].bloodGroup").value("O-"))
                .andExpect(jsonPath("$.items[0].unitsMl").value(2500))
                .andExpect(jsonPath("$.items[0].status").value("STABLE"));

        mockMvc.perform(get("/api/v1/doctor/donors")
                        .param("bloodGroup", "O-")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fullName").value("Vishal"));

        mockMvc.perform(post("/api/v1/doctor/dispatch")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "hospitalName", "Adyar Specialty Trauma Unit",
                                "bloodGroup", "O+",
                                "unitsMl", 450,
                                "etaMinutes", 18
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.hospitalName").value("Adyar Specialty Trauma Unit"))
                .andExpect(jsonPath("$.status").value("IN_TRANSIT"));

        mockMvc.perform(get("/api/v1/doctor/telemetry")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chambers[0].temperatureC").value(3.2));

        mockMvc.perform(get("/api/v1/doctor/cross-match")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matrix['O-']['AB+']").value(true))
                .andExpect(jsonPath("$.matrix['AB+']['O-']").value(false));
    }
}
