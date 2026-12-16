package com.hemoflow.dto;

import com.hemoflow.entity.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private String bloodGroup;
    private String token;
}
