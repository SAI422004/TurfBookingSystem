package com.turfbooking.auth.controller;

import com.turfbooking.auth.dto.UserDto;
import com.turfbooking.auth.entity.Role;
import com.turfbooking.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ADMIN')")
@Tag(name = "Admin", description = "Admin management APIs")
public class AdminController {

    private final AuthService authService;

    @GetMapping("/users")
    @Operation(summary = "Get all users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @GetMapping("/users/role/{role}")
    @Operation(summary = "Get users by role")
    public ResponseEntity<List<UserDto>> getUsersByRole(@PathVariable String role) {
        return ResponseEntity.ok(authService.getUsersByRole(Role.valueOf(role.toUpperCase())));
    }

    @PutMapping("/users/{id}/block")
    @Operation(summary = "Block a user")
    public ResponseEntity<Map<String, String>> blockUser(@PathVariable Long id) {
        authService.blockUser(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "User blocked successfully");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/users/{id}/unblock")
    @Operation(summary = "Unblock a user")
    public ResponseEntity<Map<String, String>> unblockUser(@PathVariable Long id) {
        authService.unblockUser(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "User unblocked successfully");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/owners/{id}")
    @Operation(summary = "Remove a turf owner")
    public ResponseEntity<Map<String, String>> removeOwner(@PathVariable Long id) {
        authService.removeOwner(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Turf owner removed successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    @Operation(summary = "Get platform statistics")
    public ResponseEntity<Map<String, Object>> getStats() {
        List<UserDto> allUsers = authService.getAllUsers();
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", allUsers.size());
        stats.put("totalOwners", allUsers.stream().filter(u -> "TURF_OWNER".equals(u.getRole())).count());
        stats.put("totalPlayers", allUsers.stream().filter(u -> "USER".equals(u.getRole())).count());
        stats.put("blockedUsers", allUsers.stream().filter(u -> Boolean.TRUE.equals(u.getIsBlocked())).count());
        return ResponseEntity.ok(stats);
    }
}
